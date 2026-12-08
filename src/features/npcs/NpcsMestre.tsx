// Mestre: lista de NPCs da campanha (na página da campanha) e botão para criar.
import {
    Btn,
    Card,
    ErrorText,
    Field,
    Heading,
    Linha,
    Muted,
} from "@/features/components/ui";
import { colors } from "@/theme";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { createNpc, listNpcs } from "./api";
import type { Npc } from "./types";

export function NpcsMestre({
  campanhaId,
  onOpen,
}: {
  campanhaId: string;
  onOpen: (npcId: string) => void;
}) {
  const [npcs, setNpcs] = useState<Npc[]>([]);
  const [novo, setNovo] = useState(false);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const r = await listNpcs(campanhaId);
        if (r.ok) setNpcs(r.data);
        else setErro(r.error);
      })();
    }, [campanhaId]),
  );

  async function criar() {
    const r = await createNpc(campanhaId, nome);
    if (!r.ok) return setErro(r.error);
    setNome("");
    setNovo(false);
    setErro("");
    onOpen(r.data.id);
  }

  return (
    <>
      <Heading>NPCs ({npcs.length})</Heading>
      <ErrorText>{erro}</ErrorText>
      {npcs.length === 0 && <Muted>Nenhum NPC ainda.</Muted>}
      <Linha>
        {npcs.map((n) => (
          <Card key={n.id} onPress={() => onOpen(n.id)}>
            <View style={{ gap: 2 }}>
              <Text
                style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}
              >
                {n.name}
              </Text>
              {!!n.role && (
                <Text style={{ color: colors.muted }}>{n.role}</Text>
              )}
              <Text
                style={{
                  color: n.revealed ? colors.accent : colors.muted,
                  fontSize: 12,
                }}
              >
                {n.revealed
                  ? "Revelado aos jogadores"
                  : "Escondido dos jogadores"}
              </Text>
            </View>
          </Card>
        ))}
      </Linha>
      {novo ? (
        <Card>
          <Field
            placeholder="Nome do NPC"
            value={nome}
            onChangeText={setNome}
          />
          <Btn label="Criar NPC" onPress={criar} />
          <Btn
            label="Cancelar"
            variant="ghost"
            onPress={() => setNovo(false)}
          />
        </Card>
      ) : (
        <Btn label="+ Novo NPC" variant="ghost" onPress={() => setNovo(true)} />
      )}
    </>
  );
}
