import { View } from 'react-native';
import { Txt } from './txt';

export function StatusPill({ active, color }: { active: boolean; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: active ? '#35C47C' : '#E5484D' }} />
      <Txt size={13} color={color}>{active ? 'Ativo' : 'Bloqueado'}</Txt>
    </View>
  );
}
