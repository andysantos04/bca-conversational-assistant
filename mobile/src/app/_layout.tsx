import { OpenSans_400Regular, OpenSans_600SemiBold, OpenSans_700Bold, useFonts } from '@expo-google-fonts/open-sans';
import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SideMenu } from '@/components/side-menu';
import { Txt } from '@/components/txt';
import { AppStateProvider, useAppState } from '@/state/app-state';
import { colors } from '@/theme';

function Notice() {
  const { notice } = useAppState();
  if (!notice) return null;
  return (
    <View style={styles.notice} accessibilityLiveRegion="polite">
      <Txt size={14} color={colors.white}>{notice}</Txt>
    </View>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ OpenSans_400Regular, OpenSans_600SemiBold, OpenSans_700Bold });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <View style={styles.page}>
          {/* Keeps phone proportions when opened in a desktop browser. */}
          <View style={styles.phone}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }} />
            <SideMenu />
            <Notice />
          </View>
        </View>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#E3E8EF', alignItems: 'center' },
  phone: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.white, overflow: 'hidden' },
  notice: { position: 'absolute', bottom: 110, alignSelf: 'center', backgroundColor: colors.ink, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10, zIndex: 20 },
});
