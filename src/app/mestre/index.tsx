// Área do mestre: minhas campanhas.
import { signOut, useAuthSession } from "@/features/auth";
import {
  createCampaign,
  listCampaigns,
  type Campaign,
} from "@/features/campanhas";
import {
  Btn,
  Card,
  ErrorText,
  Field,
  Heading,
  Muted,
  Screen,
  Title,
} from "@/features/components/ui";
import { colors } from "@/theme";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";

const SISTEMAS = [
  ["avatar", "Avatar Legends"],
  ["jlu", "Justice League Unlimited"],
] as const;

export default function MestreHome() {
  const router = useRouter();
  const { profile } = useAuthSession();
  const [campanhas, setCampanhas] = useState<Campaign[]>([]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [sistema, setSistema] = useState<"avatar" | "jlu">("avatar");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    const r = await listCampaigns();
    if (r.ok) setCampanhas(r.data);
    else setErro(r.error);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  async function criar() {
    setErro("");
    setSalvando(true);
    const r = await createCampaign({
      title: titulo,
      description: descricao,
      system: sistema,
    });
    setSalvando(false);
    if (!r.ok) return setErro(r.error);
    setTitulo("");
    setDescricao("");
    carregar();
  }

  return (
    <Screen>
      <Title>Mestre</Title>
      <Muted>Olá, {profile?.name ?? "..."}.</Muted>

      <Heading>Nova campanha</Heading>
      <Field
        placeholder="Nome da campanha"
        value={titulo}
        onChangeText={setTitulo}
      />
      <Field
        placeholder="Descrição (opcional)"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />
      <Muted>Sistema de jogo</Muted>
      <View style={{ flexDirection: "row", gap: 8 }}>
        {SISTEMAS.map(([k, l]) => (
          <Pressable
            key={k}
            onPress={() => setSistema(k)}
            style={{
              flex: 1,
              padding: 10,
              alignItems: "center",
              borderWidth: 1,
              borderColor: sistema === k ? colors.accent : colors.border,
              backgroundColor: sistema === k ? colors.accent : "transparent",
            }}
          >
            <Text
              style={{
                color: sistema === k ? colors.onAccent : colors.text,
                fontWeight: "600",
              }}
            >
              {l}
            </Text>
          </Pressable>
        ))}
      </View>
      <Btn label="Criar campanha" onPress={criar} loading={salvando} />
      <ErrorText>{erro}</ErrorText>

      <Heading>Minhas campanhas</Heading>
      {campanhas.length === 0 && <Muted>Nenhuma campanha ainda.</Muted>}
      {campanhas.map((c) => (
        <Card
          key={c.id}
          onPress={() => router.push(`/mestre/campanha/${c.id}` as Href)}
        >
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "600" }}>
            {c.title}
          </Text>
          <Muted>
            {c.system === "jlu" ? "Justice League Unlimited" : "Avatar Legends"}
          </Muted>
          {!!c.description && <Muted>{c.description}</Muted>}
          <Muted>Código de convite: {c.invite_code}</Muted>
        </Card>
      ))}

      <Btn label="Sair" variant="ghost" onPress={() => signOut()} />
    </Screen>
  );
}
