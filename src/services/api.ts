import type {
  AttendanceStats,
  Attendee,
  AttendeeCategory,
  CheckInResult,
  StaffMember,
  StaffRole,
  StaffSession,
  WalkInPayload,
} from '@/types/checkin';

/**
 * Set EXPO_PUBLIC_API_URL in your .env file (e.g. https://yourdomain.com/api)
 * to connect to your PHP + MySQL backend.
 * When empty, the app runs in local Demo Mode so you can test all UI flows.
 */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';

export const isDemoMode = !API_BASE_URL;

// --- Demo seed data for testing before PHP API is connected ---
const now = Date.now();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

let demoAttendees: Attendee[] = [
  {
    id: '1',
    fullName: 'Adaeze Okafor',
    email: 'adaeze@example.com',
    phone: '+234 801 234 5678',
    qrCode: 'PHM-1001',
    category: 'VIP',
    source: 'pre-registered',
    checkedIn: true,
    checkedInAt: minsAgo(42),
    registeredAt: minsAgo(2880),
  },
  {
    id: '2',
    fullName: 'Tunde Bakare',
    email: 'tunde.b@example.com',
    phone: '+234 802 345 6789',
    qrCode: 'PHM-1002',
    category: 'Speaker',
    source: 'pre-registered',
    checkedIn: true,
    checkedInAt: minsAgo(95),
    registeredAt: minsAgo(4320),
  },
  {
    id: '3',
    fullName: 'Chisom Eze',
    email: 'chisom.eze@example.com',
    phone: '+234 803 456 7890',
    qrCode: 'PHM-1003',
    category: 'General',
    source: 'pre-registered',
    checkedIn: false,
    checkedInAt: null,
    registeredAt: minsAgo(1440),
  },
  {
    id: '4',
    fullName: 'Ibrahim Musa',
    email: 'ibrahim.m@example.com',
    phone: '+234 804 567 8901',
    qrCode: 'PHM-1004',
    category: 'General',
    source: 'pre-registered',
    checkedIn: false,
    checkedInAt: null,
    registeredAt: minsAgo(1200),
  },
  {
    id: '5',
    fullName: 'Ngozi Nwosu',
    email: 'ngozi@example.com',
    phone: '+234 805 678 9012',
    qrCode: 'PHM-1005',
    category: 'Volunteer',
    source: 'pre-registered',
    checkedIn: true,
    checkedInAt: minsAgo(160),
    registeredAt: minsAgo(5760),
  },
  {
    id: '6',
    fullName: 'David Adeyemi',
    email: 'david.a@example.com',
    phone: '+234 806 789 0123',
    qrCode: 'PHM-1006',
    category: 'General',
    source: 'walk-in',
    checkedIn: true,
    checkedInAt: minsAgo(18),
    registeredAt: minsAgo(18),
  },
  {
    id: '7',
    fullName: 'Fatima Bello',
    email: 'fatima.b@example.com',
    phone: '+234 807 890 1234',
    qrCode: 'PHM-1007',
    category: 'VIP',
    source: 'pre-registered',
    checkedIn: false,
    checkedInAt: null,
    registeredAt: minsAgo(2000),
  },
  {
    id: '8',
    fullName: 'Samuel Johnson',
    email: 'sam.j@example.com',
    phone: '+234 808 901 2345',
    qrCode: 'PHM-1008',
    category: 'General',
    source: 'pre-registered',
    checkedIn: true,
    checkedInAt: minsAgo(65),
    registeredAt: minsAgo(3100),
  },
];

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }

  return data as T;
}

