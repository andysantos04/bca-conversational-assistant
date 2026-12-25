import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { customer } from '@/data/mock';
import { useAppState } from '@/state/app-state';
import { colors } from '@/theme';
import { useLogout } from './bottom-bar';
import { Txt } from './txt';

export function SideMenu() {
  const { menuOpen, setMenuOpen, notAvailable } = useAppState();
  const insets = useSafeAreaInsets();
  const logout = useLogout();

  useEffect(() => {
    if (!menuOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setMenuOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [menuOpen, setMenuOpen]);

  if (!menuOpen) return null;

  const items: [string, () => void][] = [
    ['Home', () => router.dismissTo('/')],
    ['Contas', () => router.navigate('/movimentos/conta')],
    ['Cartões', () => router.navigate('/cartoes')],
    ['Operações', notAvailable],
    ['Beneficiários', notAvailable],
    ['Depósitos a Prazo', notAvailable],
    ['Financiamentos', notAvailable],
    ['Câmbios', () => router.navigate({ pathname: '/mensagens', params: { intent: 'fx.rates' } })],
    ['A minha aplicação', notAvailable],
  ];

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <LinearGradient colors={[colors.navy, colors.navy, colors.sky]} style={[styles.panel, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Feather name="user" size={36} color={colors.blue} />
          </View>
          <Txt size={19} weight="bold" color={colors.white} style={{ flex: 1 }}>{customer.name}</Txt>
        </View>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 12 }}>
          {items.map(([label, action]) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              style={styles.item}
              onPress={() => {
                setMenuOpen(false);
                action();
              }}
            >
              <Txt size={18} color={colors.white}>{label}</Txt>
              <View style={styles.underline} />
            </Pressable>
          ))}
        </ScrollView>
        <Pressable accessibilityRole="button" style={styles.logout} onPress={logout}>
          <Txt weight="semibold">Logout</Txt>
        </Pressable>
      </LinearGradient>
      <Pressable accessibilityRole="button" accessibilityLabel="Fechar menu" style={{ flex: 1 }} onPress={() => setMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 10 },
  panel: { width: '86%', maxWidth: 380, paddingHorizontal: 20 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.45)' },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  item: { minHeight: 52, justifyContent: 'center', paddingHorizontal: 12 },
  underline: { width: 96, height: 1, marginTop: 6, backgroundColor: '#5FA8EE' },
  logout: { height: 48, borderRadius: 14, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
