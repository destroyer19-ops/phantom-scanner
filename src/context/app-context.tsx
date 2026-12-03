import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { api, computeStats, isDemoMode } from '@/services/api';
import type {
  AttendanceStats,
  Attendee,
  CheckInResult,
  StaffSession,
  WalkInPayload,
} from '@/types/checkin';

const SESSION_STORAGE_KEY = 'phantom_staff_session_v1';

type AppContextValue = {
  session: StaffSession | null;
  restoringSession: boolean;
  isDemo: boolean;
  attendees: Attendee[];
  stats: AttendanceStats;
  loadingAttendees: boolean;
  signInWithSession: (session: StaffSession) => void;
  enterDemoSession: () => void;
  signOut: () => void;
  refreshAttendees: () => Promise<void>;
  checkInByCode: (qrCode: string) => Promise<CheckInResult>;
  manualCheckIn: (attendeeId: string) => Promise<CheckInResult>;
  registerWalkIn: (payload: WalkInPayload) => Promise<Attendee>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<StaffSession | null>(null);
  const [restoringSession, setRestoringSession] = useState(true);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  const signOut = useCallback(() => {
    const token = session?.token;
    setSession(null);
    setAttendees([]);
    AsyncStorage.removeItem(SESSION_STORAGE_KEY).catch(() => {});
    if (token) {
      api.logout(token).catch(() => {});
    }
  }, [session?.token]);

  // Restore saved session on app launch / browser refresh and sync live role
  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(SESSION_STORAGE_KEY)
      .then(async (raw) => {
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw) as StaffSession;
        if (!parsed?.token || !parsed?.email) return;
        setSession(parsed);
        try {
          const fresh = await api.getMe(parsed.token);
          if (!mounted) return;
          const updated: StaffSession = { ...parsed, ...fresh };
          setSession(updated);
          AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
        } catch (err) {
          const msg = err instanceof Error ? err.message.toLowerCase() : '';
          if (msg.includes('session') || msg.includes('authentication')) {
            if (mounted) {
              setSession(null);
              AsyncStorage.removeItem(SESSION_STORAGE_KEY).catch(() => {});
            }
          }
        }
      })
      .catch(() => {
        // Ignore corrupt storage
      })
      .finally(() => {
        if (mounted) setRestoringSession(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const refreshAttendees = useCallback(async () => {
    setLoadingAttendees(true);
    try {
      const [list, freshMe] = await Promise.all([
        api.listAttendees(session?.token),
        session?.token ? api.getMe(session.token).catch(() => null) : Promise.resolve(null),
      ]);
      setAttendees(list);
      if (freshMe && session) {
        if (
          freshMe.role !== session.role ||
          freshMe.name !== session.name ||
          freshMe.eventName !== session.eventName
        ) {
          const updated: StaffSession = { ...session, ...freshMe };
          setSession(updated);
          AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('session') || msg.toLowerCase().includes('authentication')) {
        signOut();
      }
    } finally {
      setLoadingAttendees(false);
    }
  }, [session, signOut]);

  useEffect(() => {
    if (session) {
      refreshAttendees();
    }
  }, [session, refreshAttendees]);

  const signInWithSession = useCallback((nextSession: StaffSession) => {
    setSession(nextSession);
    AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession)).catch(() => {});
  }, []);

  const enterDemoSession = useCallback(() => {
    const demo: StaffSession = {
      token: 'demo-staff-token',
      email: 'organizer@phantomcheckin.app',
      name: 'Organizer (Demo)',
      role: 'organizer',
    };
    setSession(demo);
    AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(demo)).catch(() => {});
  }, []);

  const checkInByCode = useCallback(
    async (qrCode: string): Promise<CheckInResult> => {
      const result = await api.checkInByQr(qrCode, session?.token);
      if (result.status === 'checked_in' && result.attendee) {
        await refreshAttendees();
      }
      return result;
    },
    [session?.token, refreshAttendees]
  );

  const manualCheckIn = useCallback(
    async (attendeeId: string): Promise<CheckInResult> => {
      const result = await api.manualCheckIn(attendeeId, session?.token);
      if (result.status === 'checked_in' && result.attendee) {
        await refreshAttendees();
      }
      return result;
    },
    [session?.token, refreshAttendees]
  );

  const registerWalkIn = useCallback(
    async (payload: WalkInPayload): Promise<Attendee> => {
      const created = await api.registerWalkIn(payload, session?.token);
      await refreshAttendees();
      return created;
    },
    [session?.token, refreshAttendees]
  );

  const stats = useMemo(() => computeStats(attendees), [attendees]);

  const value = useMemo<AppContextValue>(
    () => ({
      session,
      restoringSession,
      isDemo: isDemoMode,
      attendees,
      stats,
      loadingAttendees,
      signInWithSession,
      enterDemoSession,
      signOut,
      refreshAttendees,
      checkInByCode,
      manualCheckIn,
      registerWalkIn,
    }),
    [
      session,
      restoringSession,
      attendees,
      stats,
      loadingAttendees,
      signInWithSession,
      enterDemoSession,
      signOut,
      refreshAttendees,
      checkInByCode,
      manualCheckIn,
      registerWalkIn,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
