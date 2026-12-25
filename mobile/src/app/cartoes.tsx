import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Amount } from '@/components/amount';
import { BottomBar } from '@/components/bottom-bar';
import { Header } from '@/components/header';
import { LogoMark } from '@/components/logo';
import { MovementList } from '@/components/movement-list';
import { StatusPill } from '@/components/status-pill';
import { Txt } from '@/components/txt';
import { movements } from '@/data/mock';
import { useAppState } from '@/state/app-state';
import { colors, shadow } from '@/theme';

const GAP = 16;

export default function Cards() {
  const { cards } = useAppState();
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const cardWidth = Math.max(width - 72, 0);
  const card = cards[index];
  const ask = (intent: string) => router.navigate({ pathname: '/mensagens', params: { intent, card: card.id } });

  const actions: [string, ComponentProps<typeof Feather>['name'], () => void][] = [
    ['Ver detalhes', 'eye', () => router.navigate({ pathname: '/movimentos/[id]', params: { id: card.id } })],
    ['Limites', 'sliders', () => ask('card.limits')],
    ['Bloquear', 'lock', () => ask('card.block')],
  ];

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Header title="Cartões" />
      <ScrollView onLayout={(e) => setWidth(e.nativeEvent.layout.width)} contentContainerStyle={{ paddingBottom: 24 }}>
        <Txt accessibilityRole="header" size={20} weight="bold" style={styles.title}>Os meus Cartões</Txt>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardWidth + GAP}
          decelerationRate="fast"
          scrollEventThrottle={32}
          onScroll={(e) => {
            const next = Math.round(e.nativeEvent.contentOffset.x / (cardWidth + GAP));
            setIndex(Math.min(Math.max(next, 0), cards.length - 1));
          }}
          contentContainerStyle={styles.carousel}
        >
          {cards.map((c) => (
            <LinearGradient key={c.id} colors={[colors.navy, colors.blue]} style={[styles.card, { width: cardWidth }]}>
              <View style={styles.watermark}>
                <LogoMark size={210} opacity={0.12} />
              </View>
              <View style={styles.cardTop}>
                <Txt color={colors.white}>{c.type}</Txt>
                <StatusPill active={c.active} color={colors.white} />
              </View>
              <Txt size={19} weight="semibold" color={colors.white} numberOfLines={1}>{c.name}</Txt>
              <Txt color={colors.white}>•••• {c.last4}</Txt>
              <View style={{ marginTop: 'auto' }}>
                <Txt size={14} color={colors.white}>Saldo Disponível</Txt>
                <Amount value={c.balance} color={colors.white} />
              </View>
            </LinearGradient>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {cards.map((c, i) => (
            <View key={c.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <View style={styles.actions}>
          {actions.map(([label, icon, action]) => (
            <Pressable key={label} accessibilityRole="button" style={styles.action} onPress={action}>
              <View style={styles.actionIcon}>
                <Feather name={icon} size={22} color={colors.navy} />
              </View>
              <Txt size={14}>{label}</Txt>
            </Pressable>
          ))}
        </View>
        <View style={{ paddingHorizontal: 20 }}>
          <Txt accessibilityRole="header" size={18} weight="semibold" color={colors.navy}>Custos e Operações</Txt>
          <MovementList items={movements.filter((m) => m.productId === card.id)} />
        </View>
      </ScrollView>
      <BottomBar />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { margin: 20 },
  carousel: { gap: GAP, paddingHorizontal: 20 },
  card: { height: 196, borderRadius: 16, padding: 20, overflow: 'hidden' },
  watermark: { position: 'absolute', right: -30, bottom: -40 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginVertical: 20 },
  dot: { width: 24, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotActive: { width: 48, backgroundColor: colors.blue },
  actions: { flexDirection: 'row', marginBottom: 28 },
  action: { flex: 1, alignItems: 'center', gap: 8 },
  actionIcon: { width: 50, height: 50, borderRadius: 12, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow },
});
