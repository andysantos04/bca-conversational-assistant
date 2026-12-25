import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet } from 'react-native';
import { LogoMark } from '@/components/logo';
import { Txt } from '@/components/txt';
import { colors } from '@/theme';

/** Shown after logout. Deliberately has no credential fields. */
export default function Enter() {
  return (
    <LinearGradient colors={[colors.navy, colors.sky]} style={styles.page}>
      <StatusBar style="light" />
      <LogoMark size={96} />
      <Txt size={30} weight="bold" color={colors.white}>BCA</Txt>
      <Txt color={colors.white} style={styles.text}>
        Protótipo de estudantes com dados fictícios. Não é a aplicação oficial do banco.
      </Txt>
      <Pressable accessibilityRole="button" style={styles.button} onPress={() => router.replace('/')}>
        <Txt weight="semibold" color={colors.navy}>Entrar na demonstração</Txt>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  text: { textAlign: 'center', lineHeight: 22 },
  button: { alignSelf: 'stretch', height: 52, marginTop: 20, borderRadius: 14, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
