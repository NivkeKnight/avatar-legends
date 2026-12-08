// Ficha do NPC (só o mestre edita): identidade, corações com os jogadores,
// dados de combate, técnicas e segredos. Cada alteração é salva na hora.
import {
    Btn,
    ErrorText,
    Heading,
    Linha,
    Muted,
    Screen,
    Title,
} from "@/features/components/ui";
import {
    listCharacters,
    STATUS_NEG,
    STATUS_POS,
    TREINAMENTOS,
    type CharacterListItem,
} from "@/features/personagens";
import { IMG_TREINO } from "@/features/personagens/treinamentos";
import { Chip, SaveField, Stepper, Wrap } from "@/features/personagens/widgets";
import { confirmar } from "@/lib/confirm";
import { colors } from "@/theme";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import {
    deleteNpc,
    getNpc,
    getSecret,
    listRelations,
    saveSecret,
    setHearts,
    updateNpc,
} from "./api";
import { RelacoesNpc } from "./Coracoes";
import type { Npc, NpcRel } from "./types";

// Atalhos de fadiga/condições (o mestre também pode ajustar a mão).
const IMPORTANCIA = [
  { label: "Comum", fadiga: 3, condicoes: 1 },
  { label: "Moderado", fadiga: 5, condicoes: 3 },
  { label: "Importante", fadiga: 10, condicoes: 5 },
];

const linhaTopo = {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
} as const;
const rotuloStatus = {
  color: colors.muted,
  fontSize: 12,
  textTransform: "uppercase",
} as const;

// Caixinha quadrada de status (positivo em dourado, negativo em vermelho).
function CaixinhaStatus({
  label,
  on,
  neg,
  onPress,
}: {
  label: string;
  on: boolean;
  neg?: boolean;
  onPress: () => void;
}) {
  const cor = neg ? colors.danger : colors.accent;
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: "row",
        gap: 8,
        alignItems: "center",
        paddingVertical: 3,
      }}
    >
      <View
        style={{
          width: 16,
          height: 16,
          borderWidth: 2,
          borderColor: on ? cor : colors.muted,
          backgroundColor: on ? cor : "transparent",
        }}
      />
      <Text style={{ color: colors.text, fontWeight: "600", fontSize: 15 }}>
        {label}
      </Text>
    </Pressable>
  );
}

