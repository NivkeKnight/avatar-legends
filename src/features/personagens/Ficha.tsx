// A ficha em duas páginas, no mesmo arranjo da ficha oficial em PDF. Cada alteração é salva na hora.
import { useAuthSession } from "@/features/auth";
import {
  Btn,
  Card,
  ErrorText,
  Field,
  Heading,
  Linha,
  Muted,
  Screen,
  Title,
} from "@/features/components/ui";
import { confirmar } from "@/lib/confirm";
import { colors, elementos } from "@/theme";
import { useCallback, useEffect, useState } from "react";
import { Image, Platform, Pressable, Text, View } from "react-native";
import {
  addCharacterMove,
  addCustomTechnique,
  addTechnique,
  deleteCharacter,
  getCharacter,
  listCharacterMoves,
  listCharacterTechniques,
  listPlaybookMoves,
  listTechniques,
  removeCharacterMove,
  removeTechnique,
  setTechniqueLevel,
  updateCharacter,
} from "./api";
import { Caderno } from "./Caderno";
import {
  ABORDAGENS,
  ANTECEDENTES,
  AVANCOS,
  CAPS,
  CATEGORIAS_TECNICA,
  PERGUNTAS_CRESCIMENTO,
  POSTURA,
  rotulo,
  STATUS_DESC,
  STATUS_NEG,
  STATUS_POS,
  TECNICAS_BASICAS,
  TREINAMENTOS,
  USO_NIVEL,
} from "./data";
import { Retrato } from "./Retrato";
import { IMG_TREINO } from "./treinamentos";
import type {
  Character,
  CharacterMove,
  CharacterTechnique,
  Playbook,
  PlaybookMove,
  Technique,
} from "./types";
import {
  Boxes,
  Caixonas,
  CartaoEscolha,
  Chip,
  ExtrasTraco,
  SaveField,
  Stepper,
  TextoRegra,
  TextoTraco,
  Wrap,
} from "./widgets";

type Ficha = Character & { playbook: Playbook; player_name: string };
type MovLista = PlaybookMove & { playbook: { name: string } | null };

// Caixinha quadrada marcável. Com `dica`, mostra uma explicação ao passar o mouse.
// A dica é desenhada fora do painel (no body da página), então nada a cobre nem a corta.
function Marca({
  on,
  label,
  sub,
  dica,
  onPress,
  disabled,
  tone,
}: {
  on: boolean;
  label: string;
  sub?: string;
  dica?: string;
  onPress?: () => void;
  disabled?: boolean;
  tone?: "neg";
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const cor = tone === "neg" ? colors.danger : colors.accent;

  function mostrar(e: any) {
    if (!dica) return;
    // no celular não existe "passar o mouse": não monta a dica
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(hover: none)").matches
    )
      return;
    const ev = e?.nativeEvent ?? e;
    setPos({
      x: (ev?.clientX ?? ev?.pageX ?? 0) + 8,
      y: (ev?.clientY ?? ev?.pageY ?? 0) + 16,
    });
  }

  let tooltip = null;
  if (dica && pos && Platform.OS === "web") {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createPortal } = require("react-dom");
    tooltip = createPortal(
      <div
        style={{
          position: "fixed",
          left: Math.min(pos.x, window.innerWidth - 280),
          top: pos.y,
          width: 260,
          zIndex: 99999,
          pointerEvents: "none",
          background: "#0f0b08",
          border: `1px solid ${colors.accent}`,
          color: colors.text,
          padding: 8,
          fontSize: 13,
          lineHeight: "18px",
        }}
      >
        {dica}
      </div>,
      document.body,
    );
  }

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onHoverIn={mostrar}
      onHoverOut={() => setPos(null)}
      style={{
        flexDirection: "row",
        gap: 8,
        alignItems: "flex-start",
        paddingVertical: 3,
      }}
    >
      <View
        style={{
          width: 16,
          height: 16,
          marginTop: 2,
          borderWidth: 2,
          borderColor: on ? cor : colors.muted,
          backgroundColor: on ? cor : "transparent",
        }}
      />
      <View style={{ flexShrink: 1 }}>
        <Text style={{ color: colors.text, fontWeight: "600", fontSize: 15 }}>
          {label}
        </Text>
        {!!sub && (
          <Text style={{ color: colors.muted, fontSize: 12 }}>{sub}</Text>
        )}
      </View>
      {tooltip}
    </Pressable>
  );
}

// Trilha do equilíbrio em losangos. O centro é um losango maior, com outro dentro.
function Trilha({
  balance,
  center,
  editaCentro,
  disabled,
  onPick,
}: {
  balance: number;
  center: number;
  editaCentro: boolean;
  disabled?: boolean;
  onPick: (n: number) => void;
}) {
  return (
    <View style={{ paddingVertical: 4 }}>
      <View style={{ height: 52, justifyContent: "center" }}>
        {/* linha que liga os losangos */}
        <View
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            top: 25,
            height: 2,
            backgroundColor: colors.border,
          }}
        />
        <View style={{ flexDirection: "row" }}>
          {[-3, -2, -1, 0, 1, 2, 3].map((n) => {
            const atual = balance === n;
            const centro = center === n;
            const lado = centro ? 24 : 18;
            return (
              <Pressable
                key={n}
                disabled={disabled}
                onPress={() => onPick(n)}
                style={{
                  flex: 1,
                  height: 52,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* anel dourado = equilíbrio atual (fica ao redor do losango) */}
                <View
                  style={{
                    width: lado + 12,
                    height: lado + 12,
                    transform: [{ rotate: "45deg" }],
                    borderWidth: 2,
                    borderColor: atual ? colors.accent : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* o centro é todo amarelo; os outros são vazios */}
                  <View
                    style={{
                      width: lado,
                      height: lado,
                      borderWidth: 2,
                      borderColor: centro ? elementos.ar : colors.muted,
                      backgroundColor: centro ? elementos.ar : "#1d1611",
                    }}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ flexDirection: "row" }}>
        {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
          <View key={n} style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                color: balance === n ? colors.accent : colors.muted,
                fontWeight: balance === n ? "700" : "400",
                fontSize: 14,
              }}
            >
              {n > 0 ? `+${n}` : n}
            </Text>
            <Text style={{ color: elementos.ar, fontSize: 10, height: 12 }}>
              {center === n ? "centro" : ""}
            </Text>
          </View>
        ))}
      </View>
      {!disabled && (
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
          {editaCentro
            ? "Toque num losango para mover o centro."
            : "Toque num losango para mover o equilíbrio."}
        </Text>
      )}
    </View>
  );
}

