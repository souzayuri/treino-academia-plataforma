import { Modal, View } from "react-native";

import { Press } from "@/components/ui/press";
import { Txt } from "@/components/ui/txt";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmação controlada (Alert.alert não funciona no web). */
export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  destructive,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(20,25,23,0.45)",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View className="bg-surface rounded-[28px] p-6 border border-border" style={{ gap: 12 }}>
          <Txt w="bold" className="text-xl text-foreground">
            {title}
          </Txt>
          {message ? (
            <Txt className="text-base text-muted leading-relaxed">{message}</Txt>
          ) : null}
          <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
            <Press
              onPress={onCancel}
              style={{ flex: 1, height: 52, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: "transparent", borderWidth: 1, borderColor: "transparent" }}
            >
              <Txt w="semibold" className="text-base text-muted">
                {cancelLabel}
              </Txt>
            </Press>
            <Press
              onPress={onConfirm}
              style={{ flex: 1.3, height: 52, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: destructive ? "#B4432F" : "#315C4C" }}
            >
              <Txt w="bold" className="text-base" style={{ color: "#F9F6F0" }}>
                {confirmLabel}
              </Txt>
            </Press>
          </View>
        </View>
      </View>
    </Modal>
  );
}
