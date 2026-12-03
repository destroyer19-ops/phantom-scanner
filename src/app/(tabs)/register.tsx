import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import PhantomButton from '@/components/ui/phantom-button';
import PhantomInput from '@/components/ui/phantom-input';
import ScreenContainer from '@/components/ui/screen-container';
import StatusBanner from '@/components/ui/status-banner';
import { useApp } from '@/context/app-context';
import type { Attendee, AttendeeCategory } from '@/types/checkin';

const CATEGORIES: AttendeeCategory[] = ['General', 'VIP', 'Speaker', 'Volunteer'];

export default function RegisterScreen() {
  const { qrCode: paramQrCode } = useLocalSearchParams<{ qrCode?: string }>();
  const { registerWalkIn } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [category, setCategory] = useState<AttendeeCategory>('General');
  const [checkInNow, setCheckInNow] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdAttendee, setCreatedAttendee] = useState<Attendee | null>(null);

  useEffect(() => {
    if (paramQrCode) {
      setQrCode(paramQrCode);
    }
  }, [paramQrCode]);

  async function handleSubmit() {
    setError('');

    if (!fullName.trim()) {
      setError('Please enter the attendee’s full name.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const created = await registerWalkIn({
        fullName,
        email,
        phone,
        category,
        checkInNow,
        qrCode: qrCode.trim() || undefined,
      });
      setCreatedAttendee(created);
      setFullName('');
      setEmail('');
      setPhone('');
      setQrCode('');
      setCategory('General');
      setCheckInNow(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to register attendee.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer scroll maxWidth="md">
      <View className="mb-5">
        <Text className="text-2xl font-extrabold text-slate-900">
          Walk-In Registration
        </Text>
        <Text className="mt-0.5 text-sm text-slate-500">
          Register attendees not yet on the list and check them in
        </Text>
      </View>

      {createdAttendee ? (
        <View className="rounded-3xl border border-green-200 bg-white p-6">
          <View className="mb-4 h-12 w-12 items-center justify-center rounded-2xl bg-green-100">
            <Ionicons name="checkmark-circle" size={28} color="#16A34A" />
          </View>

          <Text className="text-xl font-extrabold text-slate-900">
            {createdAttendee.fullName} Registered
          </Text>
          <Text className="mt-1 text-sm text-slate-500">
            {createdAttendee.checkedIn
              ? 'Marked as checked in right now.'
              : 'Added to guest list (pending check-in).'}
          </Text>

          <View className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Assigned Ticket Code
            </Text>
            <Text className="mt-1 text-2xl font-extrabold tracking-wide text-brand">
              {createdAttendee.qrCode}
            </Text>
            <Text className="mt-2 text-xs text-slate-500">
              Category: {createdAttendee.category} • Source: Walk-In
            </Text>
          </View>

          <View className="mt-6">
            <PhantomButton
              title="Register Another Guest"
              onPress={() => setCreatedAttendee(null)}
            />
          </View>
        </View>
      ) : (
        <View className="rounded-3xl border border-slate-200 bg-white p-5">
          {error ? (
            <View className="mb-4">
              <StatusBanner
                tone="danger"
                title="Check details"
                subtitle={error}
                onDismiss={() => setError('')}
              />
            </View>
          ) : null}

          <View className="gap-4">
            <PhantomInput
              label="Full name *"
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Chinedu Okafor"
              autoCapitalize="words"
              editable={!loading}
            />

            <PhantomInput
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="guest@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />

            <PhantomInput
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+234 800 000 0000"
              keyboardType="phone-pad"
              editable={!loading}
            />

            {qrCode ? (
              <PhantomInput
                label="Badge / QR Code"
                value={qrCode}
                onChangeText={setQrCode}
                placeholder="Auto-generated if blank"
                autoCapitalize="characters"
                editable={!loading}
              />
            ) : null}

            {/* Category selector */}
            <View>
              <Text className="mb-2 text-sm font-semibold text-slate-700">
                Category
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((item) => {
                  const active = category === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setCategory(item)}
                      className={`rounded-xl border px-4 py-2.5 ${
                        active
                          ? 'border-brand bg-brand-light'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold ${
                          active ? 'text-brand-dark' : 'text-slate-600'
                        }`}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Immediate Check-In Switch */}
            <View className="flex-row items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <View className="flex-1 pr-3">
                <Text className="text-sm font-semibold text-slate-800">
                  Check in immediately
                </Text>
                <Text className="text-xs text-slate-500">
                  Count this guest in attendance right away
                </Text>
              </View>
              <Switch
                value={checkInNow}
                onValueChange={setCheckInNow}
                trackColor={{ false: '#CBD5E1', true: '#7C3AED' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View className="mt-2">
              <PhantomButton
                title={
                  checkInNow ? 'Register & Check In' : 'Save Registration'
                }
                onPress={handleSubmit}
                loading={loading}
              />
            </View>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}
