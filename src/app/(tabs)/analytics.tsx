import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';

import PhantomButton from '@/components/ui/phantom-button';
import ScreenContainer from '@/components/ui/screen-container';
import StatusBanner from '@/components/ui/status-banner';
import { useApp } from '@/context/app-context';
import { api } from '@/services/api';
import type { StaffMember, StaffRole } from '@/types/checkin';

export default function AnalyticsScreen() {
  const {
    attendees,
    stats,
    session,
    isDemo,
    loadingAttendees,
    refreshAttendees,
    signOut,
  } = useApp();

  const isOrganizer = session?.role === 'organizer';
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('checkin_staff');
  const [staffBusy, setStaffBusy] = useState(false);
  const [staffNotice, setStaffNotice] = useState<{
    tone: 'success' | 'danger';
    title: string;
  } | null>(null);

  const loadStaff = useCallback(async () => {
    if (!isOrganizer) return;
    try {
      const list = await api.listStaff(session?.token);
      setStaffList(list);
    } catch {
      // Non-blocking if staff endpoint isn't uploaded yet
    }
  }, [isOrganizer, session?.token]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  async function handleAddStaff() {
    setStaffNotice(null);
    const email = staffEmail.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStaffNotice({ tone: 'danger', title: 'Enter a valid staff email.' });
      return;
    }
    setStaffBusy(true);
    try {
      const added = await api.addStaff(
        { email, displayName: staffName.trim(), role: staffRole },
        session?.token
      );
      setStaffList((prev) => {
        const filtered = prev.filter((s) => s.email !== added.email);
        return [...filtered, added];
      });
      setStaffName('');
      setStaffEmail('');
      setStaffNotice({
        tone: 'success',
        title: `${added.displayName} (${added.email}) can now sign in.`,
      });
    } catch (err) {
      setStaffNotice({
        tone: 'danger',
        title: err instanceof Error ? err.message : 'Failed to add staff.',
      });
    } finally {
      setStaffBusy(false);
    }
  }

  async function handleToggleStaff(member: StaffMember) {
    try {
      await api.toggleStaffStatus(member.id, session?.token);
      setStaffList((prev) =>
        prev.map((s) =>
          s.id === member.id
            ? { ...s, status: s.status === 'active' ? 'disabled' : 'active' }
            : s
        )
      );
    } catch (err) {
      setStaffNotice({
        tone: 'danger',
        title: err instanceof Error ? err.message : 'Could not update staff.',
      });
    }
  }

  const maxHourlyCount = Math.max(
    1,
    ...stats.hourlyBreakdown.map((h) => h.count)
  );

  async function handleExportCsv() {
    const header = [
      'ID',
      'Full Name',
      'Email',
      'Phone',
      'Ticket Code',
      'Category',
      'Source',
      'Checked In',
      'Checked In At',
    ].join(',');

    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = attendees.map((a) =>
      [
        escapeCsv(a.id),
        escapeCsv(a.fullName),
        escapeCsv(a.email),
        escapeCsv(a.phone),
        escapeCsv(a.qrCode),
        escapeCsv(a.category),
        escapeCsv(a.source),
        a.checkedIn ? 'Yes' : 'No',
        escapeCsv(a.checkedInAt ?? ''),
      ].join(',')
    );

    const csv = [header, ...rows].join('\n');

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'phantom-attendance.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }

    await Share.share({
      title: 'Attendance Export (CSV)',
      message: csv,
    });
  }

  function handleSignOut() {
    signOut();
    router.replace('/');
  }

  return (
    <ScreenContainer scroll maxWidth="lg">
      {/* Header */}
      <View className="mb-5 flex-row flex-wrap items-center justify-between gap-3">
        <View>
          <Text className="text-2xl font-extrabold text-slate-900">
            Attendance Analytics
          </Text>
          <Text className="mt-0.5 text-sm text-slate-500">
            {session?.email} •{' '}
            {session?.role === 'organizer'
              ? 'Organizer'
              : session?.role === 'viewer'
                ? 'Viewer'
                : 'Check-In Staff'}
            {isDemo ? ' • Demo Mode' : ''}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          {isOrganizer ? (
            <Pressable
              onPress={handleExportCsv}
              className="flex-row items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 active:bg-brand-dark"
            >
              <Ionicons name="download-outline" size={16} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white">Export CSV</Text>
            </Pressable>
          ) : null}

          <Pressable
            onPress={refreshAttendees}
            disabled={loadingAttendees}
            className="flex-row items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 active:bg-slate-50"
          >
            {loadingAttendees ? (
              <ActivityIndicator size="small" color="#7C3AED" />
            ) : (
              <Ionicons name="refresh" size={16} color="#475569" />
            )}
          </Pressable>

          <Pressable
            onPress={handleSignOut}
            className="flex-row items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 active:bg-slate-50"
          >
            <Ionicons name="log-out-outline" size={16} color="#DC2626" />
          </Pressable>
        </View>
      </View>

      {/* KPI Cards */}
      <View className="mb-5 flex-row flex-wrap gap-3">
        <View className="min-w-[46%] flex-1 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Checked In
          </Text>
          <Text className="mt-1 text-3xl font-extrabold text-green-600">
            {stats.totalCheckedIn}
          </Text>
          <Text className="mt-1 text-xs text-slate-500">
            {stats.pendingCount} pending arrival
          </Text>
        </View>

        <View className="min-w-[46%] flex-1 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Registered
          </Text>
          <Text className="mt-1 text-3xl font-extrabold text-slate-900">
            {stats.totalRegistered}
          </Text>
          <Text className="mt-1 text-xs text-slate-500">
            {stats.preRegisteredCount} pre-reg • {stats.walkInCount} walk-in
          </Text>
        </View>

        <View className="min-w-[46%] flex-1 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Turnout Rate
          </Text>
          <Text className="mt-1 text-3xl font-extrabold text-brand">
            {stats.checkInRate}%
          </Text>
          <Text className="mt-1 text-xs text-slate-500">
            Of total registered
          </Text>
        </View>

        <View className="min-w-[46%] flex-1 rounded-2xl border border-slate-200 bg-white p-4">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Walk-Ins
          </Text>
          <Text className="mt-1 text-3xl font-extrabold text-amber-600">
            {stats.walkInCount}
          </Text>
          <Text className="mt-1 text-xs text-slate-500">
            Registered on-site
          </Text>
        </View>
      </View>

      {/* Overall Progress */}
      <View className="mb-5 rounded-3xl border border-slate-200 bg-white p-5">
        <View className="mb-2 flex-row items-center justify-between">
          <Text className="text-base font-bold text-slate-900">
            Check-In Progress
          </Text>
          <Text className="text-sm font-bold text-brand">
            {stats.totalCheckedIn} / {stats.totalRegistered}
          </Text>
        </View>
        <View className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <View
            className="h-full rounded-full bg-brand"
            style={{ width: `${stats.checkInRate}%` }}
          />
        </View>
      </View>

      {/* Category & Hourly Row */}
      <View className="mb-5 flex-col gap-5 md:flex-row">
        {/* Category Breakdown */}
        <View className="flex-1 rounded-3xl border border-slate-200 bg-white p-5">
          <Text className="mb-4 text-base font-bold text-slate-900">
            By Category
          </Text>
          <View className="gap-3">
            {stats.categoryBreakdown.map((cat) => {
              const pct =
                cat.registered > 0
                  ? Math.round((cat.checkedIn / cat.registered) * 100)
                  : 0;
              return (
                <View key={cat.category}>
                  <View className="mb-1 flex-row justify-between">
                    <Text className="text-sm font-semibold text-slate-700">
                      {cat.category}
                    </Text>
                    <Text className="text-xs font-semibold text-slate-500">
                      {cat.checkedIn} / {cat.registered} ({pct}%)
                    </Text>
                  </View>
                  <View className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <View
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${pct}%` }}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Hourly Check-Ins */}
        <View className="flex-1 rounded-3xl border border-slate-200 bg-white p-5">
          <Text className="mb-4 text-base font-bold text-slate-900">
            Check-Ins by Hour
          </Text>
          {stats.hourlyBreakdown.length === 0 ? (
            <Text className="text-sm text-slate-400">
              No check-ins recorded yet.
            </Text>
          ) : (
            <View className="gap-2.5">
              {stats.hourlyBreakdown.map((item) => {
                const widthPct = Math.round(
                  (item.count / maxHourlyCount) * 100
                );
                return (
                  <View
                    key={item.hour}
                    className="flex-row items-center gap-3"
                  >
                    <Text className="w-12 text-xs font-semibold text-slate-500">
                      {item.hour}
                    </Text>
                    <View className="h-5 flex-1 overflow-hidden rounded-lg bg-slate-100">
                      <View
                        className="h-full rounded-lg bg-brand"
                        style={{ width: `${widthPct}%` }}
                      />
                    </View>
                    <Text className="w-6 text-right text-xs font-bold text-slate-700">
                      {item.count}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* Recent Check-Ins */}
      <View className="mb-5 rounded-3xl border border-slate-200 bg-white p-5">
        <Text className="mb-3 text-base font-bold text-slate-900">
          Recent Check-Ins
        </Text>
        {stats.recentCheckIns.length === 0 ? (
          <Text className="text-sm text-slate-400">
            No guests checked in yet.
          </Text>
        ) : (
          <View className="divide-y divide-slate-100">
            {stats.recentCheckIns.map((guest) => (
              <View
                key={guest.id}
                className="flex-row items-center justify-between py-2.5"
              >
                <View>
                  <Text className="text-sm font-bold text-slate-900">
                    {guest.fullName}
                  </Text>
                  <Text className="text-xs text-slate-500">
                    {guest.category} • {guest.source}
                  </Text>
                </View>
                <Text className="text-xs font-semibold text-slate-400">
                  {guest.checkedInAt
                    ? new Date(guest.checkedInAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : ''}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Team Access Management (Organizers Only) */}
      {isOrganizer ? (
        <View className="rounded-3xl border border-slate-200 bg-white p-5">
          <Text className="text-base font-bold text-slate-900">
            Team Access (Add Staff)
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">
            Add volunteers here so they can sign in with their email—no SQL
            needed.
          </Text>

          {staffNotice ? (
            <View className="mt-3">
              <StatusBanner
                tone={staffNotice.tone}
                title={staffNotice.title}
                onDismiss={() => setStaffNotice(null)}
              />
            </View>
          ) : null}

          <View className="mt-4 gap-2.5">
            <TextInput
              value={staffName}
              onChangeText={setStaffName}
              placeholder="Staff name (e.g. Tunde Gate 1)"
              placeholderTextColor="#94A3B8"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
            />
            <TextInput
              value={staffEmail}
              onChangeText={setStaffEmail}
              placeholder="Staff email address"
              placeholderTextColor="#94A3B8"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
            />
            <View className="flex-row gap-2">
              {(['checkin_staff', 'organizer', 'viewer'] as const).map((r) => {
                const active = staffRole === r;
                const label =
                  r === 'checkin_staff'
                    ? 'Check-In Staff'
                    : r === 'organizer'
                      ? 'Organizer'
                      : 'Viewer';
                return (
                  <Pressable
                    key={r}
                    onPress={() => setStaffRole(r)}
                    className={`flex-1 items-center rounded-xl border py-2.5 ${
                      active
                        ? 'border-brand bg-brand-light'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? 'text-brand-dark' : 'text-slate-600'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <PhantomButton
              title="Add Staff Member"
              onPress={handleAddStaff}
              loading={staffBusy}
            />
          </View>

          {staffList.length > 0 ? (
            <View className="mt-5 divide-y divide-slate-100">
              {staffList.map((member) => (
                <View
                  key={member.id}
                  className="flex-row items-center justify-between py-2.5"
                >
                  <View className="flex-1 pr-2">
                    <Text className="text-sm font-bold text-slate-900">
                      {member.displayName}
                    </Text>
                    <Text className="text-xs text-slate-500">
                      {member.email} • {member.role}
                    </Text>
                  </View>
                  {member.email !== session?.email ? (
                    <Pressable
                      onPress={() => handleToggleStaff(member)}
                      className={`rounded-lg px-3 py-1.5 ${
                        member.status === 'active'
                          ? 'bg-green-100'
                          : 'bg-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          member.status === 'active'
                            ? 'text-green-800'
                            : 'text-slate-600'
                        }`}
                      >
                        {member.status === 'active' ? 'Active' : 'Disabled'}
                      </Text>
                    </Pressable>
                  ) : (
                    <Text className="text-xs font-semibold text-brand">You</Text>
                  )}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
