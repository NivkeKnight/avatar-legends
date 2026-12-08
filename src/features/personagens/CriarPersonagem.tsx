// Criação do personagem em etapas: manual, identidade, capacidades, equilíbrio, movimentos.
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
import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { createCharacter, listPlaybookMoves, listPlaybooks } from "./api";
import { ANTECEDENTES, CAPS, TREINAMENTOS } from "./data";
import type { Cap, Playbook, PlaybookMove } from "./types";
import { Chip, Label, Stepper, Wrap } from "./widgets";

const PASSOS = [
  "Manual",
  "Identidade",
  "Capacidades",
  "Equilíbrio",
  "Movimentos",
];

export function CriarPersonagem({
  campaignId,
  onCancel,
  onCreated,
}: {
  campaignId: string;
  onCancel: () => void;
  onCreated: (id: string) => void;
}) {
  const [passo, setPasso] = useState(0);
  const [manuais, setManuais] = useState<Playbook[]>([]);
  const [movs, setMovs] = useState<PlaybookMove[]>([]);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [pb, setPb] = useState<Playbook | null>(null);
  const [nome, setNome] = useState("");
  const [antecedentes, setAntecedentes] = useState<string[]>([]);
  const [condutas, setCondutas] = useState<string[]>([]);
  const [cidade, setCidade] = useState("");
  const [treino, setTreino] = useState("");
  const [estilo, setEstilo] = useState("");
  const [traco, setTraco] = useState("");
  const [bonus, setBonus] = useState<Cap | null>(null);
  const [balance, setBalance] = useState(0);
  const [center, setCenter] = useState(0);
  const [escolhidos, setEscolhidos] = useState<string[]>([]);

  useEffect(() => {
    listPlaybooks().then((r) => (r.ok ? setManuais(r.data) : setErro(r.error)));
  }, []);

  async function escolherManual(p: Playbook) {
    setPb(p);
    setEscolhidos([]);
    setCondutas([]);
    setBonus(null);
    const r = await listPlaybookMoves(p.id);
    if (r.ok) setMovs(r.data);
    else setErro(r.error);
  }

  const stats = useMemo(() => {
    const base = pb?.base_stats ?? {
      criatividade: 0,
      foco: 0,
      harmonia: 0,
      paixao: 0,
    };
    return Object.fromEntries(
      CAPS.map((c) => [c.key, base[c.key] + (bonus === c.key ? 1 : 0)]),
    ) as Record<Cap, number>;
  }, [pb, bonus]);

  const qtdMov = pb?.initial_moves ?? 2;

  function avancar() {
    setErro("");
    if (passo === 0 && !pb) return setErro("Escolha um manual.");
    if (passo === 1 && (!nome.trim() || !treino))
      return setErro("Informe o nome e o treinamento.");
    if (passo === 2 && !bonus)
      return setErro("Escolha qual capacidade recebe +1.");
    setPasso(passo + 1);
  }

  async function criar() {
    if (!pb) return;
    if (escolhidos.length !== qtdMov)
      return setErro(`Escolha ${qtdMov} movimentos.`);
    setSalvando(true);
    const r = await createCharacter({
      campaign_id: campaignId,
      playbook_id: pb.id,
      name: nome,
      backgrounds: antecedentes,
      demeanor: condutas.join(", "),
      hometown: cidade,
      training: treino,
      fighting_style: estilo,
      creativity: stats.criatividade,
      focus: stats.foco,
      harmony: stats.harmonia,
      passion: stats.paixao,
      balance,
      center,
      trait_data: traco.trim() ? { valor: traco.trim() } : {},
      moveIds: escolhidos,
      techniqueId: pb.starting_technique_id,
    });
    setSalvando(false);
    if (!r.ok) return setErro(r.error);
    onCreated(r.data);
  }

  return (
    <Screen>
      <Btn label="‹ Cancelar" variant="ghost" onPress={onCancel} />
      <Title>Novo personagem</Title>
      <Muted>
        Passo {passo + 1} de {PASSOS.length}: {PASSOS[passo]}
      </Muted>

      {/* Manuais em bloquinhos lado a lado */}
      {passo === 0 && (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {manuais.map((p) => {
              const on = pb?.id === p.id;
              return (
                <Card key={p.id} onPress={() => escolherManual(p)}>
                  <View style={{ width: 150, minHeight: 90, gap: 4 }}>
                    <Text
                      style={{
                        color: on ? colors.accent : colors.text,
                        fontSize: 17,
                        fontWeight: "700",
                      }}
                    >
                      {on ? "✓ " : ""}
                      {p.name}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>
                      {p.principle_a} × {p.principle_b}
                    </Text>
                  </View>
                </Card>
              );
            })}
          </View>
          {!!pb && (
            <Card>
              <Heading>{pb.name}</Heading>
              {!!pb.trait_name && <Muted>Traço: {pb.trait_name}</Muted>}
              <Muted>
                Capacidades: Criatividade{" "}
                {pb.base_stats.criatividade >= 0 ? "+" : ""}
                {pb.base_stats.criatividade}, Foco{" "}
                {pb.base_stats.foco >= 0 ? "+" : ""}
                {pb.base_stats.foco}, Harmonia{" "}
                {pb.base_stats.harmonia >= 0 ? "+" : ""}
                {pb.base_stats.harmonia}, Paixão{" "}
                {pb.base_stats.paixao >= 0 ? "+" : ""}
                {pb.base_stats.paixao}
              </Muted>
            </Card>
          )}
        </>
      )}

      {passo === 1 && pb && (
        <>
          <Heading>{pb.name}</Heading>
          <Field
            placeholder="Nome do personagem"
            value={nome}
            onChangeText={setNome}
          />
          <Label>Antecedentes (escolha até 2)</Label>
          <Wrap>
            {ANTECEDENTES.map((a) => (
              <Chip
                key={a.key}
                label={a.label}
                on={antecedentes.includes(a.key)}
                onPress={() =>
                  setAntecedentes((x) =>
                    x.includes(a.key)
                      ? x.filter((i) => i !== a.key)
                      : x.length < 2
                        ? [...x, a.key]
                        : x,
                  )
                }
              />
            ))}
          </Wrap>
          <Label>Condutas (quantas quiser)</Label>
          <Wrap>
            {pb.demeanors.map((d) => (
              <Chip
                key={d}
                label={d}
                on={condutas.includes(d)}
                onPress={() =>
                  setCondutas((x) =>
                    x.includes(d) ? x.filter((i) => i !== d) : [...x, d],
                  )
                }
              />
            ))}
          </Wrap>
          <Label>Treinamento</Label>
          <Wrap>
            {TREINAMENTOS.map((t) => (
              <Chip
                key={t.key}
                label={t.label}
                on={treino === t.key}
                onPress={() => setTreino(t.key)}
              />
            ))}
          </Wrap>
          <Field
            placeholder="Cidade natal"
            value={cidade}
            onChangeText={setCidade}
          />
          <Field
            placeholder="Estilo de luta (ex.: Tai Chi)"
            value={estilo}
            onChangeText={setEstilo}
          />
          {!!pb.trait_name && (
            <>
              <Field
                placeholder="Ex.: o nome do seu Norte, protegido ou adversário"
                value={traco}
                onChangeText={setTraco}
              />
            </>
          )}
        </>
      )}

      {passo === 2 && pb && (
        <>
          <Muted>
            Os valores base vêm do seu manual. Escolha UMA capacidade para
            receber +1 (máximo +2).
          </Muted>
          {CAPS.map((c) => {
            const base = pb.base_stats[c.key];
            const bloqueado = base >= 2;
            return (
              <Card key={c.key}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View>
                    <Text style={{ color: colors.text, fontSize: 17 }}>
                      {c.label}
                    </Text>
                    <Muted>base {base > 0 ? `+${base}` : base}</Muted>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.accent,
                        fontSize: 22,
                        fontWeight: "700",
                      }}
                    >
                      {stats[c.key] > 0 ? `+${stats[c.key]}` : stats[c.key]}
                    </Text>
                    <Chip
                      label="+1"
                      on={bonus === c.key}
                      disabled={bloqueado}
                      onPress={() => setBonus(c.key)}
                    />
                  </View>
                </View>
              </Card>
            );
          })}
        </>
      )}

      {passo === 3 && pb && (
        <>
          <Muted>
            Seus princípios: {pb.principle_a} × {pb.principle_b}. O número vai
            de −3 ({pb.principle_b}) a +3 ({pb.principle_a}).
          </Muted>
          <Heading>Equilíbrio inicial</Heading>
          <Stepper value={balance} min={-3} max={3} onChange={setBalance} />
          <Heading>Centro</Heading>
          <Stepper value={center} min={-3} max={3} onChange={setCenter} />
          <Muted>
            Combine os valores com o mestre; depois dá para ajustar na ficha.
          </Muted>
        </>
      )}

      {passo === 4 && pb && (
        <>
          <Muted>
            Escolha {qtdMov} movimentos do seu manual ({escolhidos.length}/
            {qtdMov}).
          </Muted>
          {movs.map((m) => {
            const on = escolhidos.includes(m.id);
            return (
              <Card
                key={m.id}
                onPress={() =>
                  setEscolhidos((e) =>
                    on
                      ? e.filter((x) => x !== m.id)
                      : e.length < qtdMov
                        ? [...e, m.id]
                        : e,
                  )
                }
              >
                <Text
                  style={{
                    color: on ? colors.accent : colors.text,
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  {on ? "✓ " : ""}
                  {m.name}
                </Text>
                <Muted>{m.body}</Muted>
              </Card>
            );
          })}
          <Muted>
            A técnica inicial do manual entra automaticamente na ficha.
          </Muted>
        </>
      )}

      <ErrorText>{erro}</ErrorText>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {passo > 0 && (
          <View style={{ flex: 1 }}>
            <Btn
              label="Voltar"
              variant="ghost"
              onPress={() => setPasso(passo - 1)}
            />
          </View>
        )}
        <View style={{ flex: 1 }}>
          {passo < PASSOS.length - 1 ? (
            <Btn label="Continuar" onPress={avancar} />
          ) : (
            <Btn label="Criar personagem" onPress={criar} loading={salvando} />
          )}
        </View>
      </View>
    </Screen>
  );
}
