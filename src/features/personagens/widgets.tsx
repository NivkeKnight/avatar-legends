// Peças visuais da ficha: chips, caixinhas, contador e campo que salva ao sair.
import { Field } from "@/components/ui";
import { colors } from "@/theme";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

export function Chip({
  label,
  on,
  onPress,
  disabled,
  tone,
}: {
  label: string;
  on: boolean;
  onPress?: () => void;
  disabled?: boolean;
  tone?: "neg";
}) {
  const cor = tone === "neg" ? colors.danger : colors.accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        alignSelf: "flex-start",
        borderWidth: 1,
        borderColor: on ? cor : colors.border,
        borderRadius: 16,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: on ? cor : "transparent",
        opacity: disabled && !on ? 0.5 : 1,
      }}
    >
      <Text style={{ color: on ? colors.onAccent : colors.text, fontSize: 14 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {children}
    </View>
  );
}

// Caixinhas marcáveis (fadiga, crescimento, avanços). Tocar na última marcada desmarca.
export function Boxes({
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
    <View style={{ flexDirection: "row", gap: 8 }}>
      {Array.from({ length: total }, (_, i) => {
        const marcada = i < value;
        return (
          <Pressable
            key={i}
            disabled={disabled}
            onPress={() => onChange(marcada && i === value - 1 ? i : i + 1)}
            style={{
              width: 28,
              height: 28,
              borderRadius: 4,
              borderWidth: 1,
              borderColor: marcada ? colors.accent : colors.border,
              backgroundColor: marcada ? colors.accent : "transparent",
            }}
          />
        );
      })}
    </View>
  );
}

export function Stepper({
  value,
  min,
  max,
  onChange,
  disabled,
  semSinal,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  disabled?: boolean;
  semSinal?: boolean;
}) {
  const b = (t: string, d: number, off: boolean) => (
    <Pressable
      disabled={disabled || off}
      onPress={() => onChange(value + d)}
      style={{
        width: 34,
        height: 34,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled || off ? 0.4 : 1,
      }}
    >
      <Text style={{ color: colors.text, fontSize: 20 }}>{t}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {b("−", -1, value <= min)}
      <Text
        style={{
          color: colors.text,
          fontSize: 20,
          fontWeight: "700",
          minWidth: 34,
          textAlign: "center",
        }}
      >
        {semSinal ? value : value > 0 ? `+${value}` : value}
      </Text>
      {b("+", 1, value >= max)}
    </View>
  );
}

// Campo de texto que só salva quando você sai dele (evita gravar a cada letra).
export function SaveField({
  value,
  onSave,
  placeholder,
  multiline,
  disabled,
}: {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  disabled?: boolean;
}) {
  const [v, setV] = useState(value);
  const atual = useRef(value);
  const salvo = useRef(value);
  const envia = useRef(onSave);
  envia.current = onSave;

  const gravar = useCallback(() => {
    if (atual.current !== salvo.current) {
      salvo.current = atual.current;
      envia.current(atual.current);
    }
  }, []);

  useEffect(() => {
    if (value !== salvo.current) {
      setV(value);
      atual.current = value;
      salvo.current = value;
    }
  }, [value]);
  useEffect(() => {
    const t = setTimeout(gravar, 600);
    return () => clearTimeout(t);
  }, [v, gravar]);
  useEffect(() => gravar, [gravar]);

  return (
    <Field
      value={v}
      onChangeText={(x) => {
        atual.current = x;
        setV(x);
      }}
      onBlur={gravar}
      placeholder={placeholder}
      multiline={multiline}
      editable={!disabled}
      style={
        multiline ? { minHeight: 80, textAlignVertical: "top" } : undefined
      }
    />
  );
}

export const Label = ({ children }: { children: string }) => (
  <Text style={{ color: colors.muted, fontSize: 13, marginTop: 4 }}>
    {children}
  </Text>
);

// Quebra o texto das regras em linhas: "Em um sucesso…", "Em um 7-9…", "Em uma falha…" e • listas.
const RESULTADOS =
  /(?=\s(?:Em um sucesso|Em um 7-9|Em uma falha|Em um 10\+|Em um 10 ou mais|Em um acerto)\b)/;
