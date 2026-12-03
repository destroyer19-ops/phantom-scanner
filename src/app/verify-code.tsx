import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import PhantomButton from '@/components/ui/phantom-button';
import PhantomInput from '@/components/ui/phantom-input';
import { useApp } from '@/context/app-context';
import { api } from '@/services/api';

export default function VerifyCodeScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const { isDemo, signInWithSession } = useApp();

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleVerify() {
    setError('');

    if (!/^\d{6}$/.test(code)) {
      setError('Enter the six-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const session = await api.verifyCode(email ?? '', code);
      signInWithSession(session);
      router.replace('/(tabs)/scan');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Verification failed. Try again.'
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
          Check your email
        </Text>

        <Text className="mt-3 text-base leading-6 text-slate-500">
          Enter the six-digit code sent to your email address to verify your
          access.
        </Text>

        {email ? (
          <Text className="mt-4 font-semibold text-slate-800">{email}</Text>
        ) : null}

        {isDemo ? (
          <View className="mt-4 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2.5">
            <Text className="text-xs font-medium text-violet-800">
              Demo mode: enter any 6 digits (e.g. 123456) to sign in.
            </Text>
          </View>
        ) : null}

        <View className="mt-8">
          <PhantomInput
            label="Verification code"
            value={code}
            onChangeText={(value) =>
              setCode(value.replace(/\D/g, '').slice(0, 6))
            }
            placeholder="000000"
            keyboardType="number-pad"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="one-time-code"
            editable={!loading}
            returnKeyType="done"
            onSubmitEditing={handleVerify}
            error={error}
          />
          <Text className="mt-2 text-xs text-slate-400">
            Enter all six digits.
          </Text>
        </View>

        <View className="mt-6">
          <PhantomButton
            title="Verify code"
            onPress={handleVerify}
            loading={loading}
          />
        </View>

        <Text className="mt-5 text-center text-xs leading-5 text-slate-400">
          For your security, verification codes will expire and can only be used
          once.
        </Text>
      </View>
    </ScrollView>
  );
}
