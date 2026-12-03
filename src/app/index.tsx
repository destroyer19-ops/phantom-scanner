import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useApp } from '@/context/app-context';

export default function Index() {
  const { session, restoringSession, isDemo, enterDemoSession } = useApp();

  useEffect(() => {
    if (!restoringSession && session) {
      router.replace('/(tabs)/scan');
    }
  }, [restoringSession, session]);

  function handleQuickDemo() {
    enterDemoSession();
    router.replace('/(tabs)/scan');
  }

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <View className="mx-auto w-full max-w-md flex-1 justify-between px-6 pb-10 pt-16">
        <View>
          <View className="mb-10 flex-row items-center">
            <Image
              source={require('@/assets/images/phantom-logo.jpg')}
              style={{ width: 52, height: 52, borderRadius: 14, marginRight: 12 }}
              contentFit="cover"
            />

            <View>
              <Text className="text-xl font-extrabold text-slate-900">
                Phantom
              </Text>
              <Text className="text-sm font-medium text-brand">
                CHECK-IN
              </Text>
            </View>
          </View>

          <View className="mb-8 items-center justify-center rounded-3xl bg-brand-light py-10">
            <View className="h-28 w-28 items-center justify-center rounded-3xl border-2 border-green-200 bg-white">
              <Text className="text-5xl font-bold text-green-600">✓</Text>
            </View>

            <Text className="mt-5 text-sm font-semibold text-green-800">
              EVENT ACCESS MADE SIMPLE
            </Text>
          </View>

          <Text className="text-4xl font-extrabold leading-tight text-slate-900">
            Every event.
            {'\n'}
            One smooth check-in.
          </Text>

          <Text className="mt-4 text-base leading-7 text-slate-500">
            Scan QR codes, register walk-in guests, and monitor live attendance
            from mobile or web.
          </Text>

          <View className="mt-8 flex-row gap-3">
            <View className="flex-1 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <Text className="text-lg font-bold text-slate-900">Fast</Text>
              <Text className="mt-1 text-sm text-slate-500">QR check-in</Text>
            </View>

            <View className="flex-1 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <Text className="text-lg font-bold text-slate-900">Live</Text>
              <Text className="mt-1 text-sm text-slate-500">
                Attendance stats
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-8 gap-3">
          <Pressable
            onPress={() => router.push('/sign-in')}
            className="items-center rounded-2xl bg-brand py-4 active:bg-brand-dark"
          >
            <Text className="text-base font-bold text-white">Get started</Text>
          </Pressable>

          {isDemo ? (
            <Pressable
              onPress={handleQuickDemo}
              className="items-center rounded-2xl border border-slate-200 bg-slate-50 py-3.5 active:bg-slate-100"
            >
              <Text className="text-sm font-semibold text-slate-700">
                Open Demo Dashboard (No API needed)
              </Text>
            </Pressable>
          ) : null}

          <Text className="mt-1 text-center text-xs text-slate-400">
            Secure access for event teams
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
