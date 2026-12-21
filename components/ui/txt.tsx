import { Text, type TextProps, type TextStyle } from "react-native";

export type TextWeight = "regular" | "medium" | "semibold" | "bold" | "extrabold";

export const MANROPE = {
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extrabold: "Manrope_800ExtraBold",
} as const;

export interface TxtProps extends TextProps {
  /** Peso da fonte Manrope. */
  w?: TextWeight;
  /** Números com largura fixa (cronômetros, contadores). */
  tabular?: boolean;
}

/** Texto padrão do app com a fonte Manrope carregada no layout raiz. */
export function Txt({ w = "regular", tabular, className, style, ...rest }: TxtProps & { className?: string }) {
  const base: TextStyle = tabular
    ? { fontFamily: MANROPE[w], fontVariant: ["tabular-nums"] }
    : { fontFamily: MANROPE[w] };
  return <Text {...rest} className={className} style={[base, style]} />;
}
