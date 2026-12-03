import { ActivityIndicator, Pressable, Text } from 'react-native';

type PhantomButtonProps = {
    title: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
}

export default function PhantomButton({
    title,
    onPress,
    loading = false,
    disabled = false
}: PhantomButtonProps) {
    const isDisabled = disabled || loading;
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={title}
            onPress={onPress}
            disabled={isDisabled}
            className={`items-center rounded-2xl py-4 ${isDisabled ? 'bg-violet-300' : 'bg-brand active:bg-brand-dark'
                }`}
        >
            {loading ? (
                <ActivityIndicator color='#FFF' />
            ) : (
                <Text className='text-base font-bold text-white'>{title}</Text>
            )}
        </Pressable>

    )
}