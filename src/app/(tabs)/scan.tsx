import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import PhantomButton from '@/components/ui/phantom-button';
import ScreenContainer from '@/components/ui/screen-container';
import StatusBanner from '@/components/ui/status-banner';
import { useApp } from '@/context/app-context';
import type { CheckInResult } from '@/types/checkin';

export default function ScanScreen() {
  const { stats, isDemo, loadingAttendees, checkInByCode } = useApp();
  const [permission, requestPermission] = useCameraPermissions();

  const [cameraActive, setCameraActive] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const scanLockRef = useRef(false);

  async function processCode(rawCode: string) {
    const code = rawCode.trim();
    if (!code || submitting) return;

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await checkInByCode(code);
      setResult(res);
      setCameraActive(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Check-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleBarCodeScanned(scanResult: BarcodeScanningResult) {
    if (scanLockRef.current || !cameraActive || submitting) return;
    scanLockRef.current = true;
    processCode(scanResult.data).finally(() => {
      setTimeout(() => {
        scanLockRef.current = false;
      }, 1200);
    });
  }

  function handleResetScanner() {
    setResult(null);
    setErrorMsg('');
    setManualCode('');
    setCameraActive(true);
  }

  function formatTime(iso: string | null) {
    if (!iso) return '';
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <ScreenContainer scroll maxWidth="md">
      {/* Header */}
      <View className="mb-5 flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-extrabold text-slate-900">
            QR Check-In
          </Text>
          <Text className="mt-0.5 text-sm text-slate-500">
            {isDemo ? 'Demo Mode • ' : ''}Scan attendee pass or enter code
          </Text>
        </View>

        <View className="rounded-full bg-violet-100 px-3.5 py-1.5">
          <Text className="text-xs font-bold text-brand-dark">
            {loadingAttendees && stats.totalRegistered === 0
              ? 'Syncing…'
              : `${stats.totalCheckedIn} / ${stats.totalRegistered} in`}
          </Text>
        </View>
      </View>

      {/* Scan Result Feedback */}
      {result ? (
        <View className="mb-5">
          {result.status === 'checked_in' && result.attendee ? (
            <StatusBanner
              tone="success"
              title={`Welcome, ${result.attendee.fullName}!`}
              subtitle={`${result.attendee.category} • ${result.attendee.qrCode} • Checked in at ${formatTime(result.attendee.checkedInAt)}`}
              actionLabel="Scan Next Attendee"
              onAction={handleResetScanner}
            />
          ) : null}

          {result.status === 'already_checked_in' && result.attendee ? (
            <StatusBanner
              tone="warning"
              title="Already Checked In"
              subtitle={`${result.attendee.fullName} (${result.attendee.qrCode}) checked in earlier at ${formatTime(result.attendee.checkedInAt)}.`}
              actionLabel="Scan Next Attendee"
              onAction={handleResetScanner}
            />
          ) : null}

          {result.status === 'not_found' ? (
            <StatusBanner
              tone="danger"
              title="Ticket Not Found"
              subtitle={`No registration matches "${result.scannedCode}". Register them as a walk-in guest?`}
              actionLabel="Register as Walk-In"
              onAction={() =>
                router.push({
                  pathname: '/(tabs)/register',
                  params: { qrCode: result.scannedCode },
                })
              }
              onDismiss={handleResetScanner}
            />
          ) : null}
        </View>
      ) : null}

      {errorMsg ? (
        <View className="mb-5">
          <StatusBanner
            tone="danger"
            title="Error"
            subtitle={errorMsg}
            onDismiss={() => setErrorMsg('')}
          />
        </View>
      ) : null}

      {/* Camera Viewport */}
      <View className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-900">
        {!permission ? (
          <View className="h-72 items-center justify-center p-6">
            <Text className="text-sm text-slate-300">
              Checking camera permissions…
            </Text>
          </View>
        ) : !permission.granted ? (
          <View className="h-72 items-center justify-center p-6">
            <Ionicons name="camera-outline" size={40} color="#CBD5E1" />
            <Text className="mt-3 text-center text-base font-bold text-white">
              Camera access needed
            </Text>
            <Text className="mt-1 text-center text-sm text-slate-300">
              Allow camera permission to scan attendee QR codes, or use manual
              code entry below.
            </Text>
            <Pressable
              onPress={requestPermission}
              className="mt-4 rounded-xl bg-brand px-5 py-2.5 active:bg-brand-dark"
            >
              <Text className="text-sm font-bold text-white">
                Enable Camera
              </Text>
            </Pressable>
          </View>
        ) : cameraActive ? (
          <View className="relative h-80 w-full">
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={handleBarCodeScanned}
            />
            {/* Target reticle overlay */}
            <View
              pointerEvents="none"
              className="absolute inset-0 items-center justify-center"
            >
              <View className="h-48 w-48 rounded-3xl border-2 border-white/80 bg-transparent" />
              <Text className="mt-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
                Align QR code inside frame
              </Text>
            </View>
          </View>
        ) : (
          <View className="h-52 items-center justify-center p-6">
            <Ionicons name="pause-circle-outline" size={40} color="#CBD5E1" />
            <Text className="mt-2 text-base font-bold text-white">
              Scanner paused
            </Text>
            <Pressable
              onPress={handleResetScanner}
              className="mt-4 rounded-xl bg-brand px-5 py-2.5 active:bg-brand-dark"
            >
              <Text className="text-sm font-bold text-white">
                Resume Camera
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Manual Code Entry */}
      <View className="mt-6 rounded-3xl border border-slate-200 bg-white p-5">
        <Text className="text-base font-bold text-slate-900">
          Manual Code Check-In
        </Text>
        <Text className="mt-1 text-xs text-slate-500">
          {isDemo
            ? 'Try demo codes like PHM-1003, PHM-1004, PHM-1001, or any unknown code.'
            : 'Type or paste a ticket code if the QR cannot be scanned.'}
        </Text>

        <View className="mt-4 flex-row gap-2.5">
          <TextInput
            value={manualCode}
            onChangeText={setManualCode}
            placeholder="e.g. PHM-1003"
            placeholderTextColor="#94A3B8"
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={() => processCode(manualCode)}
            className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base text-slate-900"
          />
          <View className="w-28">
            <PhantomButton
              title="Check In"
              onPress={() => processCode(manualCode)}
              loading={submitting}
              disabled={!manualCode.trim()}
            />
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
