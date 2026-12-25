import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppState } from '@/state/app-state';
import { colors } from '@/theme';
import { LogoMark } from './logo';
import { Txt } from './txt';

export function useLogout() {
  const { resetDemo } = useAppState();
  return () => {
    resetDemo();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/entrar');
  };
}

export function BottomBar({ home }: { home?: boolean }) {
  const { bottom } = useSafeAreaInsets();
  const logout = useLogout();
  const homeColor = home ? colors.navy : colors.ink;
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottom, 10) }]}>
      <Pressable accessibilityRole="button" style={styles.item} onPress={() => router.dismissTo('/')}>
        <LogoMark size={24} color={homeColor} />
        <Txt size={13} color={homeColor} weight={home ? 'semibold' : 'regular'}>Home</Txt>
      </Pressable>
      <Pressable accessibilityRole="button" style={styles.item} onPress={() => router.navigate('/mensagens')}>
        <Feather name="message-circle" size={24} color={colors.ink} />
        <Txt size={13}>Mensagens</Txt>
      </Pressable>
      <Pressable accessibilityRole="button" style={styles.item} onPress={logout}>
        <Feather name="log-out" size={24} color={colors.ink} />
        <Txt size={13}>Logout</Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 12,
    boxShadow: '0px -2px 14px rgba(20, 40, 70, 0.12)',
  },
  item: { flex: 1, alignItems: 'center', gap: 4, minHeight: 48 },
});
