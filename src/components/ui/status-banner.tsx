import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

type BannerTone = 'success' | 'warning' | 'danger' | 'info';

type StatusBannerProps = {
  tone: BannerTone;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
};

const TONE_STYLES: Record<
  BannerTone,
  { container: string; title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap; iconColor: string }
> = {
  success: {
    container: 'border-green-200 bg-green-50',
    title: 'text-green-900',
    subtitle: 'text-green-700',
    icon: 'checkmark-circle',
    iconColor: '#16A34A',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50',
    title: 'text-amber-900',
    subtitle: 'text-amber-700',
    icon: 'alert-circle',
    iconColor: '#D97706',
  },
  danger: {
    container: 'border-red-200 bg-red-50',
    title: 'text-red-900',
    subtitle: 'text-red-700',
    icon: 'close-circle',
    iconColor: '#DC2626',
  },
  info: {
    container: 'border-violet-200 bg-violet-50',
    title: 'text-violet-900',
    subtitle: 'text-violet-700',
    icon: 'information-circle',
    iconColor: '#7C3AED',
  },
};

export default function StatusBanner({
  tone,
  title,
  subtitle,
  actionLabel,
  onAction,
  onDismiss,
}: StatusBannerProps) {
  const style = TONE_STYLES[tone];

  return (
    <View className={`rounded-2xl border p-4 ${style.container}`}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 flex-row items-start gap-3">
          <Ionicons name={style.icon} size={22} color={style.iconColor} />
          <View className="flex-1">
            <Text className={`text-base font-bold ${style.title}`}>{title}</Text>
            {subtitle ? (
              <Text className={`mt-1 text-sm leading-5 ${style.subtitle}`}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {onDismiss ? (
          <Pressable onPress={onDismiss} hitSlop={8}>
            <Ionicons name="close" size={18} color="#64748B" />
          </Pressable>
        ) : null}
      </View>

      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          className="mt-3 self-start rounded-xl bg-slate-900 px-4 py-2 active:bg-slate-800"
        >
          <Text className="text-xs font-bold text-white">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