export function computeStats(attendees: Attendee[]): AttendanceStats {
  const totalRegistered = attendees.length;
  const checkedInList = attendees.filter((a) => a.checkedIn);
  const totalCheckedIn = checkedInList.length;
  const pendingCount = totalRegistered - totalCheckedIn;
  const preRegisteredCount = attendees.filter((a) => a.source === 'pre-registered').length;
  const walkInCount = attendees.filter((a) => a.source === 'walk-in').length;
  const checkInRate =
    totalRegistered > 0 ? Math.round((totalCheckedIn / totalRegistered) * 100) : 0;

  // Group check-ins by hour of day
  const hourMap = new Map<string, number>();
  for (const attendee of checkedInList) {
    if (!attendee.checkedInAt) continue;
    const d = new Date(attendee.checkedInAt);
    const hourNum = d.getHours();
    const label = `${hourNum.toString().padStart(2, '0')}:00`;
    hourMap.set(label, (hourMap.get(label) ?? 0) + 1);
  }
  const hourlyBreakdown = Array.from(hourMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hour, count]) => ({ hour, count }));

  const categories: AttendeeCategory[] = ['General', 'VIP', 'Speaker', 'Volunteer'];
  const categoryBreakdown = categories.map((category) => {
    const matching = attendees.filter((a) => a.category === category);
    return {
      category,
      registered: matching.length,
      checkedIn: matching.filter((a) => a.checkedIn).length,
    };
  });

  const recentCheckIns = [...checkedInList]
    .sort((a, b) => (b.checkedInAt ?? '').localeCompare(a.checkedInAt ?? ''))
    .slice(0, 6);

  return {
    totalRegistered,
    totalCheckedIn,
    pendingCount,
    preRegisteredCount,
    walkInCount,
    checkInRate,
    hourlyBreakdown,
    categoryBreakdown,
    recentCheckIns,
  };
}

