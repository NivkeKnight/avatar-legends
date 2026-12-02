// Peças visuais simples e reutilizáveis.
import { colors, elementos, fonts } from "@/theme";
import { Children, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

export function Screen({
  children,
  wide,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[s.content, wide && { maxWidth: 1040 }]}
      keyboardShouldPersistTaps="handled"
    >
      <ElementBar />
      {children}
    </ScrollView>
  );
}

// Faixa fina com as cores da Água, Terra, Fogo e Ar.
export function ElementBar() {
  return (
    <View
      style={{
        flexDirection: "row",
        height: 5,
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      {Object.values(elementos).map((c) => (
        <View key={c} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
}

// Quadro com faixa de título, como as caixas da ficha de papel.
export function Painel({
  titulo,
  cor,
  children,
}: {
  titulo: string;
  cor?: string;
  children: ReactNode;
}) {
  return (
    <View style={s.cardOuter}>
      <View
        style={{
          backgroundColor: "#33271b",
          paddingVertical: 6,
          paddingHorizontal: 12,
          borderBottomWidth: 3,
          borderBottomColor: cor ?? colors.accent,
        }}
      >
        <Text style={s.painelTitulo}>{titulo}</Text>
      </View>
      <View style={[s.card, { borderTopWidth: 0, gap: 10 }]}>{children}</View>
    </View>
  );
}

// Linha de painéis lado a lado (quebra para baixo no celular).
// Grade de painéis/cartões: calcula quantas colunas cabem e monta linha por linha
// (a linha cresce até o item mais alto, então nada se sobrepõe).
export function Linha({
  children,
  largura = 300,
}: {
  children: ReactNode;
  largura?: number;
}) {
  const [w, setW] = useState(0);
  const itens = Children.toArray(children);
  const cols = Math.max(1, Math.floor((w + 12) / (largura + 12)));
  const linhas: ReactNode[][] = [];
  for (let i = 0; i < itens.length; i += cols)
    linhas.push(itens.slice(i, i + cols));
  return (
    <View
      style={{ gap: 12 }}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
    >
      {linhas.map((l, i) => (
        <View
          key={i}
          style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}
        >
          {Array.from({ length: cols }, (_, k) => (
            <View key={k} style={{ flex: 1, minWidth: 0 }}>
              {l[k] ?? null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={s.title}>{children}</Text>;
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <View style={{ marginTop: 14, gap: 4 }}>
      <Text style={s.heading}>{children}</Text>
      <View style={{ height: 1, backgroundColor: colors.border }} />
    </View>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={s.muted}>{children}</Text>;
}

export function ErrorText({ children }: { children?: string }) {
  return children ? <Text style={s.error}>{children}</Text> : null;
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...props}
      style={[s.input, props.style]}
    />
  );
}

export function Btn({
  label,
  onPress,
  loading,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  variant?: "primary" | "ghost" | "danger";
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={[
        s.btn,
        variant === "ghost" && s.btnGhost,
        variant === "danger" && s.btnDanger,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? colors.onAccent : colors.text}
        />
      ) : (
        <Text
          style={[
            s.btnText,
            variant !== "primary" && s.btnTextAlt,
            variant === "danger" && { color: colors.danger },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  onPress,
}: {
  children: ReactNode;
  onPress?: () => void;
}) {
  return onPress ? (
    <Pressable onPress={onPress} style={s.cardOuter}>
      <View style={s.card}>{children}</View>
    </Pressable>
  ) : (
    <View style={s.cardOuter}>
      <View style={s.card}>{children}</View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: {
    padding: 24,
    gap: 12,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  title: {
    color: colors.accent,
    fontSize: 32,
    fontFamily: fonts.titulo,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 6,
  },
  heading: {
    color: colors.text,
    fontSize: 17,
    fontFamily: fonts.titulo,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  muted: { color: colors.muted, fontSize: 15, fontFamily: fonts.corpo },
  error: { color: colors.danger, fontSize: 15, fontFamily: fonts.corpo },
  input: {
    color: colors.text,
    fontSize: 17,
    fontFamily: fonts.corpo,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#1d1611",
  },
  painelTitulo: {
    color: colors.accent,
    fontFamily: fonts.titulo,
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  btn: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    borderRadius: 2,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f0cf7a",
  },
  btnGhost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnDanger: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: colors.danger,
  },
  btnText: {
    color: colors.onAccent,
    fontSize: 15,
    fontFamily: fonts.titulo,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  btnTextAlt: { color: colors.text },
  // moldura dupla, como as bordas das fichas de papel
  cardOuter: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 3,
    padding: 3,
    backgroundColor: colors.bg,
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: "#473823",
    borderRadius: 2,
    padding: 14,
    gap: 6,
  },
});
