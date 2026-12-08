// Entrar e criar conta (a mesma tela, com um botão para alternar).
import { signIn, signUp } from "@/features/auth";
import {
    Btn,
    ErrorText,
    Field,
    Muted,
    Screen,
    Title,
} from "@/features/components/ui";
import { colors } from "@/theme";
import { useState } from "react";
import { Pressable, Text } from "react-native";

export default function Login() {
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [info, setInfo] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setErro("");
    setInfo("");
    if (!email.trim() || !senha) return setErro("Preencha e-mail e senha.");

    setEnviando(true);
    const r =
      modo === "criar"
        ? await signUp({ email, password: senha, name: nome })
        : await signIn({ email, password: senha });
    setEnviando(false);

    if (!r.ok) return setErro(r.error);
    if (modo === "criar" && r.needsEmailConfirmation) {
      setInfo(
        "Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre.",
      );
      setModo("entrar");
    }
    // Se entrou, a proteção de rotas leva para a área certa sozinha.
  }

  return (
    <Screen>
      <Title>As Grandes Fichas</Title>
      <Muted>
        {modo === "entrar"
          ? "Entre na sua conta."
          : "Crie a sua conta de jogador."}
      </Muted>

      {modo === "criar" && (
        <Field placeholder="Seu nome" value={nome} onChangeText={setNome} />
      )}
      <Field
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Field
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        onSubmitEditing={enviar}
      />

      <ErrorText>{erro}</ErrorText>
      {!!info && <Text style={{ color: colors.accent }}>{info}</Text>}

      <Btn
        label={modo === "entrar" ? "Entrar" : "Criar conta"}
        onPress={enviar}
        loading={enviando}
      />

      <Pressable
        onPress={() => {
          setErro("");
          setModo(modo === "entrar" ? "criar" : "entrar");
        }}
      >
        <Text
          style={{ color: colors.muted, textAlign: "center", marginTop: 8 }}
        >
          {modo === "entrar"
            ? "Não tem conta? Criar conta"
            : "Já tem conta? Entrar"}
        </Text>
      </Pressable>
    </Screen>
  );
}