// Fadiga: losangos.
function Losangos({
  total,
  value,
  onChange,
  disabled,
}: {
  total: number;
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 12, paddingVertical: 6 }}>
      {Array.from({ length: total }, (_, i) => {
        const marcada = i < value;
        return (
          <Pressable
            key={i}
            disabled={disabled}
            onPress={() => onChange(marcada && i === value - 1 ? i : i + 1)}
            style={{
              width: 22,
              height: 22,
              transform: [{ rotate: "45deg" }],
              borderWidth: 2,
              borderColor: marcada ? colors.accent : colors.muted,
              backgroundColor: marcada ? colors.accent : "transparent",
            }}
          />
        );
      })}
    </View>
  );
}

const caixa = {
  borderWidth: 1,
  borderColor: colors.border,
  padding: 10,
  gap: 6,
  backgroundColor: colors.card,
} as const;

export function FichaPersonagem({
  id,
  onBack,
}: {
  id: string;
  onBack: () => void;
}) {
  const { session, profile } = useAuthSession();
  const [c, setC] = useState<Ficha | null>(null);
  const [movs, setMovs] = useState<CharacterMove[]>([]);
  const [movsManual, setMovsManual] = useState<PlaybookMove[]>([]);
  const [tecs, setTecs] = useState<CharacterTechnique[]>([]);
  const [aba, setAba] = useState<1 | 2 | 3 | 4>(1);
  const [editaCentro, setEditaCentro] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    const [a, b, t] = await Promise.all([
      getCharacter(id),
      listCharacterMoves(id),
      listCharacterTechniques(id),
    ]);
    if (a.ok) {
      setC(a.data);
      const m = await listPlaybookMoves(a.data.playbook_id);
      if (m.ok) setMovsManual(m.data);
    } else setErro(a.error);
    if (b.ok) setMovs(b.data);
    if (t.ok) setTecs(t.data);
  }, [id]);
  useEffect(() => {
    carregar();
  }, [carregar]);

  if (!c)
    return (
      <Screen>
        <Btn label="‹ Voltar" variant="ghost" onPress={onBack} />
        <Muted>Carregando…</Muted>
        <ErrorText>{erro}</ErrorText>
      </Screen>
    );

  const pode = session?.user.id === c.player_id || !!profile?.is_master;
  const pb = c.playbook;
  const condutas = (c.demeanor ?? "").split(", ").filter(Boolean);

  // Salva um campo e atualiza a tela na hora (volta ao valor antigo se o banco recusar).
  async function salvar(patch: Partial<Character>) {
    if (!c) return;
    const id = c.id;
    const antigo = Object.fromEntries(
      Object.keys(patch).map((k) => [k, (c as any)[k]]),
    ) as Partial<Character>;
    setC((atual) => (atual ? { ...atual, ...patch } : atual));
    setErro("");
    const r = await updateCharacter(id, patch);
    if (!r.ok) {
      setC((atual) => (atual ? { ...atual, ...antigo } : atual));
      setErro(r.error);
    }
  }
  // Teto de cada capacidade: +2, ou +3 se tiver um movimento que permita.
  const teto = (cap: string) =>
    Math.max(
      2,
      ...movs
        .filter((m) => m.move.raises_ability === cap)
        .map((m) => m.move.raises_max ?? 2),
    );

  const alternar = (lista: string[], k: string) =>
    lista.includes(k) ? lista.filter((x) => x !== k) : [...lista, k];

  async function apagar() {
    if (!(await confirmar(`Apagar a ficha de ${c!.name}?`, "Apagar"))) return;
    const r = await deleteCharacter(c!.id);
    if (!r.ok) return setErro(r.error);
    onBack();
  }

  // Marcar/desmarcar um movimento do manual (como as caixinhas da ficha).
  async function alternarMovimento(m: PlaybookMove) {
    const tem = movs.find((x) => x.move.id === m.id);
    if (tem) {
      // desmarcar: some da tela na hora
      setMovs((l) => l.filter((x) => x.id !== tem.id));
      const r = await removeCharacterMove(tem.id);
      if (!r.ok) {
        setErro(r.error);
        carregar();
      }
      return;
    }
    const r = await addCharacterMove(c!.id, m.id, "proprio");
    if (!r.ok) setErro(r.error);
    carregar();
  }

  const outrosMovs = movs.filter((m) => m.move.playbook_id !== pb.id);

  return (
    <Screen wide>
      <Btn label="‹ Voltar" variant="ghost" onPress={onBack} />
      {/* abas: texto pequeno, sem espaçamento e sem quebrar palavra (cabe no celular) */}
      <View style={{ flexDirection: "row", gap: 6 }}>
        {(
          [
            [1, "Manual"],
            [2, "Técnicas"],
            [3, "Combate"],
            ...(session?.user.id === c.player_id ? [[4, "Anotações"]] : []),
          ] as [1 | 2 | 3 | 4, string][]
        ).map(([n, nome]) => (
          <Pressable
            key={n}
            onPress={() => setAba(n)}
            style={{
              flex: 1,
              paddingVertical: 10,
              alignItems: "center",
              borderWidth: 1,
              borderColor: aba === n ? colors.accent : colors.border,
              backgroundColor: aba === n ? colors.accent : "transparent",
            }}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                color: aba === n ? colors.onAccent : colors.text,
                fontWeight: "700",
                fontSize: 13,
              }}
            >
              {nome}
            </Text>
          </Pressable>
        ))}
      </View>
      <ErrorText>{erro}</ErrorText>

      {aba === 1 && (
        <>
          {/* ===== Cabeçalho: manual, antecedentes, condutas | nome e treinamento | status ===== */}
          <Linha>
            <View style={{ gap: 10 }}>
              <Title>{pb.name}</Title>
              <Muted>
                jogador: {c.player_name}
                {pode ? "" : " (somente leitura)"}
              </Muted>
              <Heading>Antecedentes </Heading>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {ANTECEDENTES.map((a) => (
                  <View key={a.key} style={{ width: "50%" }}>
                    <Marca
                      on={c.backgrounds.includes(a.key)}
                      label={a.label}
                      disabled={!pode}
                      onPress={() =>
                        salvar({
                          backgrounds: c.backgrounds.includes(a.key)
                            ? c.backgrounds.filter((x) => x !== a.key)
                            : c.backgrounds.length < 2
                              ? [...c.backgrounds, a.key]
                              : c.backgrounds,
                        })
                      }
                    />
                  </View>
                ))}
              </View>
              <Heading>Condutas</Heading>
              <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                {pb.demeanors.map((d) => (
                  <View key={d} style={{ width: "50%" }}>
                    <Marca
                      on={condutas.includes(d)}
                      label={d}
                      disabled={!pode}
                      onPress={() =>
                        salvar({ demeanor: alternar(condutas, d).join(", ") })
                      }
                    />
                  </View>
                ))}
              </View>
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                Estilo de luta
              </Text>
              <SaveField
                value={c.fighting_style ?? ""}
                disabled={!pode}
                onSave={(v) => salvar({ fighting_style: v })}
              />
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                Cidade natal
              </Text>
              <SaveField
                value={c.hometown ?? ""}
                disabled={!pode}
                onSave={(v) => salvar({ hometown: v })}
              />
            </View>

            <View style={{ gap: 10 }}>
              <Retrato charId={c.id} pode={session?.user.id === c.player_id} />
              <Text style={{ color: colors.muted, fontSize: 13 }}>Nome</Text>
              <SaveField
                value={c.name}
                disabled={!pode}
                onSave={(v) => v.trim() && salvar({ name: v.trim() })}
              />
              <Heading>Seu treinamento</Heading>
              <View style={{ flexDirection: "row", gap: 6 }}>
                {TREINAMENTOS.map((t) => {
                  const on = c.training === t.key;
                  return (
                    <Pressable
                      key={t.key}
                      disabled={!pode}
                      onPress={() => salvar({ training: t.key })}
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
                        style={{
                          width: "100%",
                          maxWidth: 64,
                          aspectRatio: 1 / 3,
                        }}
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
            </View>

            <View style={{ gap: 10 }}>
              <Heading>Status</Heading>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 12,
                      textTransform: "uppercase",
                    }}
                  >
                    Positivos
                  </Text>
                  {STATUS_POS.map((s) => (
                    <Marca
                      key={s.key}
                      on={c.statuses.includes(s.key)}
                      label={s.label}
                      dica={STATUS_DESC[s.key]}
                      disabled={!pode}
                      onPress={() =>
                        salvar({ statuses: alternar(c.statuses, s.key) })
                      }
                    />
                  ))}
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 12,
                      textTransform: "uppercase",
                    }}
                  >
                    Negativos
                  </Text>
                  {STATUS_NEG.map((s) => (
                    <Marca
                      key={s.key}
                      tone="neg"
                      on={c.statuses.includes(s.key)}
                      label={s.label}
                      dica={STATUS_DESC[s.key]}
                      disabled={!pode}
                      onPress={() =>
                        salvar({ statuses: alternar(c.statuses, s.key) })
                      }
                    />
                  ))}
                </View>
              </View>
            </View>
          </Linha>

          {/* ===== Faixa: capacidades | equilíbrio | condições ===== */}
          <View style={{ ...caixa, padding: 14, borderColor: colors.accent }}>
            <Linha>
              <View style={{ gap: 8 }}>
                <Heading>Capacidades</Heading>
                {CAPS.map((k) => (
                  <View
                    key={k.key}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 17,
                        fontWeight: "700",
                        textTransform: "uppercase",
                        letterSpacing: 1,
                      }}
                    >
                      {k.label}
                    </Text>
                    <Stepper
                      value={c[k.col]}
                      min={-1}
                      max={teto(k.key)}
                      disabled={!pode}
                      onChange={(n) =>
                        salvar({ [k.col]: n } as Partial<Character>)
                      }
                    />
                  </View>
                ))}
                <Heading>Fadiga</Heading>
                <Losangos
                  total={5}
                  value={c.fatigue}
                  disabled={!pode}
                  onChange={(n) => salvar({ fatigue: n })}
                />
              </View>

              <View style={{ gap: 8 }}>
                <Heading>Equilíbrio</Heading>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ color: colors.text, fontWeight: "700" }}>
                    ◀ {pb.principle_b}
                  </Text>
                  <Text style={{ color: colors.text, fontWeight: "700" }}>
                    {pb.principle_a} ▶
                  </Text>
                </View>
                <Trilha
                  balance={c.balance}
                  center={c.center}
                  editaCentro={editaCentro}
                  disabled={!pode}
                  onPick={(n) =>
                    editaCentro ? salvar({ center: n }) : salvar({ balance: n })
                  }
                />
                <Wrap>
                  <Chip
                    label="Mover equilíbrio"
                    on={!editaCentro}
                    onPress={() => setEditaCentro(false)}
                  />
                  <Chip
                    label="Mover centro"
                    on={editaCentro}
                    onPress={() => setEditaCentro(true)}
                  />
                </Wrap>
                <Muted>
                  Losango amarelo = centro · anel dourado = equilíbrio atual.
                </Muted>
              </View>

              <View style={{ gap: 4 }}>
                <Heading>Condições</Heading>
                {pb.conditions.map((cd) => (
                  <Marca
                    key={cd.key}
                    tone="neg"
                    on={c.conditions.includes(cd.key)}
                    label={cd.name}
                    sub={cd.penalty}
                    dica={`Remova quando: ${cd.remove}`}
                    disabled={!pode}
                    onPress={() =>
                      salvar({ conditions: alternar(c.conditions, cd.key) })
                    }
                  />
                ))}
                <Muted>Como remover cada condição: veja na página 2.</Muted>
              </View>
            </Linha>
          </View>

          {/* ===== Embaixo: traço | movimentos ===== */}
          <Linha>
            <View style={{ gap: 8 }}>
              {!!pb.trait_name && (
                <>
                  <Title>{pb.trait_name}</Title>
                  <SaveField
                    value={c.trait_data.valor ?? ""}
                    placeholder="Nome"
                    disabled={!pode}
                    onSave={(v) =>
                      salvar({ trait_data: { ...c.trait_data, valor: v } })
                    }
                  />
                  <ExtrasTraco
                    posicao="antes"
                    slug={pb.slug}
                    dados={c.trait_data}
                    disabled={!pode}
                    onChange={(d) =>
                      salvar({ trait_data: { ...c.trait_data, ...d } })
                    }
                  />
                  <TextoTraco
                    texto={pb.trait_text}
                    dados={c.trait_data}
                    grupo={(chave) => (
                      <ExtrasTraco
                        slug={pb.slug}
                        chave={chave}
                        dados={c.trait_data}
                        disabled={!pode}
                        onChange={(d) =>
                          salvar({ trait_data: { ...c.trait_data, ...d } })
                        }
                      />
                    )}
                    onChange={(d) =>
                      salvar({ trait_data: { ...c.trait_data, ...d } })
                    }
                  />
                  <ExtrasTraco
                    slug={pb.slug}
                    dados={c.trait_data}
                    disabled={!pode}
                    onChange={(d) =>
                      salvar({ trait_data: { ...c.trait_data, ...d } })
                    }
                  />
                </>
              )}
            </View>

            <View style={{ gap: 8 }}>
              <Title>Movimentos</Title>
              <Muted>
                Escolha {pb.initial_moves} · toque na caixinha para marcar
              </Muted>
              {movsManual.map((m) => {
                const on = movs.some((x) => x.move.id === m.id);
                return (
                  <View key={m.id} style={{ gap: 4 }}>
                    <Marca
                      on={on}
                      label={m.name}
                      disabled={!pode}
                      onPress={() => alternarMovimento(m)}
                    />
                    <TextoRegra texto={m.body} />
                  </View>
                );
              })}
              {outrosMovs.map((m) => (
                <View key={m.id} style={{ gap: 4 }}>
                  <Marca
                    on
                    label={`${m.move.name} (de ${m.move.playbook?.name ?? "outro manual"})`}
                    disabled={!pode}
                    onPress={async () => {
                      setMovs((l) => l.filter((x) => x.id !== m.id));
                      const r = await removeCharacterMove(m.id);
                      if (!r.ok) {
                        setErro(r.error);
                        carregar();
                      }
                    }}
                  />
                  <TextoRegra texto={m.move.body} />
                </View>
              ))}
              {pode && (
                <AdicionarMovimento
                  charId={c.id}
                  playbookId={pb.id}
                  jaTem={movs.map((m) => m.move.id)}
                  onDone={carregar}
                  onError={setErro}
                />
              )}
            </View>
          </Linha>
        </>
      )}

      {aba === 2 && (
        <Linha largura={420}>
          {/* ===== Esquerda: seu personagem ===== */}
          <View style={{ gap: 10 }}>
            <Title>Seu personagem</Title>
            <Text style={{ color: colors.muted, fontSize: 13 }}>Aparência</Text>
            <SaveField
              value={c.appearance ?? ""}
              multiline
              disabled={!pode}
              onSave={(v) => salvar({ appearance: v })}
            />

            <Heading>História</Heading>
            {pb.history_questions.map((q, i) => (
              <View key={i} style={{ gap: 4 }}>
                <Text style={{ color: colors.text, fontSize: 14 }}>• {q}</Text>
                <SaveField
                  value={c.story_answers[String(i)] ?? ""}
                  multiline
                  disabled={!pode}
                  onSave={(v) =>
                    salvar({
                      story_answers: { ...c.story_answers, [String(i)]: v },
                    })
                  }
                />
              </View>
            ))}

            <Heading>Conexões</Heading>
            {pb.connection_templates.map((t, i) => (
              <View key={i} style={caixa}>
                <SaveField
                  value={c.connections[i] ?? ""}
                  placeholder="Nome"
                  disabled={!pode}
                  onSave={(v) => {
                    const n = [...c.connections];
                    n[i] = v;
                    salvar({ connections: n });
                  }}
                />
                <Muted>{t.replace(/_{3,}/g, "").trim()}</Muted>
              </View>
            ))}

            <Heading>Momento de Equilíbrio</Heading>
            <View style={caixa}>
              <Marca
                on={c.balance_moment_unlocked}
                label={c.balance_moment_unlocked ? "Desbloqueado" : "Bloqueado"}
                disabled={!pode}
                onPress={() =>
                  salvar({
                    balance_moment_unlocked: !c.balance_moment_unlocked,
                  })
                }
              />
              <TextoRegra texto={pb.balance_moment} />
            </View>

            <Heading>Removendo condições</Heading>
            {pb.conditions.map((cd) => (
              <Text
                key={cd.key}
                style={{ color: colors.muted, fontSize: 14, lineHeight: 20 }}
              >
                <Text style={{ color: colors.text, fontWeight: "700" }}>
                  {cd.name}
                </Text>
                : {cd.remove}
              </Text>
            ))}

            <Heading>Crescimento</Heading>
            <Caixonas
              total={12}
              value={c.growth_marks}
              disabled={!pode}
              onChange={(n) => salvar({ growth_marks: n })}
            />
            <Muted>
              4 caixas = 1 caixona = 1 avanço. Caixonas prontas:{" "}
              {Math.floor(c.growth_marks / 4)}
            </Muted>
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              Pergunta de crescimento
            </Text>
            <Muted>
              Ao final de cada sessão, cada jogador responderá às seguintes
              perguntas:
            </Muted>
            {[
              ...PERGUNTAS_CRESCIMENTO,
              ...(pb.growth_question ? [pb.growth_question] : []),
            ].map((q) => (
              <Text key={q} style={{ color: colors.text, fontSize: 14 }}>
                • {q}
              </Text>
            ))}
            {!!pb.growth_note && <Muted>{pb.growth_note}</Muted>}

            <Text
              style={{ color: colors.text, fontWeight: "700", marginTop: 6 }}
            >
              Avanço de crescimento
            </Text>
            <Muted>
              Cada avanço marcado gasta uma caixona (4 de crescimento).
            </Muted>
            {AVANCOS.map((a) => (
              <View
                key={a.key}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <Text style={{ color: colors.text, flex: 1, fontSize: 14 }}>
                  • {a.label}
                </Text>
                <Boxes
                  total={2}
                  value={c.advancements[a.key] ?? 0}
                  disabled={!pode}
                  onChange={(n) => {
                    const d = n - (c.advancements[a.key] ?? 0);
                    if (d > 0 && c.growth_marks < 4 * d) {
                      return setErro(
                        "Para marcar um avanço você precisa de uma caixona (4 de crescimento).",
                      );
                    }
                    salvar({
                      advancements: { ...c.advancements, [a.key]: n },
                      growth_marks: Math.min(12, c.growth_marks - 4 * d),
                    });
                  }}
                />
              </View>
            ))}
          </View>

          {/* ===== Direita: técnicas de combate ===== */}
          <View style={{ gap: 10 }}>
            <Title>Técnicas de combate</Title>
            {tecs.length === 0 && <Muted>Nenhuma técnica ainda.</Muted>}
            {tecs.map((t) => {
              const abs = t.technique?.approaches?.length
                ? t.technique.approaches
                : t.approaches;
              return (
                <View key={t.id} style={caixa}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 17,
                        fontWeight: "700",
                        flexShrink: 1,
                      }}
                    >
                      {t.technique?.name ?? t.custom_name}
                      {t.technique?.rare ? "  ★" : ""}
                    </Text>
                    <View style={{ flexDirection: "row", gap: 6 }}>
                      {["A", "P", "D"].map((l, i) => {
                        const on = t.level >= i + 1;
                        return (
                          <Pressable
                            key={l}
                            disabled={!pode}
                            onPress={async () => {
                              // marca na tela na hora; se o banco recusar, volta
                              const antigo = t.level;
                              setTecs((l) =>
                                l.map((x) =>
                                  x.id === t.id ? { ...x, level: i + 1 } : x,
                                ),
                              );
                              const r = await setTechniqueLevel(t.id, i + 1);
                              if (!r.ok) {
                                setErro(r.error);
                                setTecs((l) =>
                                  l.map((x) =>
                                    x.id === t.id ? { ...x, level: antigo } : x,
                                  ),
                                );
                              }
                            }}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 13,
                              borderWidth: 2,
                              alignItems: "center",
                              justifyContent: "center",
                              borderColor: on ? colors.accent : colors.muted,
                              backgroundColor: on
                                ? colors.accent
                                : "transparent",
                            }}
                          >
                            <Text
                              style={{
                                color: on ? colors.onAccent : colors.muted,
                                fontWeight: "700",
                                fontSize: 12,
                              }}
                            >
                              {l}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      columnGap: 14,
                    }}
                  >
                    {ABORDAGENS.map((a) => (
                      <Marca
                        key={a.key}
                        on={abs.includes(a.key)}
                        label={a.label}
                      />
                    ))}
                  </View>
                  {!!t.technique?.category && (
                    <Muted>
                      {rotulo(CATEGORIAS_TECNICA, t.technique.category)}
                      {t.technique.stamp ? ` · ${t.technique.stamp}` : ""}
                    </Muted>
                  )}
                  <TextoRegra texto={t.technique?.summary ?? t.description} />
                  {pode && (
                    <Text
                      style={{ color: colors.danger }}
                      onPress={async () => {
                        setTecs((l) => l.filter((x) => x.id !== t.id));
                        const r = await removeTechnique(t.id);
                        if (!r.ok) {
                          setErro(r.error);
                          carregar();
                        }
                      }}
                    >
                      Remover técnica
                    </Text>
                  )}
                </View>
              );
            })}
            {pode && (
              <BibliotecaTecnicas
                charId={c.id}
                treino={c.training}
                jaTem={tecs.map((t) => t.technique?.id ?? "")}
                onDone={carregar}
                onError={setErro}
              />
            )}
            {pode && (
              <NovaTecnica charId={c.id} onDone={carregar} onError={setErro} />
            )}
          </View>
        </Linha>
      )}
      {aba === 3 && (
        <PaginaCombate c={c} tecs={tecs} pode={pode} salvar={salvar} />
      )}
      {aba === 4 && session?.user.id === c.player_id && (
        <Caderno charId={c.id} />
      )}
      {pode && <Btn label="Apagar ficha" variant="danger" onPress={apagar} />}
    </Screen>
  );
}

