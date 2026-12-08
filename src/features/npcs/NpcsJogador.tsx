// Jogador: NPCs que o mestre revelou, com os corações de cada personagem.
import { Card, Heading, Linha, Muted } from "@/features/components/ui";
import { colors } from "@/theme";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { listNpcs, listRelations } from "./api";
import { RelacoesNpc } from "./Coracoes";
import type { Npc, NpcRel } from "./types";

export function NpcsJogador({
  campanhaId,
  fichas,
}: {
  campanhaId: string;
  fichas: { id: string; name: string }[];
}) {
  const [npcs, setNpcs] = useState<Npc[]>([]);
  const [rels, setRels] = useState<NpcRel[]>([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const n = await listNpcs(campanhaId); // a RLS já entrega só os revelados
        if (!n.ok) return;
        setNpcs(n.data);
        const r = await listRelations(n.data.map((x) => x.id));
        if (r.ok) setRels(r.data);
      })();
    }, [campanhaId]),
  );

  return (
    <>
      <Heading>NPCs</Heading>
      {npcs.length === 0 && (
        <Muted>O mestre ainda não mostrou nenhum NPC.</Muted>
      )}
      <Linha largura={340}>
        {npcs.map((n) => (
          <Card key={n.id}>
            <View style={{ gap: 6 }}>
              <Text
                style={{ color: colors.text, fontSize: 20, fontWeight: "700" }}
              >
                {n.name}
              </Text>
              {!!n.role && (
                <Text style={{ color: colors.accent }}>{n.role}</Text>
              )}
              {!!n.description && (
                <Text style={{ color: colors.muted, lineHeight: 20 }}>
                  {n.description}
                </Text>
              )}
              <Text
                style={{
                  color: colors.muted,
                  fontSize: 12,
                  textTransform: "uppercase",
                  marginTop: 6,
                }}
              >
                Relação com cada personagem
              </Text>
              <RelacoesNpc fichas={fichas} rels={rels} npcId={n.id} />
            </View>
          </Card>
        ))}
      </Linha>
    </>
  );
}
