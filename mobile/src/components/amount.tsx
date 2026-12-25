import Feather from '@expo/vector-icons/Feather';
import { Pressable, View } from 'react-native';
import { money } from '@/lib/format';
import { useAppState } from '@/state/app-state';
import { Txt } from './txt';

/** Balance with a button that hides or shows it. */
export function Amount({ value, color, size = 24 }: { value: number; color: string; size?: number }) {
  const { hidden, toggleHidden } = useAppState();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Txt size={size} weight="semibold" color={color}>
        {hidden ? '••••••' : money(value)} CVE
      </Txt>
      <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Mostrar saldo' : 'Ocultar saldo'} hitSlop={14} onPress={toggleHidden}>
        <Feather name={hidden ? 'eye' : 'eye-off'} size={18} color={color} />
      </Pressable>
    </View>
  );
}
