import { Text, type TextProps } from 'react-native';
import { colors } from '@/theme';

const fonts = { regular: 'OpenSans_400Regular', semibold: 'OpenSans_600SemiBold', bold: 'OpenSans_700Bold' };

type Props = TextProps & { size?: number; weight?: keyof typeof fonts; color?: string };

export function Txt({ size = 15, weight = 'regular', color = colors.ink, style, ...rest }: Props) {
  return <Text {...rest} style={[{ fontFamily: fonts[weight], fontSize: size, color }, style]} />;
}