// Quadrados da fadiga: no máximo 10 por linha, depois quebra para a linha de baixo.
function CaixasFadiga({
  total,
  value,
  onChange,
}: {
  total: number;
  value: number;
  onChange: (n: number) => void;
}) {
  const linhas = Math.ceil(total / 10);
  return (
    <View style={{ gap: 6 }}>
      {Array.from({ length: linhas }, (_, l) => (
        <View key={l} style={{ flexDirection: "row", gap: 6 }}>
          {Array.from({ length: Math.min(10, total - l * 10) }, (_, j) => {
            const i = l * 10 + j;
            const marcada = i < value;
            return (
              <Pressable
                key={i}
                // tocar na última marcada desmarca ela
                onPress={() => onChange(marcada && i === value - 1 ? i : i + 1)}
                style={{
                  width: 26,
                  height: 26,
                  borderWidth: 2,
                  borderColor: marcada ? colors.accent : colors.muted,
                  backgroundColor: marcada ? colors.accent : "transparent",
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function FichaNpc({ id, onBack }: { id: string; onBack: () => void }) {
  const [n, setN] = useState<Npc | null>(null);
  const [fichas, setFichas] = useState<CharacterListItem[]>([]);
  const [rels, setRels] = useState<NpcRel[]>([]);
  const [segredo, setSegredo] = useState("");
  const [novaCond, setNovaCond] = useState("");
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    const a = await getNpc(id);
    if (!a.ok) return setErro(a.error);
    setN(a.data);
    if (a.data.campaign_id) {
      const f = await listCharacters(a.data.campaign_id);
      if (f.ok) setFichas(f.data);
    }
    const r = await listRelations([id]);
    if (r.ok) setRels(r.data);
    const s = await getSecret(id);
    if (s.ok) setSegredo(s.data);
  }, [id]);
  useEffect(() => {
    carregar();
  }, [carregar]);

  if (!n)
    return (
      <Screen>
        <Btn label="‹ Voltar" variant="ghost" onPress={onBack} />
        <Muted>Carregando…</Muted>
        <ErrorText>{erro}</ErrorText>
      </Screen>
    );

  // Salva um campo e atualiza a tela na hora (volta ao valor antigo se o banco recusar).
  async function salvar(patch: Partial<Npc>) {
    if (!n) return;
    const antigo = n;
    setN({ ...n, ...patch });
    setErro("");
    const r = await updateNpc(n.id, patch);
    if (!r.ok) {
      setN(antigo);
      setErro(r.error);
    }
  }

  async function darCoracoes(characterId: string, hearts: number) {
    const antigo = rels;
    const existe = rels.some((r) => r.character_id === characterId);
    setRels(
      existe
        ? rels.map((r) =>
            r.character_id === characterId ? { ...r, hearts } : r,
          )
        : [
            ...rels,
            {
              id: `novo-${characterId}`,
              npc_id: id,
              character_id: characterId,
              hearts,
            },
          ],
    );
    const r = await setHearts(id, characterId, hearts);
    if (!r.ok) {
      setRels(antigo);
      setErro(r.error);
    }
  }

  async function apagar() {
    if (!(await confirmar(`Apagar o NPC ${n!.name}?`, "Apagar"))) return;
    const r = await deleteNpc(n!.id);
    if (!r.ok) return setErro(r.error);
    onBack();
  }

  const alternar = (lista: string[], k: string) =>
    lista.includes(k) ? lista.filter((x) => x !== k) : [...lista, k];

  return (
    <Screen wide>
      <Btn label="‹ Voltar" variant="ghost" onPress={onBack} />
      <ErrorText>{erro}</ErrorText>

      <Linha largura={420}>
        {/* ===== Esquerda: quem é, relação com os jogadores, segredos ===== */}
        <View style={{ gap: 10 }}>
          <Title>{n.name}</Title>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Nome</Text>
          <SaveField
            value={n.name}
            onSave={(v) => v.trim() && salvar({ name: v.trim() })}
          />
          <Text style={{ color: colors.muted, fontSize: 13 }}>
            Papel (ex.: cozinheiro, vilão, guia)
          </Text>
          <SaveField
            value={n.role ?? ""}
            onSave={(v) => salvar({ role: v.trim() || null })}
          />
          <Text style={{ color: colors.muted, fontSize: 13 }}>
            Descrição (os jogadores veem se o NPC for revelado)
          </Text>
          <SaveField
            multiline
            value={n.description ?? ""}
            onSave={(v) => salvar({ description: v.trim() || null })}
          />
          <Wrap>
            <Chip
              label={
                n.revealed
                  ? "Revelado aos jogadores"
                  : "Escondido dos jogadores"
              }
              on={n.revealed}
              onPress={() => salvar({ revealed: !n.revealed })}
            />
          </Wrap>

          <Heading>Relação com os jogadores</Heading>
          <Muted>Corações de cada personagem com este NPC (0 a 5).</Muted>
          <RelacoesNpc
            fichas={fichas}
            rels={rels}
            npcId={n.id}
            editavel
            onSet={darCoracoes}
          />

          <Heading>Segredos do mestre</Heading>
          <SaveField
            multiline
            value={segredo}
            placeholder="Planos, mentiras, o que ele esconde…"
            onSave={async (v) => {
              const r = await saveSecret(n.id, v);
              if (!r.ok) return setErro(r.error);
              setSegredo(v);
            }}
          />
        </View>

        {/* ===== Direita: combate ===== */}
        <View style={{ gap: 10 }}>
          <Title>Combate</Title>
          <Heading>Treinamento</Heading>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {TREINAMENTOS.map((t) => {
              const on = n.training === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => salvar({ training: on ? null : t.key })}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    gap: 8,
                    opacity: on ? 1 : 0.4,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      color: colors.text,
                      fontSize: 8,
                      fontWeight: "700",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {t.label}
                  </Text>
                  <Image
                    source={IMG_TREINO[t.key]}
                    resizeMode="contain"
                    style={{ width: "100%", maxWidth: 64, aspectRatio: 1 / 3 }}
                  />
                  <View
                    style={{
                      width: 12,
                      height: 12,
                      transform: [{ rotate: "45deg" }],
                      borderWidth: 2,
                      borderColor: colors.text,
                      backgroundColor: on ? colors.text : "transparent",
                    }}
                  />
                </Pressable>
              );
            })}
          </View>

          {/* ===== Fadiga: o mestre escolhe quantas fadigas o NPC tem ===== */}
          <Heading>Fadiga</Heading>
          <View style={linhaTopo}>
            <Text style={{ color: colors.text }}>Quantas fadigas ele tem</Text>
            <Stepper
              semSinal
              value={n.fatigue_max}
              min={1}
              max={20}
              onChange={(v) =>
                salvar({ fatigue_max: v, fatigue: Math.min(n.fatigue, v) })
              }
            />
          </View>
          <Wrap>
            {IMPORTANCIA.map((i) => (
              <Chip
                key={i.label}
                label={`${i.label} (${i.fadiga}/${i.condicoes})`}
                on={
                  n.fatigue_max === i.fadiga && n.conditions_max === i.condicoes
                }
                onPress={() =>
                  salvar({
                    fatigue_max: i.fadiga,
                    conditions_max: i.condicoes,
                    fatigue: Math.min(n.fatigue, i.fadiga),
                    conditions: n.conditions.slice(0, i.condicoes),
                  })
                }
              />
            ))}
          </Wrap>
          <CaixasFadiga
            total={n.fatigue_max}
            value={n.fatigue}
            onChange={(v) => salvar({ fatigue: v })}
          />

          {/* ===== Condições: uma linha livre para cada uma ===== */}
          <Heading>Condições</Heading>
          <View style={linhaTopo}>
            <Text style={{ color: colors.text }}>
              Quantas condições ele aguenta
            </Text>
            <Stepper
              semSinal
              value={n.conditions_max}
              min={0}
              max={10}
              onChange={(v) =>
                salvar({
                  conditions_max: v,
                  conditions: n.conditions.slice(0, v),
                })
              }
            />
          </View>
          {n.conditions_max === 0 && <Muted>Sem condições.</Muted>}
          {Array.from({ length: n.conditions_max }, (_, i) => (
            <View
              key={i}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderWidth: 2,
                  borderColor: n.conditions[i] ? colors.danger : colors.muted,
                  backgroundColor: n.conditions[i]
                    ? colors.danger
                    : "transparent",
                }}
              />
              <View style={{ flex: 1 }}>
                <SaveField
                  value={n.conditions[i] ?? ""}
                  placeholder="Escreva a condição (ex.: Assustado)"
                  onSave={(v) => {
                    const arr = Array.from(
                      { length: n.conditions_max },
                      (_, k) => n.conditions[k] ?? "",
                    );
                    arr[i] = v.trim();
                    salvar({ conditions: arr.filter(Boolean) });
                  }}
                />
              </View>
            </View>
          ))}

          {/* ===== Status: caixinhas, positivos e negativos ===== */}
          <Heading>Status</Heading>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={rotuloStatus}>Positivos</Text>
              {STATUS_POS.map((s) => (
                <CaixinhaStatus
                  key={s.key}
                  label={s.label}
                  on={n.statuses.includes(s.key)}
                  onPress={() =>
                    salvar({ statuses: alternar(n.statuses, s.key) })
                  }
                />
              ))}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={rotuloStatus}>Negativos</Text>
              {STATUS_NEG.map((s) => (
                <CaixinhaStatus
                  key={s.key}
                  neg
                  label={s.label}
                  on={n.statuses.includes(s.key)}
                  onPress={() =>
                    salvar({ statuses: alternar(n.statuses, s.key) })
                  }
                />
              ))}
            </View>
          </View>

          <Heading>Equilíbrio</Heading>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Princípio</Text>
          <SaveField
            value={n.balance_principle ?? ""}
            placeholder="Ex.: Honra"
            onSave={(v) => salvar({ balance_principle: v.trim() || null })}
          />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: colors.text }}>
              Nível do princípio (0 a 3)
            </Text>
            <Stepper
              value={n.balance ?? 0}
              min={0}
              max={3}
              onChange={(v) => salvar({ balance: v })}
            />
          </View>
          <Muted>
            Quantas técnicas ele usa por abordagem: 1 + nível do princípio no
            começo dela.
          </Muted>

          <Heading>Técnicas</Heading>
          <SaveField
            multiline
            value={n.techniques_text ?? ""}
            placeholder="Ex.: Sopro de Fogo, Golpear…"
            onSave={(v) => salvar({ techniques_text: v.trim() || null })}
          />

          <Btn label="Apagar NPC" variant="danger" onPress={apagar} />
        </View>
      </Linha>
    </Screen>
  );
}
