import { View } from "react-native";

interface SetDotsProps {
  total: number;
  done: number;
  tone?: "light" | "dark";
  size?: "sm" | "lg";
}

/** Barras que mostram quantas séries já foram concluídas (motivo-assinatura do app). */
export function SetDots({ total, done, tone = "dark", size = "sm" }: SetDotsProps) {
  const h = size === "lg" ? 6 : 4;
  const on = tone === "light" ? "#EFE9DF" : "#315C4C";
  const off = tone === "light" ? "rgba(239,233,223,0.28)" : "#DCD3C3";
  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{ height: h, flex: 1, borderRadius: 99, backgroundColor: i < done ? on : off }}
        />
      ))}
    </View>
  );
}