export function TextoRegra({
  texto,
  linhas,
}: {
  texto?: string | null;
  linhas?: number;
}) {
  if (!texto) return null;
  const partes = texto
    .split(/\s•\s/)
    .flatMap((p, i) =>
      i === 0
        ? p.split(RESULTADOS).map((x) => ({ t: x.trim(), b: false }))
        : [{ t: p.trim(), b: true }],
    )
    .filter((p) => p.t);
  const lista = linhas ? partes.slice(0, 1) : partes;
  return (
    <View style={{ gap: 4 }}>
      {lista.map((p, i) => {
        const m = p.t.match(
          /^(Em um sucesso|Em um 7-9|Em uma falha|Em um 10\+|Em um 10 ou mais|Em um acerto[^,]*)/,
        );
        return (
          <Text
            key={i}
            numberOfLines={linhas && i === 0 ? linhas : undefined}
            style={{ color: colors.muted, fontSize: 15, lineHeight: 21 }}
          >
            {p.b ? "•  " : ""}
            {m ? (
              <Text style={{ color: colors.accent, fontWeight: "700" }}>
                {m[1]}
              </Text>
            ) : null}
            {m ? p.t.slice(m[1].length) : p.t}
          </Text>
        );
      })}
    </View>
  );
}

// Cartão de escolha (movimento ou técnica): nome, etiquetas, texto resumido e botão.
// Cartão de escolha (movimento ou técnica): nome, etiquetas, texto completo e botão.
export function CartaoEscolha({
  titulo,
  tags,
  texto,
  onAdd,
  rotuloBotao = "+ Aprender",
  destaque,
}: {
  titulo: string;
  tags: string[];
  texto?: string | null;
  onAdd: () => void;
  rotuloBotao?: string;
  destaque?: string;
}) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: "#1d1611",
        padding: 12,
        gap: 8,
      }}
    >
      <Text style={{ color: colors.accent, fontSize: 17, fontWeight: "700" }}>
        {titulo}
        {destaque ? `  ${destaque}` : ""}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {tags.filter(Boolean).map((t) => (
          <Text
            key={t}
            style={{
              color: colors.text,
              fontSize: 12,
              borderWidth: 1,
              borderColor: colors.border,
              paddingHorizontal: 7,
              paddingVertical: 2,
            }}
          >
            {t}
          </Text>
        ))}
      </View>
      <TextoRegra texto={texto} />
      <View style={{ alignItems: "flex-end" }}>
        <Pressable
          onPress={onAdd}
          style={{
            backgroundColor: colors.accent,
            paddingVertical: 6,
            paddingHorizontal: 14,
          }}
        >
          <Text style={{ color: colors.onAccent, fontWeight: "700" }}>
            {rotuloBotao}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// Caixonas de crescimento: grupos de 4 caixas; cada grupo cheio vale 1 avanço (moldura dourada).
