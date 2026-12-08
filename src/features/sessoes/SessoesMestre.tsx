// Mestre: lista de sessões na página da campanha e botão para criar.
import { Btn, Card, ErrorText, Heading, Muted } from "@/features/components/ui";
import { colors } from "@/theme";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { createSessao, listSessoes, type Sessao } from "./api";

// "2026-12-01" -> "01/12/2026"
export const dataBR = (d: string) => d.split("-").reverse().join("/");

export function SessoesMestre({
  campanhaId,
  onOpen,
}: {
  campanhaId: string;
  onOpen: (sessaoId: string) => void;
}) {
  const [itens, setItens] = useState<Sessao[]>([]);
  const [erro, setErro] = useState("");

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const r = await listSessoes(campanhaId);
        if (r.ok) setItens(r.data);
        else setErro(r.error);
      })();
    }, [campanhaId]),
  );

  // Um toque cria o bloco e já abre para escrever.
  async function criar() {
    const r = await createSessao(campanhaId, "Nova anotação");
    if (!r.ok) return setErro(r.error);
    setErro("");
    onOpen(r.data.id);
  }

  return (
    <>
      <Heading>Anotações ({itens.length})</Heading>
      <ErrorText>{erro}</ErrorText>
      {itens.length === 0 && <Muted>Nenhuma anotação ainda.</Muted>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {itens.map((s) => (
          <Card key={s.id} onPress={() => onOpen(s.id)}>
            <View style={{ width: 160, minHeight: 60, gap: 2 }}>
              <Text
                numberOfLines={2}
                style={{ color: colors.accent, fontWeight: "700" }}
              >
                {s.title}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                {dataBR(s.session_date)}
              </Text>
            </View>
          </Card>
        ))}
      </View>
      <Btn label="+ Novo bloco" variant="ghost" onPress={criar} />
    </>
  );
}
