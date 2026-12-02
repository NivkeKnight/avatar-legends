// Peças visuais da ficha: chips, caixinhas, contador e campo que salva ao sair.
import { Field } from "@/components/ui";
import { colors } from "@/theme";
import { useEffect, useState } from "react";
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
  useEffect(() => setV(value), [value]);
  return (
    <Field
      value={v}
      onChangeText={setV}
      onBlur={() => v !== value && onSave(v)}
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

export function TextoTraco({
  texto,
  dados,
  onChange,
  disabled,
}: {
  texto?: string | null;
  dados?: DadosTraco;
  onChange?: (d: DadosTraco) => void;
  disabled?: boolean;
}) {
  if (!texto) return null;
  const marcas = dados?.marcas ?? {};
  const respostas = dados?.respostas ?? {};
  const t = texto
    .replace(/\s*_{3,}\s*/g, "\n¶\n") // linha de resposta
    .replace(/([.!])\s+(?=[^.?!\n]*\?)/g, "$1\n") // quebra antes de pergunta
    .replace(/\s+(Escolha \d+ estilos)/g, "\n$1")
    .replace(/\s+((?:Ganhe|Gaste) 1-Time quando\.*)/g, "\n$1\n")
    .replace(/\s+(\p{Lu}\p{L}+): (?=\.\.\.)/gu, "\n$1: ")
    // título em maiúsculas colado no texto ("DESCONECTADA Seu equilíbrio...")
    .replace(
      /\n([A-ZÀ-Ý]{4,}(?: [A-ZÀ-Ý]{2,})*) (?=[A-ZÀ-Ý][a-zà-ú])/g,
      "\n$1\n",
    );
  const linhas = t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  const base = { color: colors.muted, fontSize: 15, lineHeight: 21 } as const;

  const ehTitulo = (l: string) =>
    /^[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 ,'’()/-]{3,60}$/.test(l);

  const renderLinha = (l: string, i: number) => {
    if (l === "¶")
      return (
        <TextInput
          key={i}
          defaultValue={respostas["r" + i] ?? ""}
          editable={!disabled}
          placeholderTextColor={colors.border}
          onEndEditing={(e) => {
            const v = e.nativeEvent.text;
            if (v !== (respostas["r" + i] ?? ""))
              onChange?.({ marcas, respostas: { ...respostas, ["r" + i]: v } });
          }}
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
    const q = l.match(/^(.*?\?(?:\s*\([^)]*\):?)?)\s*(.*)$/s);
    if (q)
      return (
        <Text key={i} style={base}>
          <Text style={{ color: colors.text, fontWeight: "700" }}>{q[1]} </Text>
          {q[2]}
        </Text>
      );
    // item de lista: bolinha dourada e texto recuado
    if (l.startsWith("•"))
      return (
        <View key={i} style={{ flexDirection: "row", gap: 8, paddingLeft: 4 }}>
          <Text style={{ ...base, color: colors.accent }}>•</Text>
          <Text style={{ ...base, flex: 1, color: colors.text }}>
            {l.replace(/^•\s*/, "")}
          </Text>
        </View>
      );
    return (
      <Text key={i} style={base}>
        {l}
      </Text>
    );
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
const EXTRAS: Record<
  string,
  {
    chave: string;
    titulo: string;
    max: number;
    opcoes: string[];
    faixa?: number;
    intro?: string;
    nota?: string;
    antes?: boolean;
  }
> = {
  martelo: {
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
  subversivo: {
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
  navalha: {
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
  escolhido: {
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
};

export function ExtrasTraco({
  slug,
  dados,
  onChange,
  disabled,
  posicao = "depois",
}: {
  posicao?: "antes" | "depois";
  slug?: string;
  dados?: Record<string, any>;
  onChange: (d: Record<string, any>) => void;
  disabled?: boolean;
}) {
  const ex = slug ? EXTRAS[slug] : undefined;
  if (!ex || !!ex.antes !== (posicao === "antes")) return null;
  const marcadas: string[] = Array.isArray(dados?.[ex.chave])
    ? dados![ex.chave]
    : [];
  function alternar(o: string) {
    const tem = marcadas.includes(o);
    if (!tem && marcadas.length >= ex!.max) {
      // com limite 1, trocar a escolha; nos outros, ignora até desmarcar uma
      if (ex!.max === 1) return onChange({ [ex!.chave]: [o] });
      return;
    }
    onChange({
      [ex!.chave]: tem ? marcadas.filter((x) => x !== o) : [...marcadas, o],
    });
  }
  return (
    <View style={{ gap: 6, marginTop: 8 }}>
      {!!ex.intro && (
        <Text
          style={{
            color: colors.muted,
            fontSize: 15,
            lineHeight: 21,
            fontStyle: "italic",
          }}
        >
          {ex.intro}
        </Text>
      )}
      <Text style={{ color: colors.accent, fontWeight: "700", fontSize: 15 }}>
        {ex.titulo} — {marcadas.length}/{ex.max}
      </Text>
      {ex.opcoes.map((o) => {
        const on = marcadas.includes(o);
        return (
          <Pressable
            key={o}
            disabled={disabled}
            onPress={() => alternar(o)}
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
            <Text
              style={{
                color: on ? colors.text : colors.muted,
                fontSize: 15,
                lineHeight: 21,
                flex: 1,
              }}
            >
              {o}
            </Text>
          </Pressable>
        );
      })}
      {!!ex.nota && (
        <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 20 }}>
          {ex.nota}
        </Text>
      )}
      {!!ex.faixa && (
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
            total={ex.faixa}
            value={Number(dados?.faixa ?? 0)}
            disabled={disabled}
            onChange={(n) => onChange({ faixa: n })}
          />
        </>
      )}
    </View>
  );
}
