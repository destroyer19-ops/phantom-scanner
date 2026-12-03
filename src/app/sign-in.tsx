import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import PhantomButton from '@/components/ui/phantom-button';
import PhantomInput from '@/components/ui/phantom-input';
import { useApp } from '@/context/app-context';
import { api } from '@/services/api';

export default function SignInScreen() {
  const { magic } = useLocalSearchParams<{ magic?: string }>();
  const { isDemo, signInWithSession, enterDemoSession } = useApp();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifyingMagic, setVerifyingMagic] = useState(Boolean(magic));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!magic) return;
    let active = true;
    setVerifyingMagic(true);
    setError('');
    api
      .verifyMagicLink(String(magic))
      .then((session) => {
        if (!active) return;
        signInWithSession(session);
        router.replace('/(tabs)/scan');
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'This login link is invalid or expired. Enter your email to get a new one.'
        );
        setVerifyingMagic(false);
      });
    return () => {
      active = false;
    };
  }, [magic, signInWithSession]);

  async function handleContinue() {
    setError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError('Please enter your email address.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await api.requestCode(normalizedEmail);
      router.push({
        pathname: '/verify-code',
        params: { email: normalizedEmail },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to send verification code.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="mx-auto w-full max-w-md flex-1 px-6 pb-10 pt-16">
        <Pressable onPress={() => router.back()} className="mb-10 self-start">
          <Text className="text-base font-semibold text-slate-600">
            ← Back
          </Text>
        </Pressable>

        <Image
          source={require('@/assets/images/phantom-logo.jpg')}
          style={{ width: 60, height: 60, borderRadius: 16, marginBottom: 28 }}
          contentFit="cover"
        />

        <Text className="text-3xl font-extrabold text-slate-900">
          Welcome back
        </Text>

        <Text className="mt-3 text-base leading-6 text-slate-500">
          Enter the email address your event organiser invited. We&apos;ll send
          you a 1-click sign-in link and a 6-digit code.
        </Text>

        {verifyingMagic ? (
          <View className="mt-10 items-center rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <ActivityIndicator size="large" color="#7C3AED" />
            <Text className="mt-3 text-sm font-semibold text-slate-700">
              Signing you in…
            </Text>
          </View>
        ) : (
          <>
            <View className="mt-10">
              <PhantomInput
                label="Email address"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!loading}
                returnKeyType="go"
                onSubmitEditing={handleContinue}
                error={error}
              />
            </View>

            <View className="mt-6 gap-3">
              <PhantomButton
                title="Continue with email"
                onPress={handleContinue}
                loading={loading}
              />

              {isDemo ? (
                <Pressable
                  onPress={() => {
                    enterDemoSession();
                    router.replace('/(tabs)/scan');
                  }}
                  className="items-center rounded-2xl border border-slate-200 bg-slate-50 py-3.5 active:bg-slate-100"
                >
                  <Text className="text-sm font-semibold text-slate-700">
                    Skip to Demo Mode
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </>
        )}

        <Text className="mt-5 text-center text-xs leading-5 text-slate-400">
          Access is available to staff invited by an event organiser.
        </Text>
      </View>
    </ScrollView>
  );
}
