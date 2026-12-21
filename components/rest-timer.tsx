import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Vibration, View } from "react-native";

import { Press } from "@/components/ui/press";
import { Txt } from "@/components/ui/txt";
import { formatClock } from "@/lib/summary";

export interface TimerRequest {
  total: number;
  key: number;
}

interface RestTimerProps {
  request: TimerRequest;
  onDismiss: () => void;
}

/** Folha flutuante com contagem regressiva da pausa entre séries. */
export function RestTimer({ request, onDismiss }: RestTimerProps) {
  const [total, setTotal] = useState(request.total);
  const [endsAt, setEndsAt] = useState(() => Date.now() + request.total * 1000);
  const [now, setNow] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const slide = useRef(new Animated.Value(40)).current;
  const alerted = useRef(false);

  // Reinicia sempre que um novo pedido chega.
  useEffect(() => {
    setTotal(request.total);
    setEndsAt(Date.now() + request.total * 1000);
    setFinished(false);
    alerted.current = false;
    setNow(Date.now());
    slide.setValue(40);
    Animated.spring(slide, { toValue: 0, useNativeDriver: true, damping: 16 }).start();
  }, [request.key, request.total, slide]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const remaining = Math.max(0, (endsAt - now) / 1000);

  useEffect(() => {
    if (remaining <= 0 && !finished) {
      setFinished(true);
      if (!alerted.current) {
        alerted.current = true;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        if (Platform.OS === "android") Vibration.vibrate(400);
      }
    }
  }, [remaining, finished]);

  const adjust = (delta: number) => {
    setEndsAt((prev) => Math.max(Date.now() + 1000, prev + delta * 1000));
    setTotal((t) => Math.max(5, t + delta));
    if (finished) {
      setFinished(false);
      alerted.current = false;
    }
  };

  const pct = total > 0 ? Math.min(1, Math.max(0, remaining / total)) : 0;

  return (
    <Animated.View style={{ transform: [{ translateY: slide }] }}>
      <View
        className="bg-surface rounded-[26px] border border-border"
        style={{ padding: 14, shadowColor: "#1E2622", shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: finished ? "#315C4C" : "#C2653F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MaterialCommunityIcons name={finished ? "check" : "timer-sand"} size={24} color="#F9F6F0" />
          </View>
          <View style={{ flex: 1 }}>
            <Txt w="medium" className="text-xs text-muted uppercase" style={{ letterSpacing: 1.2 }}>
              {finished ? "Pausa concluída" : "Descanso"}
            </Txt>
            <Txt w="extrabold" className="text-3xl text-foreground" tabular>
              {finished ? "Bora!" : formatClock(remaining)}
            </Txt>
          </View>
          <View style={{ flexDirection: "row", gap: 6 }}>
            <Press
              onPress={() => adjust(-15)}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
            >
              <Txt w="bold" className="text-sm text-foreground">
                −15
              </Txt>
            </Press>
            <Press
              onPress={() => adjust(15)}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#E3DACB", alignItems: "center", justifyContent: "center" }}
            >
              <Txt w="bold" className="text-sm text-foreground">
                +15
              </Txt>
            </Press>
            <Press
              onPress={onDismiss}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#315C4C", alignItems: "center", justifyContent: "center" }}
            >
              <MaterialCommunityIcons name="play" size={20} color="#F9F6F0" />
            </Press>
          </View>
        </View>
        <View style={{ height: 4, borderRadius: 99, backgroundColor: "#E3DACB", marginTop: 12, overflow: "hidden" }}>
          <View
            style={{
              height: 4,
              width: `${pct * 100}%`,
              backgroundColor: finished ? "#315C4C" : "#C2653F",
              borderRadius: 99,
            }}
          />
        </View>
      </View>
    </Animated.View>
  );
}
