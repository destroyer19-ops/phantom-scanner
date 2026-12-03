import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
} from 'react-native';

import ScreenContainer from '@/components/ui/screen-container';
import StatusBanner from '@/components/ui/status-banner';
import { useApp } from '@/context/app-context';
import type { Attendee } from '@/types/checkin';

type FilterTab = 'all' | 'checked-in' | 'pending' | 'walk-in';

const FILTERS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'checked-in', label: 'Checked In' },
  { key: 'pending', label: 'Pending' },
  { key: 'walk-in', label: 'Walk-Ins' },
];

export default function AttendeesScreen() {
  const { attendees, session, loadingAttendees, refreshAttendees, manualCheckIn } =
    useApp();
  const isViewer = session?.role === 'viewer';

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    tone: 'success' | 'danger';
    title: string;
    subtitle?: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendees.filter((a) => {
      if (filter === 'checked-in' && !a.checkedIn) return false;
      if (filter === 'pending' && a.checkedIn) return false;
      if (filter === 'walk-in' && a.source !== 'walk-in') return false;

      if (!q) return true;
      return (
        a.fullName.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        a.qrCode.toLowerCase().includes(q)
      );
    });
  }, [attendees, query, filter]);

  const handleManualCheckIn = useCallback(
    async (attendee: Attendee) => {
      setBusyId(attendee.id);
      setBanner(null);
      try {
        const res = await manualCheckIn(attendee.id);
        setBanner({
          tone: res.status === 'checked_in' ? 'success' : 'danger',
          title: res.message,
        });
      } catch (err) {
        setBanner({
          tone: 'danger',
          title: 'Check-in failed',
          subtitle: err instanceof Error ? err.message : undefined,
        });
      } finally {
        setBusyId(null);
      }
    },
    [manualCheckIn]
  );

  const renderAttendee = useCallback(
    ({ item }: { item: Attendee }) => (
      <View className="mb-3 flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <View className="flex-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-base font-bold text-slate-900">
              {item.fullName}
            </Text>
            <View className="rounded-md bg-slate-100 px-2 py-0.5">
              <Text className="text-[11px] font-semibold text-slate-600">
                {item.category}
              </Text>
            </View>
            {item.source === 'walk-in' ? (
              <View className="rounded-md bg-violet-100 px-2 py-0.5">
                <Text className="text-[11px] font-semibold text-brand-dark">
                  Walk-In
                </Text>
              </View>
            ) : null}
          </View>

          <Text className="mt-1 text-xs text-slate-500">
            {item.qrCode}
            {item.email ? ` • ${item.email}` : ''}
            {item.phone ? ` • ${item.phone}` : ''}
          </Text>
        </View>

        {item.checkedIn ? (
          <View className="items-end">
            <View className="flex-row items-center gap-1 rounded-xl bg-green-100 px-3 py-1.5">
              <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
              <Text className="text-xs font-bold text-green-800">
                Checked In
              </Text>
            </View>
            {item.checkedInAt ? (
              <Text className="mt-1 text-[11px] text-slate-400">
                {new Date(item.checkedInAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            ) : null}
          </View>
        ) : isViewer ? (
          <View className="rounded-xl bg-slate-100 px-3 py-1.5">
            <Text className="text-xs font-bold text-slate-600">Pending</Text>
          </View>
        ) : (
          <Pressable
            onPress={() => handleManualCheckIn(item)}
            disabled={busyId === item.id}
            className="rounded-xl bg-brand px-4 py-2.5 active:bg-brand-dark"
          >
            {busyId === item.id ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text className="text-xs font-bold text-white">Check In</Text>
            )}
          </Pressable>
        )}
      </View>
    ),
    [busyId, handleManualCheckIn, isViewer]
  );

  return (
    <ScreenContainer maxWidth="lg">
      {/* Header */}
      <View className="mb-4 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-extrabold text-slate-900">
            Attendees
          </Text>
          <Text className="mt-0.5 text-sm text-slate-500">
            {loadingAttendees && attendees.length === 0
              ? 'Loading guest list…'
              : `${filtered.length} of ${attendees.length} guests shown`}
          </Text>
        </View>

        <Pressable
          onPress={refreshAttendees}
          disabled={loadingAttendees}
          className="flex-row items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 active:bg-slate-50"
        >
          {loadingAttendees ? (
            <ActivityIndicator size="small" color="#7C3AED" />
          ) : (
            <Ionicons name="refresh" size={16} color="#475569" />
          )}
          <Text className="text-xs font-semibold text-slate-700">
            {loadingAttendees ? 'Syncing…' : 'Refresh'}
          </Text>
        </Pressable>
      </View>

      {banner ? (
        <View className="mb-4">
          <StatusBanner
            tone={banner.tone}
            title={banner.title}
            subtitle={banner.subtitle}
            onDismiss={() => setBanner(null)}
          />
        </View>
      ) : null}

      {/* Search */}
      <View className="mb-3 flex-row items-center rounded-2xl border border-slate-200 bg-white px-3.5">
        <Ionicons name="search" size={18} color="#94A3B8" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, email, phone, or ticket code…"
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
          autoCorrect={false}
          className="ml-2.5 flex-1 py-3.5 text-sm text-slate-900"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color="#94A3B8" />
          </Pressable>
        ) : null}
      </View>

      {/* Filter Pills */}
      <View className="mb-4 flex-row flex-wrap gap-2">
        {FILTERS.map((item) => {
          const active = filter === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setFilter(item.key)}
              className={`rounded-full px-4 py-2 ${
                active ? 'bg-brand' : 'border border-slate-200 bg-white'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  active ? 'text-white' : 'text-slate-600'
                }`}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Virtualized List */}
      {loadingAttendees && attendees.length === 0 ? (
        <View className="flex-1 items-center justify-center rounded-3xl border border-slate-200 bg-white p-10">
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text className="mt-3 text-sm font-semibold text-slate-700">
            Loading attendees…
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderAttendee}
          showsVerticalScrollIndicator={false}
          initialNumToRender={20}
          maxToRenderPerBatch={20}
          windowSize={7}
          removeClippedSubviews
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshControl={
            <RefreshControl
              refreshing={loadingAttendees}
              onRefresh={refreshAttendees}
            />
          }
          ListEmptyComponent={
            <View className="items-center rounded-3xl border border-slate-200 bg-white p-8">
              <Ionicons name="people-outline" size={36} color="#94A3B8" />
              <Text className="mt-2 text-base font-bold text-slate-700">
                No attendees match
              </Text>
              <Text className="mt-1 text-center text-xs text-slate-500">
                Try clearing your search or switching filters.
              </Text>
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
}
