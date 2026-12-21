import * as Haptics from "expo-haptics";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";

export interface PressProps extends Omit<PressableProps, "style"> {
  style?: StyleProp<ViewStyle>;
  /** Feedback tátil leve ao tocar (desligado no web). */
  haptic?: boolean;
}

/** Pressable com estilo direto (NativeWind não estiliza o próprio Pressable aqui). */
export function Press({ style, onPressIn, haptic = true, ...rest }: PressProps) {
  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPressIn?.(e);
      }}
      style={({ pressed }) => [
        style,
        pressed && { opacity: 0.78, transform: [{ scale: 0.985 }] },
      ]}
    />
  );
}
