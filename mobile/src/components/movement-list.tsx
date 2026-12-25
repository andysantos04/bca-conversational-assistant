import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, View } from 'react-native';
import type { Movement } from '@/data/mock';
import { money } from '@/lib/format';
import { colors, shadow } from '@/theme';
import { Txt } from './txt';

/** Movements grouped by date. Expects them sorted, newest first. */
export function MovementList({ items }: { items: Movement[] }) {
  return (
    <View>
      {items.map((m, i) => {
        const incoming = m.amount > 0;
        const newDay = i === 0 || items[i - 1].date !== m.date;
        return (
          <View key={m.id}>
            {newDay && <Txt size={13} color={colors.muted} style={styles.date}>{m.date}</Txt>}
            <View style={[styles.row, !newDay && styles.divider]}>
              <View style={styles.icon}>
                <Feather name={incoming ? 'arrow-down' : 'arrow-up'} size={20} color={colors.navy} />
              </View>
              <Txt weight="semibold" style={styles.description} numberOfLines={2}>{m.description}</Txt>
              <Txt weight="semibold" color={incoming ? colors.green : colors.ink}>{money(m.amount)} CVE</Txt>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  date: { marginTop: 14, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: colors.line },
  icon: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow },
  description: { flex: 1 },
});
