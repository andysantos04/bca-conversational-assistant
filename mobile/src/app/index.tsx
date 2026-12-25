import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Amount } from '@/components/amount';
import { BottomBar } from '@/components/bottom-bar';
import { LogoMark } from '@/components/logo';
import { Txt } from '@/components/txt';
import { account, customer } from '@/data/mock';
import { useAppState } from '@/state/app-state';
import { colors, shadow } from '@/theme';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export default function Home() {
  const { top } = useSafeAreaInsets();
  const { setMenuOpen, notAvailable } = useAppState();

  const tiles: [string, IconName, () => void][] = [
    ['Transferências', 'swap-horizontal', notAvailable],
    ['Cartões', 'credit-card-outline', () => router.navigate('/cartoes')],
    ['Carregamentos', 'cellphone', notAvailable],
    ['Pagamentos', 'cash-fast', notAvailable],
    ['Créditos', 'cash-multiple', notAvailable],
    ['Movimentos', 'wallet-outline', () => router.navigate('/movimentos/conta')],
  ];

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <LinearGradient colors={[colors.navy, colors.blue]} style={[styles.hero, { paddingTop: top + 8 }]}>
          <View style={styles.watermark}>
            <LogoMark size={270} opacity={0.1} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Abrir menu" style={styles.menu} onPress={() => setMenuOpen(true)}>
            <Feather name="menu" size={28} color={colors.white} />
          </Pressable>
          <View style={styles.brand}>
            <LogoMark size={40} />
            <Txt size={24} weight="bold" color={colors.white}>BCA</Txt>
            <View style={styles.tag}>
              <Txt size={12} color={colors.white}>protótipo</Txt>
            </View>
          </View>
          <View style={styles.greeting}>
            <Txt accessibilityRole="header" size={22} weight="semibold" color={colors.white} style={{ flex: 1 }}>
              Olá, {customer.name}
            </Txt>
            <View style={styles.avatar}>
              <Feather name="user" size={34} color={colors.blue} />
            </View>
          </View>
          <Txt color={colors.white} style={{ marginBottom: 4 }}>{account.name}</Txt>
          <Amount value={account.balance} color={colors.white} size={26} />
        </LinearGradient>

        <Pressable accessibilityRole="button" style={styles.ask} onPress={() => router.navigate('/mensagens')}>
          <Feather name="message-circle" size={22} color={colors.navy} />
          <Txt weight="semibold" color={colors.navy} style={{ flex: 1 }}>Perguntar ao assistente</Txt>
          <Feather name="chevron-right" size={22} color={colors.navy} />
        </Pressable>

        <View style={styles.grid}>
          {tiles.map(([label, icon, action]) => (
            <Pressable key={label} accessibilityRole="button" onPress={action} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.6 }]}>
              <MaterialCommunityIcons name={icon} size={42} color={colors.red} />
              <Txt>{label}</Txt>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <BottomBar home />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 30, borderBottomRightRadius: 72, overflow: 'hidden' },
  watermark: { position: 'absolute', right: -50, top: 50 },
  menu: { width: 48, height: 48, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tag: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1 },
  greeting: { flexDirection: 'row', alignItems: 'center', marginVertical: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  ask: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 22, marginTop: 20, padding: 16, borderRadius: 14, backgroundColor: '#E8F0FA' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, paddingHorizontal: 22, paddingTop: 16 },
  tile: { flexGrow: 1, flexBasis: '45%', height: 132, borderRadius: 14, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', gap: 12, ...shadow },
});
