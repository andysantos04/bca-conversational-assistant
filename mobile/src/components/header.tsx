import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppState } from '@/state/app-state';
import { colors, shadow } from '@/theme';
import { Txt } from './txt';

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function Header({ title, back }: { title: string; back?: boolean }) {
  const { top } = useSafeAreaInsets();
  const { setMenuOpen } = useAppState();
  return (
    <View style={[styles.header, { paddingTop: top }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={back ? 'Voltar' : 'Abrir menu'}
        onPress={back ? goBack : () => setMenuOpen(true)}
        style={styles.button}
      >
        <Feather name={back ? 'arrow-left' : 'menu'} size={26} color={colors.ink} />
      </Pressable>
      <Txt accessibilityRole="header" size={16} style={styles.title} numberOfLines={1}>
        {title}
      </Txt>
      <View style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, zIndex: 1, ...shadow },
  button: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, textAlign: 'center' },
});