export const api = {
  async requestCode(email: string): Promise<{ ok: boolean }> {
    if (isDemoMode) {
      await new Promise((r) => setTimeout(r, 350));
      return { ok: true };
    }
    return request('/auth/request-code.php', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async verifyCode(email: string, code: string): Promise<StaffSession> {
    if (isDemoMode) {
      await new Promise((r) => setTimeout(r, 350));
      return {
        token: 'demo-staff-token',
        email,
        name: email.split('@')[0] || 'Staff',
        role: 'organizer',
        eventName: 'SSC 2026 (Demo)',
      };
    }
    return request('/auth/verify-code.php', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  },

  async verifyMagicLink(token: string): Promise<StaffSession> {
    if (isDemoMode) {
      await new Promise((r) => setTimeout(r, 350));
      return {
        token: 'demo-staff-token',
        email: 'organizer@phantomcheckin.app',
        name: 'Organizer (Demo)',
        role: 'organizer',
        eventName: 'SSC 2026 (Demo)',
      };
    }
    return request('/auth/verify-magic.php', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  async getMe(token: string): Promise<Omit<StaffSession, 'token'>> {
    if (isDemoMode) {
      return {
        email: 'organizer@phantomcheckin.app',
        name: 'Organizer (Demo)',
        role: 'organizer',
        eventName: 'SSC 2026 (Demo)',
      };
    }
    return request<Omit<StaffSession, 'token'>>('/auth/me.php', {}, token);
  },

  async logout(token: string): Promise<void> {
    if (isDemoMode) return;
    await request('/auth/logout.php', { method: 'POST' }, token);
  },

  async listAttendees(token?: string): Promise<Attendee[]> {
    if (isDemoMode) {
      return [...demoAttendees];
    }
    const data = await request<{ attendees: Attendee[] }>('/attendees.php', {}, token);
    return data.attendees;
  },

  async checkInByQr(qrCode: string, token?: string): Promise<CheckInResult> {
    const normalized = qrCode.trim();
    if (isDemoMode) {
      const idx = demoAttendees.findIndex(
        (a) => a.qrCode.toLowerCase() === normalized.toLowerCase()
      );
      if (idx === -1) {
        return {
          status: 'not_found',
          scannedCode: normalized,
          message: `No attendee found for code "${normalized}".`,
        };
      }
      const found = demoAttendees[idx];
      if (found.checkedIn) {
        return {
          status: 'already_checked_in',
          scannedCode: normalized,
          attendee: found,
          message: `${found.fullName} was already checked in.`,
        };
      }
      const updated: Attendee = {
        ...found,
        checkedIn: true,
        checkedInAt: new Date().toISOString(),
      };
      demoAttendees[idx] = updated;
      return {
        status: 'checked_in',
        scannedCode: normalized,
        attendee: updated,
        message: `${updated.fullName} checked in successfully.`,
      };
    }

    return request<CheckInResult>(
      '/checkin.php',
      {
        method: 'POST',
        body: JSON.stringify({ qr_code: normalized }),
      },
      token
    );
  },

  async manualCheckIn(attendeeId: string, token?: string): Promise<CheckInResult> {
    if (isDemoMode) {
      const idx = demoAttendees.findIndex((a) => a.id === attendeeId);
      if (idx === -1) {
        return {
          status: 'not_found',
          scannedCode: attendeeId,
          message: 'Attendee not found.',
        };
      }
      const found = demoAttendees[idx];
      if (found.checkedIn) {
        return {
          status: 'already_checked_in',
          scannedCode: found.qrCode,
          attendee: found,
          message: `${found.fullName} was already checked in.`,
        };
      }
      const updated: Attendee = {
        ...found,
        checkedIn: true,
        checkedInAt: new Date().toISOString(),
      };
      demoAttendees[idx] = updated;
      return {
        status: 'checked_in',
        scannedCode: updated.qrCode,
        attendee: updated,
        message: `${updated.fullName} checked in successfully.`,
      };
    }

    return request<CheckInResult>(
      '/checkin.php',
      {
        method: 'POST',
        body: JSON.stringify({ attendee_id: attendeeId }),
      },
      token
    );
  },

  async registerWalkIn(payload: WalkInPayload, token?: string): Promise<Attendee> {
    if (isDemoMode) {
      const nowIso = new Date().toISOString();
      const generatedCode =
        payload.qrCode?.trim() ||
        `PHM-${Math.floor(1000 + Math.random() * 9000)}`;
      const created: Attendee = {
        id: String(Date.now()),
        fullName: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone.trim(),
        qrCode: generatedCode,
        category: payload.category,
        source: 'walk-in',
        checkedIn: payload.checkInNow,
        checkedInAt: payload.checkInNow ? nowIso : null,
        registeredAt: nowIso,
      };
      demoAttendees = [created, ...demoAttendees];
      return created;
    }

    const data = await request<{ attendee: Attendee }>(
      '/register.php',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );
    return data.attendee;
  },

  async listStaff(token?: string): Promise<StaffMember[]> {
    if (isDemoMode) {
      return [
        {
          id: '1',
          email: 'organizer@phantomcheckin.app',
          displayName: 'Organizer (Demo)',
          role: 'organizer',
          status: 'active',
        },
      ];
    }
    const data = await request<{ staff: StaffMember[] }>('/staff.php', {}, token);
    return data.staff;
  },

  async addStaff(
    payload: { email: string; displayName: string; role: StaffRole },
    token?: string
  ): Promise<{ member: StaffMember; inviteSent: boolean }> {
    if (isDemoMode) {
      return {
        inviteSent: true,
        member: {
          id: String(Date.now()),
          email: payload.email.trim().toLowerCase(),
          displayName: payload.displayName.trim() || payload.email.split('@')[0],
          role: payload.role,
          status: 'invited',
        },
      };
    }
    const data = await request<{ member: StaffMember; inviteSent?: boolean }>(
      '/staff.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'add', ...payload }),
      },
      token
    );
    return { member: data.member, inviteSent: Boolean(data.inviteSent) };
  },

  async updateStaffRole(
    staffId: string,
    role: StaffRole,
    token?: string
  ): Promise<void> {
    if (isDemoMode) return;
    await request(
      '/staff.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'update_role', staffId, role }),
      },
      token
    );
  },

  async removeStaff(staffId: string, token?: string): Promise<void> {
    if (isDemoMode) return;
    await request(
      '/staff.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'remove', staffId }),
      },
      token
    );
  },

  async toggleStaffStatus(staffId: string, token?: string): Promise<void> {
    if (isDemoMode) return;
    await request(
      '/staff.php',
      {
        method: 'POST',
        body: JSON.stringify({ action: 'toggle', staffId }),
      },
      token
    );
  },
};
