import Svg, { Circle, Path } from 'react-native-svg';

/** Original mark for the prototype: a "b" whose bowl holds a wave. Not BCA's logo. */
export function LogoMark({ size = 32, color = '#fff', opacity = 1 }: { size?: number; color?: string; opacity?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" opacity={opacity}>
      <Path d="M13 7 V39" stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" />
      <Circle cx={34} cy={38} r={21} stroke={color} strokeWidth={8} fill="none" />
      <Path d="M24 40 C28 32 32 32 35 38 C38 44 41 43 44 37" stroke={color} strokeWidth={6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