export function Caixonas({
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
  const grupos = Math.ceil(total / 4);
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {Array.from({ length: grupos }, (_, g) => {
        const cheio = value >= (g + 1) * 4;
        return (
          <View
            key={g}
            style={{
              flexDirection: "row",
              gap: 6,
              padding: 6,
              borderWidth: cheio ? 2 : 1,
              borderColor: cheio ? colors.accent : colors.border,
            }}
          >
            {Array.from({ length: 4 }, (_, j) => {
              const i = g * 4 + j;
              if (i >= total) return null;
              const marcada = i < value;
              return (
                <Pressable
                  key={i}
                  disabled={disabled}
                  onPress={() =>
                    onChange(marcada && i === value - 1 ? i : i + 1)
                  }
                  style={{
                    width: 26,
                    height: 26,
                    borderWidth: 1,
                    borderColor: marcada ? colors.accent : colors.border,
                    backgroundColor: marcada ? colors.accent : "transparent",
                  }}
                />
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

// Texto do traço do playbook, com estilos marcáveis e linhas de resposta salvas.
type DadosTraco = {
  marcas?: Record<string, boolean>;
  respostas?: Record<string, string>;
};
// Linha de escrever do manual: salva sozinha pouco depois de parar de digitar.
function LinhaEscrita({
  valor,
  onSave,
  disabled,
}: {
  valor: string;
  onSave: (v: string) => void;
  disabled?: boolean;
}) {
  const [v, setV] = useState(valor);
  const atual = useRef(valor); // último texto digitado
  const salvo = useRef(valor); // último texto já enviado
  const envia = useRef(onSave);
  envia.current = onSave;

  const gravar = useCallback(() => {
    if (atual.current !== salvo.current) {
      salvo.current = atual.current;
      envia.current(atual.current);
    }
  }, []);

  useEffect(() => {
    // mudou de fora (ex.: recarregou)
    if (valor !== salvo.current) {
      setV(valor);
      atual.current = valor;
      salvo.current = valor;
    }
  }, [valor]);
  useEffect(() => {
    const t = setTimeout(gravar, 600);
    return () => clearTimeout(t);
  }, [v, gravar]);
  useEffect(() => gravar, [gravar]); // ao sair da tela, grava o que faltou

  return (
    <TextInput
      value={v}
      onChangeText={(x) => {
        atual.current = x;
        setV(x);
      }}
      onBlur={gravar}
      editable={!disabled}
      placeholder="escreva aqui"
      placeholderTextColor={colors.border}
      style={{
        color: colors.text,
        fontSize: 15,
        paddingVertical: 4,
        marginBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    />
  );
}
// Interpreta referências do glossário do manual.
export function TextoTraco({
  texto,
  dados,
  onChange,
  disabled,
  grupo,
}: {
  grupo?: (chave: string) => React.ReactNode;
  texto?: string | null;
  dados?: DadosTraco;
  onChange?: (d: DadosTraco) => void;
  disabled?: boolean;
}) {
  if (!texto) return null;
  const marcas = dados?.marcas ?? {};
  const respostas = dados?.respostas ?? {};
  const t = texto
    .replace(/(\{\{g:\w+\}\})/g, "\n$1\n") // isola marcadores de grupo
    .replace(/\s*_{3,}\s*/g, "\n¶\n") // linha de resposta
    .replace(/([.!])\s+(?=[^.?!\n]*\?)/g, "$1\n") // quebra antes de pergunta
    // título em maiúsculas colado no texto ("DESCONECTADA Seu equilíbrio...")
    .replace(
      /\n([A-ZÀ-Ý]{4,}(?: [A-ZÀ-Ý]{2,})*) (?=[A-ZÀ-Ý][a-zà-ú])/g,
      "\n$1\n",
    )
    // itens de lista colados numa linha só
    .replace(/\s+•\s+/g, "\n• ")
    // resultados da rolagem em linhas separadas
    .replace(
      /([.!?:;])\s+(Em um sucesso|Em um 7-9|Em um 10\+|Em uma falha)/g,
      "$1\n$2",
    )
    // cada regra nova ("Quando você...") começa uma linha
    .replace(
      /([.!])\s+(Quando você|Ao começo de|Ao final de|Ao fim de|Uma vez por)/g,
      "$1\n$2",
    );
  const linhas = t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  const base = { color: colors.muted, fontSize: 15, lineHeight: 21 } as const;

  const ehTitulo = (l: string) =>
    /^[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 ,'’()/-]{3,60}$/.test(l);

  const RES = /^(Em um sucesso|Em um 7-9|Em um 10\+|Em uma falha)/;
  // texto com o começo ("Em um sucesso") em dourado
  const comDestaque = (txt: string, estilo: any) => {
    const m = txt.match(RES);
    return (
      <Text style={estilo}>
        {m ? (
          <Text style={{ color: colors.accent, fontWeight: "700" }}>
            {m[1]}
          </Text>
        ) : null}
        {m ? txt.slice(m[1].length) : txt}
      </Text>
    );
  };

  const renderLinha = (l: string, i: number) => {
    // marcador de caixinhas de escolha: {{g:chave}}
    const mg = l.match(/^\{\{g:(\w+)\}\}$/);
    if (mg) {
      return (
        <View key={i}>
          {grupo ? (
            grupo(mg[1])
          ) : (
            <Text style={{ color: colors.muted }}>
              Grupo não configurado: {mg[1]}
            </Text>
          )}
        </View>
      );
    }
    if (l === "¶")
      return (
        <LinhaEscrita
          key={i}
          valor={respostas["r" + i] ?? ""}
          disabled={disabled}
          onSave={(v) =>
            onChange?.({ marcas, respostas: { ...respostas, ["r" + i]: v } })
          }
        />
      );
    if (/^Escolha \d+ estilos/.test(l))
      return (
        <Text
          key={i}
          style={{
            ...base,
            color: colors.accent,
            fontWeight: "700",
            marginTop: 12,
          }}
        >
          {l}
        </Text>
      );
    if (/^(Ganhe|Gaste) 1-Time/.test(l))
      return (
        <Text
          key={i}
          style={{ ...base, color: colors.text, fontStyle: "italic" }}
        >
          {l}
        </Text>
      );
    const est = l.match(/^(\p{Lu}\p{L}+): (.*)$/su);
    if (est) {
      const nome = est[1];
      const on = !!marcas[nome];
      return (
        <Pressable
          key={i}
          disabled={disabled}
          onPress={() =>
            onChange?.({ respostas, marcas: { ...marcas, [nome]: !on } })
          }
          style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}
        >
          <View
            style={{
              width: 14,
              height: 14,
              marginTop: 4,
              borderWidth: 1,
              borderColor: colors.accent,
              backgroundColor: on ? colors.accent : "transparent",
            }}
          />
          <Text style={{ ...base, flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              {nome}:{" "}
            </Text>
            {est[2]}
          </Text>
        </Pressable>
      );
    }
    // item de lista: bolinha dourada e texto recuado
    if (l.startsWith("•"))
      return (
        <View key={i} style={{ flexDirection: "row", gap: 8, paddingLeft: 4 }}>
          <Text style={{ ...base, color: colors.accent }}>•</Text>
          <View style={{ flex: 1 }}>
            {comDestaque(l.replace(/^•\s*/, ""), {
              ...base,
              color: colors.text,
            })}
          </View>
        </View>
      );
    const q = l.match(/^(.*?\?(?:\s*\([^)]*\):?)?)\s*(.*)$/s);
    if (q)
      return (
        <Text key={i} style={base}>
          <Text style={{ color: colors.text, fontWeight: "700" }}>{q[1]} </Text>
          {q[2]}
        </Text>
      );
    return <View key={i}>{comDestaque(l, base)}</View>;
  };

  // Agrupa em blocos: o texto de abertura (ambientação) e uma caixa por título.
  const blocos: { titulo?: string; itens: { l: string; i: number }[] }[] = [
    { itens: [] },
  ];
  linhas.forEach((l, i) => {
    if (ehTitulo(l) && l !== "¶") blocos.push({ titulo: l, itens: [] });
    else blocos[blocos.length - 1].itens.push({ l, i });
  });

  return (
    <View style={{ gap: 10 }}>
      {blocos.map((bl, k) =>
        bl.titulo ? (
          <View
            key={k}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderLeftWidth: 3,
              borderLeftColor: colors.accent,
              backgroundColor: "#1d1611",
              padding: 12,
              gap: 8,
            }}
          >
            <Text
              style={{
                color: colors.accent,
                fontWeight: "700",
                fontSize: 15,
                letterSpacing: 1,
              }}
            >
              {bl.titulo}
            </Text>
            {bl.itens.map(({ l, i }) => renderLinha(l, i))}
          </View>
        ) : bl.itens.length ? (
          <View key={k} style={{ gap: 6 }}>
            {bl.itens.map(({ l, i }) => renderLinha(l, i))}
          </View>
        ) : null,
      )}
    </View>
  );
}

// Listas de escolha do traço que o livro tem em caixinhas: Meus Erros (Navalha) e
// Meu Destino + Faixa de Destino (Escolhido). Salva dentro de trait_data.
type Grupo = {
  chave: string;
  titulo: string;
  max: number;
  opcoes: string[];
  faixa?: number;
  intro?: string;
  nota?: string;
  antes?: boolean; // aparece antes do texto do traço
  inline?: boolean; // só aparece onde o texto tem {{g:chave}}
  riscar?: boolean; // dá para riscar o que já foi cumprido
};

const EXTRAS: Record<string, Grupo[]> = {
  navalha: [
    {
      chave: "erros",
      titulo: "Meus Erros (escolha quatro)",
      max: 4,
      opcoes: [
        "Eu tentei subjugar ou dominar um grupo ou um lugar",
        "Eu traí uma pessoa ou grupo que confiou em mim num momento vital",
        "Eu destruí alguém que estava tentando me salvar dos meus mestres ou de mim mesma",
        "Eu entreguei um inocente nas mãos cruéis dos meus mestres",
        "Eu feri alguém gravemente em um acidente ou momento de fraqueza",
        "Eu treinei alguém mais nova que eu usando os mesmos métodos horríveis",
      ],
    },
  ],
  escolhido: [
    {
      chave: "destino",
      titulo: "Meu Destino (escolha um)",
      max: 1,
      faixa: 4,
      opcoes: [
        "Meu semblante foi marcado por um grande Espírito; eu assumirei o seu papel",
        "Minha mente armazena conhecimento e habilidades perdidas; eu vou reviver uma antiga e digna tradição",
        "Meu corpo exibe um mapa das estrelas; eu construirei um caminho para um lugar fantástico",
        "Meu coração está em sintonia com a dor da natureza; eu ajudarei a curar uma grande ferida no mundo",
      ],
    },
  ],
  martelo: [
    {
      chave: "meta",
      titulo: "Meta com seu adversário (escolha uma)",
      max: 1,
      opcoes: [
        "Capturar",
        "Descredibilizar",
        "Expor",
        "Conter",
        "Exilar",
        "Tirar do poder",
      ],
    },
  ],
  subversivo: [
    {
      chave: "habitos",
      titulo: "Maus Hábitos (escolha 4)",
      max: 4,
      antes: true,
      intro:
        "Você adquiriu alguns maus hábitos ao longo dos anos. A maior parte das pessoas já decidiu que quer que você os abandone. Mas talvez você possa fazer seus amigos desfrutarem deles junto com você... Escolha 4 Maus Hábitos os quais você ainda aprecia e repete.",
      nota: "Quaisquer habilidades ou talentos relacionados aos seus maus hábitos são considerados parte dos seus antecedentes.",
      opcoes: [
        "Roubar e bater carteiras ocasionalmente",
        "Vandalismo ou sabotagem",
        "Invasão de propriedade",
        "Acrobacias perigosas",
        "Insultos “encantadores” de pessoas perigosas",
        "Golpes e enganações",
        "Manipular as massas",
        "Apostar",
      ],
    },
  ],
  audaz: [
    {
      chave: "motivacoes",
      titulo: "Motivações (marque quatro)",
      max: 4,
      riscar: true,
      opcoes: [
        "Liderar seus companheiros numa batalha com sucesso",
        "Entregar sua afeição a alguém que a merece",
        "Começar uma briga de verdade com um mestre perigoso",
        "Fazer jus à orientação de um amigo ou mentor",
        "Lidar com uma ameaça sozinho",
        "Abertamente se impor a uma figura de autoridade",
        "Salvar a vida de um amigo",
        "Conseguir uma nova roupa chique",
        "Ganhar o respeito de um adulto que você admira",
        "Criticar abertamente um amigo por ações indignas",
        "Formar um relacionamento forte com um novo mestre",
        "Parar a luta com palavras calmas",
        "Sacrificar seu orgulho ou amor por um bem maior",
        "Defender um lugar desabitado de ameaças atrozes",
        "Encarar alguém que não te respeita",
        "Fazer com que um amigo assuma um princípio que ele tenha negligenciado",
        "Perdoar ou mostrar misericórdia para uma pessoa perigosa",
        "Enfrentar alguém que está abusando de seu poder",
        "Se tornar amigo de — ou domar — uma besta perigosa ou criatura rara",
        "Realizar uma manobra ridícula e ousada",
      ],
    },
  ],
  idealista: [
    {
      chave: "ideais",
      titulo: "Seu código (escolha 3 ideais)",
      max: 3,
      inline: true,
      opcoes: [
        "Sempre falar a verdade",
        "Nunca dar o primeiro golpe",
        "Sempre confrontar valentões",
        "Nunca negar um pedido de ajuda",
        "Sempre manter suas promessas",
        "Nunca deixar um amigo para trás",
      ],
    },
  ],
  prodigio: [
    {
      chave: "areas",
      titulo: "Áreas de maestria (escolha duas)",
      max: 2,
      inline: true,
      opcoes: ["Defender", "Forçar", "Manobrar", "Moldar", "Quebrar", "Sentir"],
    },
  ],
  icone: [
    {
      chave: "responsabilidades",
      titulo: "Responsabilidades (escolha 3)",
      max: 3,
      inline: true,
      opcoes: [
        "Proteger a humanidade de desastres naturais e espíritos sombrios",
        "Destruir criaturas perigosas",
        "Derrubar tiranos",
        "Servir e defender governantes legítimos",
        "Realizar rituais",
        "Dar auxílio e acalento às vítimas de infortúnios",
        "Buscar histórias e artefatos perdidos",
        "Proteger a natureza de ameaças e da destruição",
        "Salvaguardar registros e relíquias",
      ],
    },
    {
      chave: "proibicoes",
      titulo: "Proibições (escolha 3)",
      max: 3,
      inline: true,
      riscar: true,
      opcoes: [
        "Nunca recusar um pedido sincero de ajuda",
        "Nunca expressar grandes emoções",
        "Nunca fugir de uma luta",
        "Nunca começar uma luta",
        "Nunca negar conhecimento ou a verdade a alguém",
        "Nunca usar seu papel para ganhos mesquinhos ou lucro",
        "Nunca intervir numa comunidade sem ser convidado",
        "Nunca deixar de perdoar",
        "Nunca roubar ou trapacear",
      ],
    },
  ],
  pilar: [
    {
      chave: "qualidades",
      titulo: "Qualidades mais famosas da equipe (até 3)",
      max: 3,
      inline: true,
      opcoes: [
        "Nossas armas",
        "Nosso estilo de luta",
        "Nosso grito de guerra",
        "Nossos costumes",
        "Nossas lendas",
        "Nosso propósito",
      ],
    },
    {
      chave: "valores",
      titulo: "O que a equipe valoriza (escolha 2)",
      max: 2,
      inline: true,
      opcoes: [
        "Excelência",
        "Justiça",
        "Dever",
        "Misericórdia",
        "Tradição",
        "Proteção",
      ],
    },
    {
      chave: "ausencia",
      titulo: "Onde seu time está durante sua ausência",
      max: 1,
      inline: true,
      opcoes: [
        "Protegendo o lar da equipe enquanto você está longe",
        "Protegendo uma figura poderosa",
        "Temporariamente separada ou exilada",
        "Treinando e se preparando para algo importante",
        "Viajando e fazendo trabalhos dignos dentro de seu escopo",
        "Escoltando viajantes importantes",
        "Parados em um local de grande importância",
        "Realizando deveres tradicionais ou cerimoniais",
      ],
    },
  ],
  herdeiro: [
    {
      chave: "dominios",
      titulo:
        "Domínios da linhagem (escolha 2: o da fonte do poder e o da expansão)",
      max: 2,
      inline: true,
      opcoes: [
        "Alta sociedade",
        "Comando militar",
        "Arte e entretenimento",
        "Latifúndios",
        "Crime organizado",
        "Autoridade espiritual",
        "Política",
        "Comércio e indústria",
        "Elite acadêmica",
        "Milícia justiceira",
        "Mídia e notícias",
        "Fornecimento de itens/serviços essenciais",
      ],
    },
    {
      chave: "recursos",
      titulo: "Recursos da família (escolha 2)",
      max: 2,
      inline: true,
      opcoes: [
        "Conhecimento proibido ou obscuro",
        "Apresentações e contatos",
        "Criados ou capangas",
        "Alta tecnologia",
        "Fortuna imensurável",
        "Tomos ou artefatos espirituais",
      ],
    },
  ],
};

// Uma caixa de escolhas (marca até `max`; com max 1, tocar em outra troca a escolha).
function GrupoEscolha({
  g,
  dados,
  onChange,
  disabled,
}: {
  g: Grupo;
  dados?: Record<string, any>;
  onChange: (d: Record<string, any>) => void;
  disabled?: boolean;
}) {
  const marcadas: string[] = Array.isArray(dados?.[g.chave])
    ? dados![g.chave]
    : [];
  const riscadas: string[] = Array.isArray(dados?.[g.chave + "_x"])
    ? dados![g.chave + "_x"]
    : [];
  function alternar(o: string) {
    const tem = marcadas.includes(o);
    if (!tem && marcadas.length >= g.max) {
      if (g.max === 1) return onChange({ [g.chave]: [o] });
      return;
    }
    onChange({
      [g.chave]: tem ? marcadas.filter((x) => x !== o) : [...marcadas, o],
      [g.chave + "_x"]: tem ? riscadas.filter((x) => x !== o) : riscadas,
    });
  }
  function riscar(o: string) {
    onChange({
      [g.chave + "_x"]: riscadas.includes(o)
        ? riscadas.filter((x) => x !== o)
        : [...riscadas, o],
    });
  }
  return (
    <View style={{ gap: 6, marginTop: 8 }}>
      {!!g.intro && (
        <Text
          style={{
            color: colors.muted,
            fontSize: 15,
            lineHeight: 21,
            fontStyle: "italic",
          }}
        >
          {g.intro}
        </Text>
      )}
      <Text style={{ color: colors.accent, fontWeight: "700", fontSize: 15 }}>
        {g.titulo} — {marcadas.length}/{g.max}
      </Text>
      {g.opcoes.map((o) => {
        const on = marcadas.includes(o);
        const x = riscadas.includes(o);
        return (
          <View
            key={o}
            style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}
          >
            <Pressable
              disabled={disabled}
              onPress={() => alternar(o)}
              style={{
                flexDirection: "row",
                gap: 8,
                alignItems: "flex-start",
                flex: 1,
              }}
            >
              <View
                style={{
                  width: 14,
                  height: 14,
                  marginTop: 4,
                  borderWidth: 1,
                  borderColor: colors.accent,
                  backgroundColor: on ? colors.accent : "transparent",
                }}
              />
              <Text
                style={{
                  color: on ? colors.text : colors.muted,
                  fontSize: 15,
                  lineHeight: 21,
                  flex: 1,
                  textDecorationLine: x ? "line-through" : "none",
                }}
              >
                {o}
              </Text>
            </Pressable>
            {g.riscar && on && !disabled && (
              <Text
                onPress={() => riscar(o)}
                style={{ color: colors.accent, fontSize: 13, paddingTop: 3 }}
              >
                {x ? "desfazer" : "riscar"}
              </Text>
            )}
          </View>
        );
      })}
      {!!g.nota && (
        <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 20 }}>
          {g.nota}
        </Text>
      )}
      {!!g.faixa && (
        <>
          <Text
            style={{
              color: colors.accent,
              fontWeight: "700",
              fontSize: 15,
              marginTop: 6,
            }}
          >
            Faixa de Destino
          </Text>
          <Boxes
            total={g.faixa}
            value={Number(dados?.faixa ?? 0)}
            disabled={disabled}
            onChange={(n) => onChange({ faixa: n })}
          />
        </>
      )}
    </View>
  );
}

// Caixas de escolha do traço de cada manual. Salva dentro de trait_data.
// - sem `chave`: mostra os grupos "antes" ou "depois" do texto (conforme `posicao`);
// - com `chave`: mostra só aquele grupo (usado pelos marcadores {{g:chave}} do texto).
export function ExtrasTraco({
  slug,
  dados,
  onChange,
  disabled,
  posicao = "depois",
  chave,
}: {
  slug?: string;
  dados?: Record<string, any>;
  onChange: (d: Record<string, any>) => void;
  disabled?: boolean;
  posicao?: "antes" | "depois";
  chave?: string;
}) {
  const grupos = slug ? EXTRAS[slug] : undefined;
  if (!grupos) return null;
  const lista = chave
    ? grupos.filter((g) => g.chave === chave)
    : grupos.filter((g) => !g.inline && !!g.antes === (posicao === "antes"));
  return (
    <>
      {lista.map((g) => (
        <GrupoEscolha
          key={g.chave}
          g={g}
          dados={dados}
          onChange={onChange}
          disabled={disabled}
        />
      ))}
    </>
  );
}
