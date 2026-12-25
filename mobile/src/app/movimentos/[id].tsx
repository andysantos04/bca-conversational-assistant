import { Redirect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Amount } from '@/components/amount';
import { BottomBar } from '@/components/bottom-bar';
import { Header } from '@/components/header';
import { MovementList } from '@/components/movement-list';
import { StatusPill } from '@/components/status-pill';
import { Txt } from '@/components/txt';
import { account, movements } from '@/data/mock';
import { useAppState } from '@/state/app-state';
import { colors, shadow } from '@/theme';

/** Movements of the account ("conta") or of one card. */
export default function Movements() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cards } = useAppState();
  const card = cards.find((c) => c.id === id);
  const product = id === account.id ? account : card;
  if (!product) return <Redirect href="/" />;

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Header title={card ? 'Custos e Operações' : 'Movimentos'} back />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View style={styles.summary}>
          <View style={styles.top}>
            <Txt size={18} style={{ flex: 1 }}>{product.name}</Txt>
            {card && <StatusPill active={card.active} color={colors.muted} />}
          </View>
          {card && <Txt color={colors.muted}>•••• {card.last4}</Txt>}
          <Amount value={product.balance} color={colors.navy} />
        </View>
        <Txt accessibilityRole="header" size={18} weight="semibold" color={colors.navy} style={{ marginTop: 28 }}>
          {card ? 'Custos e Operações' : 'Últimos movimentos'}
        </Txt>
        <MovementList items={movements.filter((m) => m.productId === id)} />
      </ScrollView>
      <BottomBar />
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { borderRadius: 16, backgroundColor: colors.white, padding: 20, gap: 8, ...shadow },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
