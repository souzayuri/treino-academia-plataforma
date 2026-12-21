import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";

import { Txt } from "@/components/ui/txt";

/** Marca do app: placa verde-mineral com halter + "TREINO YURI" em caixa alta espaçada. */
export function Wordmark() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 12,
          backgroundColor: "#315C4C",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MaterialCommunityIcons name="dumbbell" size={18} color="#EFE9DF" />
      </View>
      <View>
        <Txt w="extrabold" className="text-base text-foreground" style={{ letterSpacing: 3 }}>
          TREINO
        </Txt>
        <Txt w="bold" className="text-xs text-muted" style={{ letterSpacing: 3, marginTop: -2 }}>
          YURI
        </Txt>
      </View>
    </View>
  );
}