// Escolher um movimento novo (do seu manual ou de outro), em cartões com busca.
function AdicionarMovimento({
  charId,
  playbookId,
  jaTem,
  onDone,
  onError,
}: {
  charId: string;
  playbookId: string;
  jaTem: string[];
  onDone: () => void;
  onError: (e: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState<MovLista[]>([]);
  const [busca, setBusca] = useState("");
  const [outros, setOutros] = useState(false);
  async function abrir() {
    const r = await listPlaybookMoves();
    if (!r.ok) return onError(r.error);
    setLista(r.data);
    setAberto(true);
  }
  if (!aberto)
    return <Btn label="+ Aprender movimento" variant="ghost" onPress={abrir} />;
  const q = busca.trim().toLowerCase();
  const visiveis = lista.filter(
    (m) =>
      !jaTem.includes(m.id) &&
      (m.playbook_id !== playbookId) === outros &&
      (!q ||
        m.name.toLowerCase().includes(q) ||
        (m.playbook?.name ?? "").toLowerCase().includes(q)),
  );
  return (
    <>
      <Wrap>
        <Chip
          label="Do meu manual"
          on={!outros}
          onPress={() => setOutros(false)}
        />
        <Chip
          label="De outros manuais"
          on={outros}
          onPress={() => setOutros(true)}
        />
      </Wrap>
      <Field
        placeholder="Buscar movimento ou manual…"
        value={busca}
        onChangeText={setBusca}
      />
      <Linha>
        {visiveis.map((m) => (
          <CartaoEscolha
            key={m.id}
            titulo={m.name}
            tags={[
              m.playbook?.name ?? "",
              m.raises_ability ? `+1 ${m.raises_ability}` : "",
            ]}
            texto={m.body}
            onAdd={async () => {
              const r = await addCharacterMove(
                charId,
                m.id,
                m.playbook_id === playbookId ? "proprio" : "outro",
              );
              if (!r.ok) return onError(r.error);
              setAberto(false);
              onDone();
            }}
          />
        ))}
      </Linha>
      {visiveis.length === 0 && <Muted>Nada encontrado.</Muted>}
      <Btn label="Fechar" variant="ghost" onPress={() => setAberto(false)} />
    </>
  );
}

// Escolher uma técnica avançada do livro, por categoria, em cartões com busca.
function BibliotecaTecnicas({
  charId,
  treino,
  jaTem,
  onDone,
  onError,
}: {
  charId: string;
  treino: string;
  jaTem: string[];
  onDone: () => void;
  onError: (e: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState<Technique[]>([]);
  const [busca, setBusca] = useState("");
  const [cat, setCat] = useState(
    CATEGORIAS_TECNICA.some((k) => k.key === treino) ? treino : "universal",
  );
  async function abrir() {
    const r = await listTechniques();
    if (!r.ok) return onError(r.error);
    setLista(r.data);
    setAberto(true);
  }
  if (!aberto)
    return (
      <Btn
        label="+ Aprender técnica avançada"
        variant="ghost"
        onPress={abrir}
      />
    );
  const q = busca.trim().toLowerCase();
  const visiveis = lista.filter(
    (t) =>
      (q ? t.name.toLowerCase().includes(q) : t.category === cat) &&
      !jaTem.includes(t.id),
  );
  return (
    <>
      <Wrap>
        {CATEGORIAS_TECNICA.map((k) => (
          <Chip
            key={k.key}
            label={k.label}
            on={!q && cat === k.key}
            onPress={() => {
              setBusca("");
              setCat(k.key);
            }}
          />
        ))}
      </Wrap>
      <Field
        placeholder="Buscar técnica em todas as categorias…"
        value={busca}
        onChangeText={setBusca}
      />
      <Linha>
        {visiveis.map((t) => (
          <CartaoEscolha
            key={t.id}
            titulo={t.name}
            destaque={t.rare ? "★" : undefined}
            tags={[
              ...t.approaches.map((a) => rotulo(ABORDAGENS, a)),
              t.stamp ?? "",
              rotulo(CATEGORIAS_TECNICA, t.category ?? ""),
            ]}
            texto={t.summary}
            onAdd={async () => {
              const r = await addTechnique(charId, t.id);
              if (!r.ok) return onError(r.error);
              setAberto(false);
              onDone();
            }}
          />
        ))}
      </Linha>
      {visiveis.length === 0 && <Muted>Nada encontrado.</Muted>}
      <Btn label="Fechar" variant="ghost" onPress={() => setAberto(false)} />
    </>
  );
}

// Técnica própria: nome, abordagens e descrição.
function NovaTecnica({
  charId,
  onDone,
  onError,
}: {
  charId: string;
  onDone: () => void;
  onError: (e: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [desc, setDesc] = useState("");
  const [abs, setAbs] = useState<string[]>([]);
  if (!aberto)
    return (
      <Btn
        label="+ Nova técnica"
        variant="ghost"
        onPress={() => setAberto(true)}
      />
    );
  return (
    <Card>
      <Field
        placeholder="Nome da técnica"
        value={nome}
        onChangeText={setNome}
      />
      <Wrap>
        {ABORDAGENS.map((a) => (
          <Chip
            key={a.key}
            label={a.label}
            on={abs.includes(a.key)}
            onPress={() =>
              setAbs((x) =>
                x.includes(a.key)
                  ? x.filter((i) => i !== a.key)
                  : [...x, a.key],
              )
            }
          />
        ))}
      </Wrap>
      <Field
        placeholder="Descrição"
        value={desc}
        onChangeText={setDesc}
        multiline
        style={{ minHeight: 70, textAlignVertical: "top" }}
      />
      <Btn
        label="Salvar técnica"
        onPress={async () => {
          const r = await addCustomTechnique(charId, {
            custom_name: nome,
            description: desc,
            approaches: abs,
          });
          if (!r.ok) return onError(r.error);
          setNome("");
          setDesc("");
          setAbs([]);
          setAberto(false);
          onDone();
        }}
      />
      <Btn label="Cancelar" variant="ghost" onPress={() => setAberto(false)} />
    </Card>
  );
}

// Página de combate: fadiga, status e, por abordagem, técnicas básicas e avançadas.
function PaginaCombate({
  c,
  tecs,
  pode,
  salvar,
}: {
  c: Ficha;
  tecs: CharacterTechnique[];
  pode: boolean;
  salvar: (p: Partial<Character>) => unknown;
}) {
  const val = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  const [editaCentro, setEditaCentro] = useState(false);
  const pb = c.playbook;
  // Rolagem de postura: 2d6 + capacidade. Só fica na tela (não salva).
  type Rolagem = {
    cap: string;
    ab: string;
    d1: number;
    d2: number;
    mod: number;
    total: number;
  };
  const [ultima, setUltima] = useState<Rolagem | null>(null);
  const [historico, setHistorico] = useState<Rolagem[]>([]);
  const rolar = (cap: string, mod: number, ab: string) => {
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const r = { cap, ab, d1, d2, mod, total: d1 + d2 + mod };
    setUltima(r);
    setHistorico((h) => [r, ...h].slice(0, 6));
  };
  const faixa = (t: number) =>
    t >= 10
      ? { txt: "10+  Sucesso total", cor: colors.accent }
      : t >= 7
        ? { txt: "7-9  Sucesso com custo", cor: colors.text }
        : { txt: "Falha", cor: colors.danger };
  const BotaoRolar = ({
    cap,
    mod,
    ab,
  }: {
    cap: string;
    mod: number;
    ab: string;
  }) => (
    <Pressable
      onPress={() => rolar(cap, mod, ab)}
      style={{
        borderWidth: 1,
        borderColor: colors.accent,
        paddingVertical: 8,
        paddingHorizontal: 12,
        alignItems: "center",
      }}
    >
      <Text
        style={{ color: colors.accent, fontWeight: "700", letterSpacing: 1 }}
      >
        ROLAR {cap.toUpperCase()} ({val(mod)})
      </Text>
    </Pressable>
  );
  const alternar = (lista: string[], k: string) =>
    lista.includes(k) ? lista.filter((x) => x !== k) : [...lista, k];
  const status = (lista: typeof STATUS_POS, tone?: "neg") =>
    lista.map((s) => (
      <Marca
        key={s.key}
        tone={tone}
        on={c.statuses.includes(s.key)}
        label={s.label}
        dica={STATUS_DESC[s.key]}
        disabled={!pode}
        onPress={() => salvar({ statuses: alternar(c.statuses, s.key) })}
      />
    ));

  return (
    <>
      {/* ===== Topo: fadiga, status e movimento de postura ===== */}
      <View style={{ ...caixa, padding: 14, borderColor: colors.accent }}>
        <Linha>
          <View style={{ gap: 8 }}>
            <Heading>Fadiga</Heading>
            <Losangos
              total={5}
              value={c.fatigue}
              disabled={!pode}
              onChange={(n) => salvar({ fatigue: n })}
            />
          </View>
          <View style={{ gap: 4 }}>
            <Heading>Status</Heading>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>{status(STATUS_POS)}</View>
              <View style={{ flex: 1 }}>{status(STATUS_NEG, "neg")}</View>
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <Heading>Movimento de postura</Heading>
            <Muted>Em cada troca, role com a capacidade da abordagem.</Muted>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}>
              <Text style={{ color: colors.accent, fontWeight: "700" }}>
                10+{" "}
              </Text>
              marque 1-fadiga para usar uma técnica aprendida, ou use uma
              praticada, ou use duas técnicas básicas ou dominadas diferentes.
            </Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}>
              <Text style={{ color: colors.accent, fontWeight: "700" }}>
                7-9{" "}
              </Text>
              use uma técnica básica ou dominada.
            </Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}>
              <Text style={{ color: colors.accent, fontWeight: "700" }}>
                Falha{" "}
              </Text>
              você hesita, mas pode descentralizar seu equilíbrio para usar uma
              técnica básica.
            </Text>
          </View>
        </Linha>
      </View>

      {/* ===== Equilíbrio (pode mudar no meio do combate) ===== */}
      <View style={{ ...caixa, padding: 14, gap: 8 }}>
        <Heading>Equilíbrio</Heading>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ color: colors.text, fontWeight: "700" }}>
            ◀ {pb.principle_b}
          </Text>
          <Text style={{ color: colors.text, fontWeight: "700" }}>
            {pb.principle_a} ▶
          </Text>
        </View>
        <Trilha
          balance={c.balance}
          center={c.center}
          editaCentro={editaCentro}
          disabled={!pode}
          onPick={(n) =>
            editaCentro ? salvar({ center: n }) : salvar({ balance: n })
          }
        />
        <Wrap>
          <Chip
            label="Mover equilíbrio"
            on={!editaCentro}
            onPress={() => setEditaCentro(false)}
          />
          <Chip
            label="Mover centro"
            on={editaCentro}
            onPress={() => setEditaCentro(true)}
          />
        </Wrap>
        <Muted>
          Losango amarelo = centro · anel dourado = equilíbrio atual.
        </Muted>
      </View>

      {/* ===== Resultado da rolagem ===== */}
      {ultima && (
        <View style={{ ...caixa, padding: 14, alignItems: "center", gap: 6 }}>
          <Text
            style={{
              color: faixa(ultima.total).cor,
              fontSize: 44,
              fontWeight: "700",
            }}
          >
            {ultima.total}
          </Text>
          <Text
            style={{
              color: faixa(ultima.total).cor,
              fontSize: 18,
              fontWeight: "700",
            }}
          >
            {faixa(ultima.total).txt}
          </Text>
          <Muted>
            {ultima.cap}: dados {ultima.d1} + {ultima.d2} (
            {ultima.d1 + ultima.d2}) {ultima.mod >= 0 ? "+" : "-"}{" "}
            {Math.abs(ultima.mod)}
          </Muted>
          {(() => {
            const ab = ultima.ab;
            const t = ultima.total;
            const doAb = tecs.filter((x) => {
              const abs = x.technique?.approaches?.length
                ? x.technique.approaches
                : x.approaches;
              return abs?.includes(ab);
            });
            const nome = (x: CharacterTechnique) =>
              x.technique?.name ?? x.custom_name ?? "";
            const basicas = TECNICAS_BASICAS[ab].map((b) => b.nome);
            const dominadas = doAb.filter((x) => x.level === 3).map(nome);
            const praticadas = doAb.filter((x) => x.level === 2).map(nome);
            const aprendidas = doAb.filter((x) => x.level === 1).map(nome);
            const lista = (a: string[]) =>
              a.length ? a.join(", ") : "nenhuma";
            const linha = (titulo: string, nomes: string) => (
              <View style={{ width: "100%", gap: 2, marginTop: 6 }}>
                <Text
                  style={{
                    color: colors.text,
                    fontWeight: "700",
                    fontSize: 15,
                  }}
                >
                  {titulo}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 14 }}>
                  {nomes}
                </Text>
              </View>
            );
            const titulo = (txt: string, cor: string) => (
              <Text
                style={{
                  color: cor,
                  fontWeight: "700",
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                {txt}
              </Text>
            );
            return (
              <View style={{ width: "100%", gap: 2, marginTop: 8 }}>
                {t >= 10 ? (
                  <>
                    {titulo(
                      "Escolha UMA opção (1 ou 2 técnicas)",
                      colors.accent,
                    )}
                    {linha(
                      "• 2 técnicas básicas ou dominadas, diferentes",
                      lista([...basicas, ...dominadas]),
                    )}
                    {linha("• 1 técnica praticada", lista(praticadas))}
                    {linha(
                      "• 1 técnica aprendida (marque 1-fadiga)",
                      lista(aprendidas),
                    )}
                  </>
                ) : t >= 7 ? (
                  <>
                    {titulo("Você pode usar 1 técnica", colors.text)}
                    {linha(
                      "• Básica ou dominada",
                      lista([...basicas, ...dominadas]),
                    )}
                  </>
                ) : (
                  <>
                    {titulo("Você hesita", colors.danger)}
                    {linha(
                      "• Se quiser: descentralize seu equilíbrio e use 1 técnica básica",
                      lista(basicas),
                    )}
                    {linha(
                      "• Se não quiser: você não usa técnica nesta troca",
                      "",
                    )}
                  </>
                )}
              </View>
            );
          })()}
        </View>
      )}

      {/* ===== Uma coluna por abordagem ===== */}
      <Linha>
        {ABORDAGENS.map((a) => {
          const minhas = tecs.filter((t) => {
            const abs = t.technique?.approaches?.length
              ? t.technique.approaches
              : t.approaches;
            return abs?.includes(a.key);
          });
          return (
            <View key={a.key} style={{ gap: 10 }}>
              <Title>{a.label}</Title>
              <View style={{ gap: 6 }}>
                {a.key === "defender_manobrar" && (
                  <BotaoRolar cap="Foco" mod={c.focus} ab={a.key} />
                )}
                {a.key === "avancar_atacar" && (
                  <BotaoRolar cap="Paixão" mod={c.passion} ab={a.key} />
                )}
                {a.key === "evadir_observar" && (
                  <>
                    <BotaoRolar
                      cap="Criatividade"
                      mod={c.creativity}
                      ab={a.key}
                    />
                    <BotaoRolar cap="Harmonia" mod={c.harmony} ab={a.key} />
                  </>
                )}
                {!!POSTURA[a.key].extra && (
                  <Muted>{POSTURA[a.key].extra}</Muted>
                )}
              </View>

              <Heading>Técnicas básicas</Heading>
              {TECNICAS_BASICAS[a.key].map((b) => (
                <View key={b.nome} style={{ ...caixa, gap: 4 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 17,
                      fontWeight: "700",
                    }}
                  >
                    {b.nome}
                  </Text>
                  <TextoRegra texto={b.regra} />
                </View>
              ))}

              <Heading>Técnicas avançadas</Heading>
              {minhas.length === 0 && <Muted>Nenhuma nesta abordagem.</Muted>}
              {minhas.map((t) => (
                <View key={t.id} style={{ ...caixa, gap: 4 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 17,
                      fontWeight: "700",
                    }}
                  >
                    {t.technique?.name ?? t.custom_name}
                    {t.technique?.rare ? "  ★" : ""}
                  </Text>
                  <Text style={{ color: colors.accent, fontSize: 12 }}>
                    {USO_NIVEL[t.level] || "Sem nível marcado"}
                  </Text>
                  <TextoRegra texto={t.technique?.summary ?? t.description} />
                </View>
              ))}
            </View>
          );
        })}
      </Linha>
    </>
  );
}
