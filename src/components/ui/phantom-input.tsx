
import {
    Text,
    TextInput,
    View,
    type KeyboardTypeOptions,
    type ReturnKeyTypeOptions,
    type TextInputProps
} from 'react-native';

type PhantomInputProps = {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    placeholder?: string;
    error?: string;
    keyboardType?: KeyboardTypeOptions;
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    autoCorrect?: boolean;
    autoComplete?: TextInputProps['autoComplete'];
    editable?: boolean;
    returnKeyType?: ReturnKeyTypeOptions;
    onSubmitEditing?: () => void;
};

export default function PhantomInput({
    label,
    value,
    onChangeText,
    placeholder,
    error,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
    autoCorrect = true,
    autoComplete,
    editable = true,
    returnKeyType,
    onSubmitEditing,
}: PhantomInputProps) {
    return (
        <View>
            <Text className="mb-2 text-sm font-semibold text-slate-700">
                {label}
            </Text>

            <TextInput
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#94A3B8"
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                autoCorrect={autoCorrect}
                autoComplete={autoComplete}
                editable={editable}
                returnKeyType={returnKeyType}
                onSubmitEditing={onSubmitEditing}
                accessibilityLabel={label}
                className={`rounded-2xl border bg-slate-50 px-4 py-4 text-base text-slate-900 ${error ? 'border-red-500' : 'border-slate-200'
                    }`}
            />

            {error ? (
                <Text accessibilityRole="alert" className="mt-2 text-sm text-red-600">
                    {error}
                </Text>
            ) : null}
        </View>
    );
}
