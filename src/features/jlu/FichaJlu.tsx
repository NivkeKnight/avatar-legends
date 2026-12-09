// Ficha do Justice League Unlimited RPG, com visual próprio (escuro, quadrinhos, azul/amarelo/vermelho).
// Os totais são somados sozinhos; cada linha tem um campo "mod" para ajustar à mão.
// Salva sozinha (0,6 s depois de parar de mexer).
import { useAuthSession } from "@/features/auth";
import { confirmar } from "@/lib/confirm";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import {
  deleteJlu,
  getJlu,
  listArchetypes,
  listEquipment,
  listKnowledges,
  listLimitations,
  listOrigins,
  listPowers,
  listTrainings,
  listTraits,
  saveJlu,
  type JluArchetype,
  type JluEquipment,
  type JluKnowledge,
  type JluLimitation,
  type JluOrigin,
  type JluPower,
  type JluTraining,
  type JluTrait,
} from "./api";
import {
  ATRIBUTOS,
  calcular,
  CONDICOES,
  DADOS,
  GRAU_MAX,
  HABS_POR_TIER,
  TIER_ORDEM,
  TIERS,
  type AttrKey,
  type JluData,
} from "./data";

// ---------- identidade visual ----------
const J = {
  bg: "#090d16",
  painel: "#111827",
  painel2: "#0c1220",
  borda: "#27344f",
  texto: "#e9eef8",
  mudo: "#8b98b5",
  acento: "#ffd426",
  azul: "#2b7fff",
  vermelho: "#e5484d",
  verde: "#3fae5a",
};
// Fonte condensada de quadrinhos (Oswald se estiver carregada; senão Impact/Arial Narrow)
const FONTE = "Oswald, 'Bebas Neue', Impact, 'Arial Narrow', sans-serif";
const COR_COND = ["#e0b72f", "#e8832a", "#e5484d"]; // Cansado, Ferido, K.O.

const Listras = () => (
  <View style={{ flexDirection: "row", gap: 3 }}>
    {[J.vermelho, "#ffffff", J.azul].map((c) => (
      <View
        key={c}
        style={{
          width: 12,
          height: 8,
          backgroundColor: c,
          transform: [{ skewX: "-30deg" }],
        }}
      />
    ))}
  </View>
);

function Campo(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={J.mudo}
      {...props}
      style={[
        {
          color: J.texto,
          fontSize: 15,
          backgroundColor: J.painel2,
          borderWidth: 1,
          borderColor: J.borda,
          paddingHorizontal: 10,
          paddingVertical: 8,
        },
        props.style,
      ]}
    />
  );
}

const Rot = ({ children }: { children: string }) => (
  <Text
    style={{
      color: J.mudo,
      fontSize: 11,
      letterSpacing: 1,
      textTransform: "uppercase",
      fontFamily: FONTE,
    }}
  >
    {children}
  </Text>
);

function Painel({
  titulo,
  children,
  cor = J.azul,
}: {
  titulo: string;
  children: React.ReactNode;
  cor?: string;
}) {
  return (
    <View
      style={{
        backgroundColor: J.painel,
        borderWidth: 1,
        borderColor: J.borda,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 8,
          backgroundColor: J.painel2,
          borderBottomWidth: 1,
          borderBottomColor: J.borda,
        }}
      >
        <View
          style={{
            width: 7,
            height: 20,
            backgroundColor: cor,
            transform: [{ skewX: "-20deg" }],
          }}
        />
        <Text
          style={{
            flex: 1,
            color: J.texto,
            fontFamily: FONTE,
            fontWeight: "700",
            fontStyle: "italic",
            fontSize: 16,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          {titulo}
        </Text>
        <Listras />
      </View>
      <View style={{ padding: 12, gap: 10 }}>{children}</View>
    </View>
  );
}

// Campo numérico (aceita negativo)
function Num({
  value,
  onChange,
  disabled,
  w = 54,
  fs = 15,
}: {
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
  w?: number;
  fs?: number;
}) {
  const [t, setT] = useState(String(value));
  useEffect(() => {
    if (Number(t) !== value) setT(String(value));
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Campo
      value={t}
      editable={!disabled}
      keyboardType="numbers-and-punctuation"
      onChangeText={(x) => {
        if (!/^-?\d{0,4}$/.test(x)) return;
        setT(x);
        if (x !== "" && x !== "-") onChange(Number(x));
      }}
      onBlur={() => {
        if (t === "" || t === "-") {
          setT("0");
          onChange(0);
        }
      }}
      style={{
        width: w,
        textAlign: "center",
        paddingHorizontal: 2,
        paddingVertical: 5,
        fontFamily: FONTE,
        fontSize: fs,
      }}
    />
  );
}

function Mini({
  rotulo,
  value,
  onChange,
  disabled,
}: {
  rotulo: string;
  value: number;
  onChange: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <View style={{ alignItems: "center", gap: 2 }}>
      <Text style={{ color: J.mudo, fontSize: 10, textTransform: "uppercase" }}>
        {rotulo}
      </Text>
      <Num value={value} onChange={onChange} disabled={disabled} w={52} />
    </View>
  );
}

// Quadrado de número grande
function Tile({
  rotulo,
  total,
  legenda,
  cor = J.texto,
  children,
}: {
  rotulo: string;
  total: number | string;
  legenda?: string;
  cor?: string;
  children?: React.ReactNode;
}) {
  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        alignItems: "center",
        gap: 2,
        backgroundColor: J.painel2,
        borderWidth: 1,
        borderColor: J.borda,
        borderTopWidth: 3,
        borderTopColor: J.azul,
        paddingVertical: 10,
        paddingHorizontal: 4,
      }}
    >
      <Text
        numberOfLines={1}
        style={{
          color: J.mudo,
          fontSize: 12,
          letterSpacing: 1.2,
          textTransform: "uppercase",
          fontFamily: FONTE,
        }}
      >
        {rotulo}
      </Text>
      {total !== "" && (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            color: cor,
            fontSize: 38,
            fontWeight: "700",
            fontFamily: FONTE,
            lineHeight: 44,
          }}
        >
          {total}
        </Text>
      )}
      {!!legenda && (
        <Text numberOfLines={1} style={{ color: J.mudo, fontSize: 10 }}>
          {legenda}
        </Text>
      )}
      {children}
    </View>
  );
}

function Seletor({
  itens,
  valor,
  onPick,
  disabled,
}: {
  itens: string[];
  valor: string;
  onPick: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <View style={{ flexDirection: "row", gap: 6 }}>
      {itens.map((k) => (
        <Pressable
          key={k}
          disabled={disabled}
          onPress={() => onPick(k)}
          style={{
            flex: 1,
            alignItems: "center",
            paddingVertical: 9,
            borderWidth: 1,
            borderColor: valor === k ? J.acento : J.borda,
            backgroundColor: valor === k ? J.acento : J.painel2,
          }}
        >
          <Text
            style={{
              color: valor === k ? "#111" : J.texto,
              fontWeight: "700",
              fontSize: 16,
              fontFamily: FONTE,
            }}
          >
            {k}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function ListaTexto({
  itens,
  onChange,
  disabled,
  ph,
}: {
  itens: string[];
  onChange: (l: string[]) => void;
  disabled?: boolean;
  ph?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      {itens.map((t, i) => (
        <View
          key={i}
          style={{ flexDirection: "row", gap: 8, alignItems: "center" }}
        >
          <Campo
            value={t}
            editable={!disabled}
            placeholder={ph}
            onChangeText={(x) =>
              onChange(itens.map((y, j) => (j === i ? x : y)))
            }
            style={{ flex: 1 }}
          />
          {!disabled && itens.length > 1 && (
            <Text
              onPress={() => onChange(itens.filter((_, j) => j !== i))}
              style={{ color: J.vermelho, fontSize: 20 }}
            >
              ×
            </Text>
          )}
        </View>
      ))}
      {!disabled && (
        <Text
          onPress={() => onChange([...itens, ""])}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + LINHA
        </Text>
      )}
    </View>
  );
}

// Remove acentos e põe em minúsculas (para a busca)
const norm = (x: string) =>
  x
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function Biblioteca({
  lista,
  onEscolher,
}: {
  lista: JluPower[];
  onEscolher: (p: JluPower) => void;
}) {
  const [q, setQ] = useState("");
  const f = lista.filter((p) => norm(p.name).includes(norm(q)));
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        padding: 8,
        gap: 6,
        backgroundColor: J.painel2,
      }}
    >
      <Campo value={q} onChangeText={setQ} placeholder="Buscar poder…" />
      <ScrollView
        style={{ maxHeight: 340 }}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {lista.length === 0 && (
          <Text style={{ color: J.mudo }}>
            A biblioteca está vazia. Rode a semente de poderes no Supabase.
          </Text>
        )}
        {f.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => onEscolher(p)}
            style={{
              paddingVertical: 9,
              borderBottomWidth: 1,
              borderBottomColor: J.borda,
            }}
          >
            <Text style={{ color: J.texto, fontSize: 15, fontWeight: "600" }}>
              {p.name}
            </Text>
            <Text style={{ color: J.mudo, fontSize: 12 }}>
              {p.category} · {p.pax_per_grade} PAX por Grau
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function PoderCard({
  lib,
  grau,
  maxGrau,
  pax,
  texto,
  pode,
  onGrau,
  onPax,
  onTexto,
  onRemover,
}: {
  lib: JluPower;
  grau: number;
  maxGrau: number;
  pax: number;
  texto: string;
  pode: boolean;
  onGrau: (g: number) => void;
  onPax: (n: number) => void;
  onTexto: (t: string) => void;
  onRemover: () => void;
}) {
  const porGrau = [
    lib.grade1,
    lib.grade2,
    lib.grade3 ?? [],
    lib.grade4 ?? [],
    lib.grade5 ?? [],
  ];
  const habs = porGrau.flatMap((hs, i) =>
    i + 1 <= grau ? hs.map((a) => ({ g: i + 1, ...a })) : [],
  );
  const temGraus = porGrau.some((hs) => hs.length > 0);
  // botões: até o limite do Tier (e sempre mostra o Grau já escolhido, mesmo se o Tier baixou)
  const graus = [1, 2, 3, 4, 5].filter((g) => g <= Math.max(maxGrau, grau));
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        borderLeftWidth: 4,
        borderLeftColor: J.acento,
        backgroundColor: J.painel2,
        padding: 10,
        gap: 6,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text
          style={{
            color: J.acento,
            fontSize: 18,
            fontWeight: "700",
            fontStyle: "italic",
            textTransform: "uppercase",
            fontFamily: FONTE,
            flex: 1,
          }}
        >
          {lib.name}
        </Text>
        <Mini
          rotulo={pax === lib.pax_per_grade * grau ? "PAX" : "PAX (manual)"}
          value={pax}
          disabled={!pode}
          onChange={onPax}
        />
        {pode && (
          <Text onPress={onRemover} style={{ color: J.vermelho, fontSize: 20 }}>
            ×
          </Text>
        )}
      </View>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
        <Text
          style={{ color: J.mudo, fontSize: 12, textTransform: "uppercase" }}
        >
          Grau
        </Text>
        {graus.map((g) => (
          <Pressable
            key={g}
            disabled={!pode}
            onPress={() => onGrau(g)}
            style={{
              width: 36,
              height: 30,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: grau === g ? J.acento : J.borda,
              backgroundColor: grau === g ? J.acento : "transparent",
            }}
          >
            <Text
              style={{
                color: grau === g ? "#111" : J.texto,
                fontWeight: "700",
              }}
            >
              {g}
            </Text>
          </Pressable>
        ))}
        <Text style={{ color: J.mudo, fontSize: 12 }}>{lib.category}</Text>
      </View>
      {!temGraus && (
        <Text style={{ color: J.mudo, fontSize: 14, lineHeight: 20 }}>
          {lib.intro}
        </Text>
      )}
      {temGraus && !!lib.intro && (
        <Text
          style={{
            color: J.mudo,
            fontSize: 13,
            lineHeight: 19,
            fontStyle: "italic",
          }}
        >
          {lib.intro}
        </Text>
      )}
      {habs.map((h, i) => (
        <View key={i} style={{ gap: 2 }}>
          <Text style={{ color: J.texto, fontWeight: "700", fontSize: 14 }}>
            G{h.g} · {h.nome}{" "}
            <Text style={{ color: J.azul, fontWeight: "400", fontSize: 12 }}>
              ({h.ativacao.replace(/^Ativação:\s*/, "")})
            </Text>
          </Text>
          <Text style={{ color: J.mudo, fontSize: 14, lineHeight: 20 }}>
            {h.texto}
          </Text>
        </View>
      ))}
      <Campo
        value={texto}
        editable={pode}
        placeholder="Anotação sua sobre este poder (opcional)"
        onChangeText={onTexto}
      />
    </View>
  );
}

// Lista de arquétipos com busca
function EscolherArquetipo({
  lista,
  onEscolher,
}: {
  lista: JluArchetype[];
  onEscolher: (a: JluArchetype) => void;
}) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        padding: 8,
        gap: 2,
        backgroundColor: J.painel2,
      }}
    >
      {lista.length === 0 && (
        <Text style={{ color: J.mudo }}>
          A lista está vazia. Rode a semente de arquétipos no Supabase.
        </Text>
      )}
      {lista.map((a) => (
        <Pressable
          key={a.id}
          onPress={() => onEscolher(a)}
          style={{
            paddingVertical: 9,
            borderBottomWidth: 1,
            borderBottomColor: J.borda,
          }}
        >
          <Text style={{ color: J.texto, fontSize: 15, fontWeight: "600" }}>
            {a.name}
          </Text>
          <Text style={{ color: J.mudo, fontSize: 12 }} numberOfLines={2}>
            {a.intro}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// Arquétipo escolhido: descrição, limitação e habilidades marcáveis (o Tier decide quantas)
function ArquetipoCard({
  arq,
  marcadas,
  max,
  pode,
  onToggle,
  onTrocar,
  onRemover,
}: {
  arq: JluArchetype;
  marcadas: string[];
  max: number;
  pode: boolean;
  onToggle: (nome: string) => void;
  onTrocar: () => void;
  onRemover: () => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text
          style={{
            color: J.acento,
            fontSize: 22,
            fontWeight: "700",
            fontStyle: "italic",
            textTransform: "uppercase",
            fontFamily: FONTE,
            flex: 1,
          }}
        >
          {arq.name}
        </Text>
        {pode && (
          <Text onPress={onTrocar} style={{ color: J.azul, fontSize: 13 }}>
            Trocar
          </Text>
        )}
        {pode && (
          <Text onPress={onRemover} style={{ color: J.vermelho, fontSize: 13 }}>
            Remover
          </Text>
        )}
      </View>
      <Text
        style={{
          color: J.mudo,
          fontSize: 13,
          lineHeight: 19,
          fontStyle: "italic",
        }}
      >
        {arq.intro}
      </Text>
      {!!arq.examples && (
        <Text style={{ color: J.mudo, fontSize: 12 }}>
          Exemplos: {arq.examples}
        </Text>
      )}
      {!!arq.limit_title && (
        <View
          style={{
            borderLeftWidth: 3,
            borderLeftColor: J.vermelho,
            paddingLeft: 10,
            gap: 2,
          }}
        >
          <Text
            style={{
              color: J.vermelho,
              fontSize: 12,
              fontWeight: "700",
              letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            Limitação · {arq.limit_title}
          </Text>
          <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
            {arq.limit_text}
          </Text>
        </View>
      )}
      <Text
        style={{
          color: J.texto,
          fontFamily: FONTE,
          fontSize: 14,
          letterSpacing: 1,
          textTransform: "uppercase",
        }}
      >
        Habilidades · {marcadas.length}/{max}
      </Text>
      {arq.abilities.map((h) => {
        const on = marcadas.includes(h.nome);
        const bloqueada = !on && marcadas.length >= max;
        return (
          <Pressable
            key={h.nome}
            disabled={!pode || bloqueada}
            onPress={() => onToggle(h.nome)}
            style={{
              flexDirection: "row",
              gap: 10,
              padding: 8,
              borderWidth: 1,
              opacity: bloqueada ? 0.45 : 1,
              borderColor: on ? J.acento : J.borda,
              backgroundColor: on ? "#1c2233" : J.painel2,
            }}
          >
            <View
              style={{
                width: 18,
                height: 18,
                marginTop: 2,
                borderWidth: 2,
                borderColor: J.acento,
                backgroundColor: on ? J.acento : "transparent",
                transform: [{ skewX: "-10deg" }],
              }}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                style={{
                  color: on ? J.acento : J.texto,
                  fontWeight: "700",
                  fontSize: 14,
                }}
              >
                {h.nome}
              </Text>
              <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
                {h.texto}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// Origem escolhida: descrição, Kit de Poderes e características
function OrigemCard({
  ori,
  pode,
  onTrocar,
  onRemover,
}: {
  ori: JluOrigin;
  pode: boolean;
  onTrocar: () => void;
  onRemover: () => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text
          style={{
            color: J.acento,
            fontSize: 22,
            fontWeight: "700",
            fontStyle: "italic",
            textTransform: "uppercase",
            fontFamily: FONTE,
            flex: 1,
          }}
        >
          {ori.name}
        </Text>
        {pode && (
          <Text onPress={onTrocar} style={{ color: J.azul, fontSize: 13 }}>
            Trocar
          </Text>
        )}
        {pode && (
          <Text onPress={onRemover} style={{ color: J.vermelho, fontSize: 13 }}>
            Remover
          </Text>
        )}
      </View>
      <Text
        style={{
          color: J.mudo,
          fontSize: 13,
          lineHeight: 19,
          fontStyle: "italic",
        }}
      >
        {ori.intro}
      </Text>
      {(ori.kit.length > 0 || !!ori.kit_note) && (
        <View style={{ gap: 6 }}>
          <Text
            style={{
              color: J.texto,
              fontFamily: FONTE,
              fontSize: 14,
              letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            Kit de Poderes
          </Text>
          {ori.kit.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {ori.kit.map((k) => (
                <Text
                  key={k}
                  style={{
                    color: J.texto,
                    fontSize: 12,
                    borderWidth: 1,
                    borderColor: J.azul,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                  }}
                >
                  {k}
                </Text>
              ))}
            </View>
          )}
          {!!ori.kit_note && (
            <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
              {ori.kit_note}
            </Text>
          )}
          <Text style={{ color: J.mudo, fontSize: 11 }}>
            Você escolhe 1 Grau grátis em um poder do Kit. Poderes fora do Kit
            custam o dobro de PAX.
          </Text>
        </View>
      )}
      {ori.traits.map((t) => (
        <View
          key={t.nome}
          style={{
            borderLeftWidth: 3,
            borderLeftColor: t.nome.startsWith("Limitação")
              ? J.vermelho
              : J.acento,
            paddingLeft: 10,
            gap: 2,
          }}
        >
          <Text
            style={{
              color: t.nome.startsWith("Limitação") ? J.vermelho : J.acento,
              fontSize: 12,
              fontWeight: "700",
              letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            {t.nome}
          </Text>
          <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
            {t.texto}
          </Text>
        </View>
      ))}
    </View>
  );
}

// Lista de origens
function EscolherOrigem({
  lista,
  onEscolher,
}: {
  lista: JluOrigin[];
  onEscolher: (o: JluOrigin) => void;
}) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        padding: 8,
        gap: 2,
        backgroundColor: J.painel2,
      }}
    >
      {lista.length === 0 && (
        <Text style={{ color: J.mudo }}>
          A lista está vazia. Rode a semente de origens no Supabase.
        </Text>
      )}
      {lista.map((o) => (
        <Pressable
          key={o.id}
          onPress={() => onEscolher(o)}
          style={{
            paddingVertical: 9,
            borderBottomWidth: 1,
            borderBottomColor: J.borda,
          }}
        >
          <Text style={{ color: J.texto, fontSize: 15, fontWeight: "600" }}>
            {o.name}
          </Text>
          <Text style={{ color: J.mudo, fontSize: 12 }} numberOfLines={2}>
            {o.intro}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// Escolhidos da biblioteca (Traços / Conhecimentos): cartão com texto, custo em PAX editável e remover
function ItemSel({
  nome,
  pax,
  texto,
  pode,
  onPax,
  onRemover,
}: {
  nome: string;
  pax?: number;
  texto: React.ReactNode;
  pode: boolean;
  onPax?: (n: number) => void;
  onRemover: () => void;
}) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        backgroundColor: J.painel2,
        padding: 10,
        gap: 6,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text
          style={{
            color: J.acento,
            fontSize: 16,
            fontWeight: "700",
            fontStyle: "italic",
            textTransform: "uppercase",
            fontFamily: FONTE,
            flex: 1,
          }}
        >
          {nome}
        </Text>
        {pax !== undefined && onPax && (
          <Mini rotulo="PAX" value={pax} disabled={!pode} onChange={onPax} />
        )}
        {pode && (
          <Text onPress={onRemover} style={{ color: J.vermelho, fontSize: 13 }}>
            Remover
          </Text>
        )}
      </View>
      {texto}
    </View>
  );
}

// Lista para escolher (com busca). Traços aparecem agrupados pelo custo.
function EscolherLista<T extends { id: string; name: string }>({
  lista,
  jaTem,
  filtro,
  linha,
  onEscolher,
}: {
  lista: T[];
  jaTem: string[];
  filtro?: (x: T, q: string) => boolean;
  linha: (x: T) => string;
  onEscolher: (x: T) => void;
}) {
  const [q, setQ] = useState("");
  const ql = q.trim().toLowerCase();
  const itens = lista.filter(
    (x) =>
      !jaTem.includes(x.id) &&
      (!ql || x.name.toLowerCase().includes(ql) || (filtro?.(x, ql) ?? false)),
  );
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        padding: 8,
        gap: 4,
        backgroundColor: J.painel2,
      }}
    >
      <Campo value={q} onChangeText={setQ} placeholder="Buscar…" />
      {lista.length === 0 && (
        <Text style={{ color: J.mudo }}>
          A lista está vazia. Rode a semente no Supabase.
        </Text>
      )}
      {itens.map((x) => (
        <Pressable
          key={x.id}
          onPress={() => onEscolher(x)}
          style={{
            paddingVertical: 8,
            borderBottomWidth: 1,
            borderBottomColor: J.borda,
          }}
        >
          <Text style={{ color: J.texto, fontSize: 15, fontWeight: "600" }}>
            {x.name}
          </Text>
          <Text style={{ color: J.mudo, fontSize: 12 }} numberOfLines={2}>
            {linha(x)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

// Treinamento Marcial escolhido: Grau, técnicas marcáveis (limite = Grau + 1 + adicionais) e custo
function TreinoCard({
  lib,
  sel,
  maxGrau,
  pode,
  onChange,
  onRemover,
}: {
  lib: JluTraining;
  sel: {
    grau: number;
    techs: string[];
    extras: number;
    custo_man?: number | null;
  };
  maxGrau: number;
  pode: boolean;
  onChange: (n: {
    grau: number;
    techs: string[];
    extras: number;
    custo_man?: number | null;
  }) => void;
  onRemover: () => void;
}) {
  const limite = sel.grau + 1 + sel.extras;
  const auto = lib.pax_per_grade * sel.grau + 3 * sel.extras;
  const graus = [1, 2, 3, 4, 5].filter((g) => g <= Math.max(maxGrau, sel.grau));
  const custoDet = lib.grades.find((g) => g.grau === sel.grau)?.cost ?? 0;
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: J.borda,
        borderLeftWidth: 4,
        borderLeftColor: J.vermelho,
        backgroundColor: J.painel2,
        padding: 10,
        gap: 8,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Text
          style={{
            color: J.acento,
            fontSize: 18,
            fontWeight: "700",
            fontStyle: "italic",
            textTransform: "uppercase",
            fontFamily: FONTE,
            flex: 1,
          }}
        >
          {lib.name}
        </Text>
        <Mini
          rotulo={sel.custo_man != null ? "PAX (manual)" : "PAX"}
          value={sel.custo_man ?? auto}
          disabled={!pode}
          onChange={(n) => onChange({ ...sel, custo_man: n })}
        />
        {pode && (
          <Text onPress={onRemover} style={{ color: J.vermelho, fontSize: 20 }}>
            ×
          </Text>
        )}
      </View>
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Text
          style={{ color: J.mudo, fontSize: 12, textTransform: "uppercase" }}
        >
          Grau
        </Text>
        {graus.map((g) => (
          <Pressable
            key={g}
            disabled={!pode}
            onPress={() => onChange({ ...sel, grau: g })}
            style={{
              width: 36,
              height: 30,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: sel.grau === g ? J.acento : J.borda,
              backgroundColor: sel.grau === g ? J.acento : "transparent",
            }}
          >
            <Text
              style={{
                color: sel.grau === g ? "#111" : J.texto,
                fontWeight: "700",
              }}
            >
              {g}
            </Text>
          </Pressable>
        ))}
        <Text style={{ color: J.mudo, fontSize: 12 }}>
          Ativação: {custoDet} de Determinação
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          gap: 10,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Text
          style={{
            color: J.texto,
            fontFamily: FONTE,
            fontSize: 14,
            letterSpacing: 1,
            textTransform: "uppercase",
          }}
        >
          {`Técnicas · ${sel.techs.length}/${limite}`}
        </Text>
        <Text style={{ color: J.mudo, fontSize: 12 }}>
          Treinamento Adicional (3 PAX): {sel.extras}
        </Text>
        {pode && (
          <Text
            onPress={() => onChange({ ...sel, extras: sel.extras + 1 })}
            style={{ color: J.acento, fontSize: 20 }}
          >
            +
          </Text>
        )}
        {pode && sel.extras > 0 && (
          <Text
            onPress={() => onChange({ ...sel, extras: sel.extras - 1 })}
            style={{ color: J.vermelho, fontSize: 20 }}
          >
            −
          </Text>
        )}
      </View>
      {pode && sel.custo_man != null && (
        <Text
          onPress={() => onChange({ ...sel, custo_man: null })}
          style={{ color: J.azul, fontSize: 13 }}
        >
          voltar ao custo automático ({auto} PAX)
        </Text>
      )}
      <Text style={{ color: J.mudo, fontSize: 11 }}>
        No Grau 1 só uma das técnicas pode ser Passiva. Você pode escolher
        técnicas de Grau igual ou menor ao seu.
      </Text>
      {lib.grades
        .filter((g) => g.grau <= sel.grau)
        .map((g) => (
          <View key={g.grau} style={{ gap: 4 }}>
            <Text
              style={{
                color: J.azul,
                fontSize: 12,
                fontWeight: "700",
                letterSpacing: 1,
                textTransform: "uppercase",
              }}
            >
              Grau {g.grau} · ativação {g.cost}
            </Text>
            {g.techs.map((tc) => {
              const on = sel.techs.includes(tc.nome);
              const cheio = !on && sel.techs.length >= limite;
              return (
                <Pressable
                  key={tc.nome}
                  disabled={!pode || cheio}
                  onPress={() =>
                    onChange({
                      ...sel,
                      techs: on
                        ? sel.techs.filter((x) => x !== tc.nome)
                        : [...sel.techs, tc.nome],
                    })
                  }
                  style={{
                    flexDirection: "row",
                    gap: 10,
                    padding: 8,
                    borderWidth: 1,
                    opacity: cheio ? 0.45 : 1,
                    borderColor: on ? J.acento : J.borda,
                    backgroundColor: on ? "#1c2233" : J.painel,
                  }}
                >
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      marginTop: 2,
                      borderWidth: 2,
                      borderColor: J.acento,
                      backgroundColor: on ? J.acento : "transparent",
                      transform: [{ skewX: "-10deg" }],
                    }}
                  />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={{
                        color: on ? J.acento : J.texto,
                        fontWeight: "700",
                        fontSize: 14,
                      }}
                    >
                      {tc.nome}{" "}
                      <Text
                        style={{
                          color: J.azul,
                          fontWeight: "400",
                          fontSize: 12,
                        }}
                      >
                        ({tc.tipo})
                      </Text>
                    </Text>
                    <Text
                      style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}
                    >
                      {tc.texto}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
    </View>
  );
}
const ROT_EQUIP = {
  arma: "Arma",
  material: "Material Especial",
  armadura: "Armadura",
  apetrecho: "Apetrecho",
} as const;
const ROT_TRACO = {
  simples: "Simples",
  intermediario: "Intermediário",
  avancado: "Avançado",
} as const;

// ---------- a ficha ----------

export function FichaJlu({ id, onBack }: { id: string; onBack: () => void }) {
  const { session, profile } = useAuthSession();
  const [nome, setNome] = useState("");
  const [d, setD] = useState<JluData | null>(null);
  const [dono, setDono] = useState("");
  const [jogador, setJogador] = useState("");
  const [erro, setErro] = useState("");
  const [salvo, setSalvo] = useState(true);
  const [biblioteca, setBiblioteca] = useState<JluPower[]>([]);
  const [abrirBib, setAbrirBib] = useState(false);
  const [arquetipos, setArquetipos] = useState<JluArchetype[]>([]);
  const [abrirArq, setAbrirArq] = useState(false);
  const [origens, setOrigens] = useState<JluOrigin[]>([]);
  const [abrirOri, setAbrirOri] = useState(false);
  const [largura, setLargura] = useState(0);
  const [abrirTier, setAbrirTier] = useState(false);
  const [aba, setAba] = useState<"ficha" | "poderes" | "perfil">("ficha");
  const [conhecs, setConhecs] = useState<JluKnowledge[]>([]);
  const [tracosLib, setTracosLib] = useState<JluTrait[]>([]);
  const [limsLib, setLimsLib] = useState<JluLimitation[]>([]);
  const [treinos, setTreinos] = useState<JluTraining[]>([]);
  const [abrirTre, setAbrirTre] = useState(false);
  const [equips, setEquips] = useState<JluEquipment[]>([]);
  const [abrirEqu, setAbrirEqu] = useState(false);
  const [abrirLim, setAbrirLim] = useState(false);
  const [abrirCon, setAbrirCon] = useState(false);
  const [abrirTra, setAbrirTra] = useState(false);

  useEffect(() => {
    listPowers().then((r) => {
      if (r.ok) setBiblioteca(r.data);
    });
    listArchetypes().then((r) => {
      if (r.ok) setArquetipos(r.data);
    });
    listOrigins().then((r) => {
      if (r.ok) setOrigens(r.data);
    });
    listKnowledges().then((r) => {
      if (r.ok) setConhecs(r.data);
    });
    listLimitations().then((r) => {
      if (r.ok) setLimsLib(r.data);
    });
    listTrainings().then((r) => {
      if (r.ok) setTreinos(r.data);
    });
    listEquipment().then((r) => {
      if (r.ok) setEquips(r.data);
    });
    listTraits().then((r) => {
      if (r.ok) setTracosLib(r.data);
    });
  }, []);

  // sempre o último valor, para salvar sem ficar com dado velho
  const atual = useRef<{ nome: string; d: JluData | null }>({
    nome: "",
    d: null,
  });
  const sujo = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      const r = await getJlu(id);
      if (!r.ok) return setErro(r.error);
      setNome(r.data.name);
      setD(r.data.data);
      setDono(r.data.player_id);
      setJogador(r.data.player_name);
      atual.current = { nome: r.data.name, d: r.data.data };
    })();
  }, [id]);

  const gravar = useCallback(async () => {
    if (!sujo.current || !atual.current.d) return;
    sujo.current = false;
    const r = await saveJlu(id, atual.current.nome, atual.current.d);
    if (!r.ok) {
      sujo.current = true;
      setErro(r.error);
    } else {
      setErro("");
      setSalvo(true);
    }
  }, [id]);

  // ao sair da tela, grava o que faltou
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      gravar();
    },
    [gravar],
  );

  function agendar() {
    sujo.current = true;
    setSalvo(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(gravar, 600);
  }
  function mudar(fn: (x: JluData) => JluData) {
    setD((old) => {
      if (!old) return old;
      const novo = fn(old);
      atual.current.d = novo;
      return novo;
    });
    agendar();
  }

  const pode = session?.user.id === dono || !!profile?.is_master;
  const set = <K extends keyof JluData>(k: K, v: JluData[K]) =>
    mudar((x) => ({ ...x, [k]: v }));

  async function apagar() {
    if (!(await confirmar("Apagar esta ficha?", "Apagar"))) return;
    sujo.current = false;
    const r = await deleteJlu(id);
    if (!r.ok) return setErro(r.error);
    onBack();
  }

  const moldura = (filhos: React.ReactNode) => (
    <ScrollView
      style={{ flex: 1, backgroundColor: J.bg }}
      contentContainerStyle={{
        padding: 14,
        gap: 14,
        width: "100%",
        maxWidth: 1100,
        alignSelf: "center",
      }}
      keyboardShouldPersistTaps="handled"
    >
      {filhos}
    </ScrollView>
  );
  const voltar = (
    <Pressable onPress={onBack}>
      <Text
        style={{
          color: J.mudo,
          fontSize: 15,
          fontFamily: FONTE,
          letterSpacing: 1,
        }}
      >
        ‹ VOLTAR
      </Text>
    </Pressable>
  );

  if (!d)
    return moldura(
      <>
        {voltar}
        {!!erro && <Text style={{ color: J.vermelho }}>{erro}</Text>}
      </>,
    );

  const c = calcular(d);
  const t = TIERS[d.tier];
  const detAtual = d.det_atual ?? c.det;
  const pct = Math.max(0, Math.min(1, c.det > 0 ? detAtual / c.det : 0));
  const sgn = (n: number) => (n >= 0 ? `+${n}` : String(n));
  const attr = (k: AttrKey, campo: "comp" | "mod", n: number) =>
    mudar((x) => ({
      ...x,
      attrs: { ...x.attrs, [k]: { ...x.attrs[k], [campo]: n } },
    }));
  const duas = largura >= 820;

  // ----- blocos (montados uma vez; a disposição em colunas vem depois) -----
  const pAtributos = (
    <Painel key="atr" titulo="Atributos · 5 PAX = +3">
      {[ATRIBUTOS.slice(0, 3), ATRIBUTOS.slice(3, 6)].map((linha, i) => (
        <View key={i} style={{ flexDirection: "row", gap: 8 }}>
          {linha.map((a) => (
            <Tile key={a.key} rotulo={a.label} total={sgn(c.attr(a.key))}>
              <View style={{ flexDirection: "row", gap: 4, marginTop: 2 }}>
                <Mini
                  rotulo="comp."
                  value={d.attrs[a.key].comp}
                  disabled={!pode}
                  onChange={(n) => attr(a.key, "comp", n)}
                />
                <Mini
                  rotulo="mod"
                  value={d.attrs[a.key].mod}
                  disabled={!pode}
                  onChange={(n) => attr(a.key, "mod", n)}
                />
              </View>
            </Tile>
          ))}
        </View>
      ))}
    </Painel>
  );

  const pCombate = (
    <Painel key="cmb" titulo="Combate" cor={J.vermelho}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Tile
          rotulo="Ataque"
          total={sgn(c.ataque)}
          legenda={`${t.atq} + Precisão ${c.attr("precisao")}`}
          cor={J.acento}
        >
          <Mini
            rotulo="mod"
            value={d.atq_mod}
            disabled={!pode}
            onChange={(n) => set("atq_mod", n)}
          />
        </Tile>
        <Tile
          rotulo="Defesa"
          total={c.defesa}
          legenda={`tier ${t.def}`}
          cor={J.acento}
        >
          <Mini
            rotulo="mod"
            value={d.def_mod}
            disabled={!pode}
            onChange={(n) => set("def_mod", n)}
          />
        </Tile>
        <Tile
          rotulo="Iniciativa"
          total={c.iniciativa}
          legenda={`10 + Agilidade ${c.attr("agilidade")}`}
          cor={J.acento}
        >
          <Mini
            rotulo="mod"
            value={d.iniciativa_mod}
            disabled={!pode}
            onChange={(n) => set("iniciativa_mod", n)}
          />
        </Tile>
      </View>
      <Rot>Dado de dano</Rot>
      <Seletor
        itens={DADOS}
        valor={c.dado}
        disabled={!pode}
        onPick={(k) => set("dado", k === t.dado ? null : k)}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Tile rotulo="Dano · Potência" total={`${c.dado}${sgn(c.danoPot)}`} />
        <Tile rotulo="Dano · Espírito" total={`${c.dado}${sgn(c.danoEsp)}`} />
      </View>
      <View style={{ flexDirection: "row", gap: 14 }}>
        <Mini
          rotulo="mod de dano"
          value={d.dano_mod}
          disabled={!pode}
          onChange={(n) => set("dano_mod", n)}
        />
        <Mini
          rotulo="Redução de Dano"
          value={d.rd}
          disabled={!pode}
          onChange={(n) => set("rd", n)}
        />
      </View>
    </Painel>
  );

  const pDeterminacao = (
    <Painel key="det" titulo="Determinação" cor={J.acento}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Num
          value={detAtual}
          disabled={!pode}
          w={110}
          fs={40}
          onChange={(n) => set("det_atual", n)}
        />
        <Text style={{ color: J.mudo, fontSize: 28, fontFamily: FONTE }}>
          / {c.det}
        </Text>
      </View>
      <View
        style={{
          height: 14,
          backgroundColor: J.painel2,
          borderWidth: 1,
          borderColor: J.borda,
        }}
      >
        <View
          style={{
            width: `${pct * 100}%`,
            height: "100%",
            backgroundColor:
              pct > 0.5 ? J.azul : pct > 0.25 ? J.acento : J.vermelho,
          }}
        />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Mini
          rotulo="mod"
          value={d.det_mod}
          disabled={!pode}
          onChange={(n) => set("det_mod", n)}
        />
        <Text style={{ color: J.mudo, fontSize: 12, flex: 1 }}>
          Tier {t.det} + Espírito {c.attr("espirito")} + Resistência{" "}
          {c.attr("resistencia")} + mod
        </Text>
      </View>
    </Painel>
  );

  const pCondicoes = (
    <Painel key="cond" titulo="Condições" cor={J.vermelho}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        {CONDICOES.map((nm, i) => {
          const sel = d.cond === i + 1;
          return (
            <Pressable
              key={nm}
              disabled={!pode}
              onPress={() => set("cond", sel ? 0 : i + 1)}
              style={{
                flex: 1,
                alignItems: "center",
                gap: 4,
                opacity: sel || d.cond === 0 ? 1 : 0.35,
              }}
            >
              <View
                style={{
                  width: "100%",
                  height: 38,
                  backgroundColor: COR_COND[i],
                  borderWidth: sel ? 2 : 0,
                  borderColor: "#fff",
                  transform: [{ skewX: "-12deg" }],
                }}
              />
              <Text
                numberOfLines={2}
                style={{
                  color: J.texto,
                  fontSize: 10,
                  textAlign: "center",
                  fontWeight: sel ? "700" : "400",
                }}
              >
                {nm}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Painel>
  );

  const pPax = (
    <Painel key="pax" titulo="Pontos de Ascensão (PAX)" cor={J.acento}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Tile rotulo="Total" total="">
          <Num
            value={d.pax_total}
            disabled={!pode}
            w={84}
            fs={32}
            onChange={(n) => set("pax_total", n)}
          />
        </Tile>
        <Tile rotulo="Disponíveis" total="">
          <Num
            value={c.paxDisp}
            disabled={!pode}
            w={84}
            fs={32}
            onChange={(n) => set("pax_disp_man", n)}
          />
        </Tile>
        <Tile
          rotulo="Gastos"
          total={c.paxGasto}
          legenda={`atrib. ${c.paxAtributos}`}
        />
      </View>
      {pode && d.pax_disp_man != null && (
        <Text
          onPress={() => set("pax_disp_man", null)}
          style={{ color: J.azul, fontSize: 13 }}
        >
          voltar ao cálculo automático (Total − Gastos)
        </Text>
      )}
    </Painel>
  );

  const arqEscolhido = d.arq_id
    ? arquetipos.find((x) => x.id === d.arq_id)
    : undefined;
  const maxHabs = HABS_POR_TIER[d.tier];
  const oriEscolhida = d.orig_id
    ? origens.find((x) => x.id === d.orig_id)
    : undefined;
  const pOrigem = (
    <Painel key="ori" titulo="Origem" cor={J.vermelho}>
      {oriEscolhida ? (
        <OrigemCard
          ori={oriEscolhida}
          pode={pode}
          onTrocar={() => setAbrirOri(true)}
          onRemover={() => mudar((x) => ({ ...x, orig_id: "", origem: "" }))}
        />
      ) : (
        <>
          {!!d.orig_id && (
            <Text style={{ color: J.mudo }}>Carregando origem…</Text>
          )}
          {!d.orig_id && (
            <Campo
              value={d.origem}
              editable={pode}
              multiline
              placeholder="Origem do herói (texto livre)"
              onChangeText={(x) => set("origem", x)}
              style={{ minHeight: 60, textAlignVertical: "top" }}
            />
          )}
        </>
      )}
      {pode && !abrirOri && !oriEscolhida && !d.orig_id && (
        <Text
          onPress={() => setAbrirOri(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER DA LISTA
        </Text>
      )}
      {pode && abrirOri && (
        <>
          <EscolherOrigem
            lista={origens}
            onEscolher={(o) => {
              mudar((x) => ({ ...x, orig_id: o.id, origem: o.name }));
              setAbrirOri(false);
            }}
          />
          <Text
            onPress={() => setAbrirOri(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );
  const pArquetipo = (
    <Painel key="arq" titulo="Arquétipo" cor={J.acento}>
      {arqEscolhido ? (
        <ArquetipoCard
          arq={arqEscolhido}
          marcadas={d.arq_habs ?? []}
          max={maxHabs}
          pode={pode}
          onToggle={(nm) => {
            const cur = d.arq_habs ?? [];
            set(
              "arq_habs",
              cur.includes(nm) ? cur.filter((y) => y !== nm) : [...cur, nm],
            );
          }}
          onTrocar={() => setAbrirArq(true)}
          onRemover={() => mudar((x) => ({ ...x, arq_id: "", arq_habs: [] }))}
        />
      ) : (
        <>
          {!!d.arq_id && (
            <Text style={{ color: J.mudo }}>Carregando arquétipo…</Text>
          )}
          {!d.arq_id && (
            <>
              <Rot>Arquétipo (texto livre)</Rot>
              <Campo
                value={d.arquetipo}
                editable={pode}
                onChangeText={(x) => set("arquetipo", x)}
              />
              <Rot>{`Habilidades do arquétipo (escolha ${maxHabs})`}</Rot>
              <ListaTexto
                itens={d.habilidades}
                onChange={(l) => set("habilidades", l)}
                disabled={!pode}
              />
            </>
          )}
        </>
      )}
      {pode && !abrirArq && !arqEscolhido && !d.arq_id && (
        <Text
          onPress={() => setAbrirArq(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER DA LISTA
        </Text>
      )}
      {pode && abrirArq && (
        <>
          <EscolherArquetipo
            lista={arquetipos}
            onEscolher={(a) => {
              mudar((x) => ({
                ...x,
                arq_id: a.id,
                arq_habs: [],
                arquetipo: a.name,
              }));
              setAbrirArq(false);
            }}
          />
          <Text
            onPress={() => setAbrirArq(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );
  const lSel = d.lim_sel ?? [];
  const pLimit = (
    <Painel key="lim" titulo="Limitações" cor={J.vermelho}>
      {lSel.map((it, i) => {
        const lib = limsLib.find((x) => x.id === it.id);
        return (
          <ItemSel
            key={it.id}
            nome={it.nome}
            pode={pode}
            onRemover={() =>
              set(
                "lim_sel",
                lSel.filter((_, j) => j !== i),
              )
            }
            texto={
              lib ? (
                <>
                  <Text
                    style={{
                      color: J.vermelho,
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                    }}
                  >
                    {lib.kind}
                  </Text>
                  <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
                    {lib.body}
                  </Text>
                  <Campo
                    value={it.nota}
                    editable={pode}
                    placeholder="Detalhe seu (ex.: qual elemento, qual fobia)"
                    onChangeText={(x) =>
                      set(
                        "lim_sel",
                        lSel.map((y, j) => (j === i ? { ...y, nota: x } : y)),
                      )
                    }
                  />
                </>
              ) : (
                <Text style={{ color: J.mudo }}>Carregando…</Text>
              )
            }
          />
        );
      })}
      <Text style={{ color: J.mudo, fontSize: 11, marginTop: 4 }}>
        Limitação fora da lista (texto livre):
      </Text>
      <ListaTexto
        itens={d.limitacoes}
        onChange={(l) => set("limitacoes", l)}
        disabled={!pode}
      />
      {pode && !abrirLim && (
        <Text
          onPress={() => setAbrirLim(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER LIMITAÇÃO DA LISTA
        </Text>
      )}
      {pode && abrirLim && (
        <>
          <EscolherLista
            lista={limsLib}
            jaTem={lSel.map((x) => x.id)}
            linha={(x) => `${x.kind} · ${x.body}`}
            onEscolher={(x) => {
              set("lim_sel", [...lSel, { id: x.id, nome: x.name, nota: "" }]);
              setAbrirLim(false);
            }}
          />
          <Text
            onPress={() => setAbrirLim(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );
  const tSel = d.traco_sel ?? [];
  const cSel = d.conh_sel ?? [];
  const pTracos = (
    <Painel key="tra" titulo="Traços (4 / 6 / 12 PAX)">
      {tSel.map((it, i) => {
        const lib = tracosLib.find((x) => x.id === it.id);
        return (
          <ItemSel
            key={it.id}
            nome={it.nome}
            pax={it.pax}
            pode={pode}
            onPax={(n) =>
              set(
                "traco_sel",
                tSel.map((x, j) => (j === i ? { ...x, pax: n } : x)),
              )
            }
            onRemover={() =>
              set(
                "traco_sel",
                tSel.filter((_, j) => j !== i),
              )
            }
            texto={
              lib ? (
                <>
                  <Text
                    style={{
                      color: J.azul,
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                    }}
                  >
                    {ROT_TRACO[lib.tier]}
                    {lib.prereq ? ` · requer ${lib.prereq}` : ""}
                  </Text>
                  <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
                    {lib.body}
                  </Text>
                </>
              ) : (
                <Text style={{ color: J.mudo }}>Carregando…</Text>
              )
            }
          />
        );
      })}
      <Text style={{ color: J.mudo, fontSize: 11, marginTop: 4 }}>
        Traço fora da lista (texto livre):
      </Text>
      <ListaTexto
        itens={d.tracos}
        onChange={(l) => set("tracos", l)}
        disabled={!pode}
      />
      {pode && !abrirTra && (
        <Text
          onPress={() => setAbrirTra(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER TRAÇO DA LISTA
        </Text>
      )}
      {pode && abrirTra && (
        <>
          <EscolherLista
            lista={tracosLib}
            jaTem={tSel.map((x) => x.id)}
            linha={(x) =>
              `${ROT_TRACO[x.tier]} · ${x.cost} PAX${x.prereq ? " · requer " + x.prereq : ""}`
            }
            onEscolher={(x) => {
              set("traco_sel", [
                ...tSel,
                { id: x.id, nome: x.name, pax: x.cost },
              ]);
              setAbrirTra(false);
            }}
          />
          <Text
            onPress={() => setAbrirTra(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );
  const pConhec = (
    <Painel key="con" titulo="Conhecimentos (4 PAX cada)">
      {cSel.map((it, i) => {
        const lib = conhecs.find((x) => x.id === it.id);
        return (
          <ItemSel
            key={it.id}
            nome={it.nome}
            pax={it.pax}
            pode={pode}
            onPax={(n) =>
              set(
                "conh_sel",
                cSel.map((x, j) => (j === i ? { ...x, pax: n } : x)),
              )
            }
            onRemover={() =>
              set(
                "conh_sel",
                cSel.filter((_, j) => j !== i),
              )
            }
            texto={
              lib ? (
                <>
                  <Text
                    style={{
                      color: J.mudo,
                      fontSize: 12,
                      fontStyle: "italic",
                      lineHeight: 18,
                    }}
                  >
                    {lib.intro}
                  </Text>
                  {lib.abilities.map((h) => (
                    <View
                      key={h.nome}
                      style={{
                        borderLeftWidth: 3,
                        borderLeftColor: J.acento,
                        paddingLeft: 10,
                        gap: 2,
                      }}
                    >
                      <Text
                        style={{
                          color: J.acento,
                          fontSize: 12,
                          fontWeight: "700",
                          letterSpacing: 1,
                          textTransform: "uppercase",
                        }}
                      >
                        {h.nome}
                      </Text>
                      <Text
                        style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}
                      >
                        {h.texto}
                      </Text>
                    </View>
                  ))}
                </>
              ) : (
                <Text style={{ color: J.mudo }}>Carregando…</Text>
              )
            }
          />
        );
      })}
      <Text style={{ color: J.mudo, fontSize: 11, marginTop: 4 }}>
        Conhecimento fora da lista (texto livre):
      </Text>
      <ListaTexto
        itens={d.conhecimentos}
        onChange={(l) => set("conhecimentos", l)}
        disabled={!pode}
      />
      {pode && !abrirCon && (
        <Text
          onPress={() => setAbrirCon(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER CONHECIMENTO DA LISTA
        </Text>
      )}
      {pode && abrirCon && (
        <>
          <EscolherLista
            lista={conhecs}
            jaTem={cSel.map((x) => x.id)}
            linha={(x) => x.abilities.map((h) => h.nome).join(" · ")}
            onEscolher={(x) => {
              set("conh_sel", [
                ...cSel,
                { id: x.id, nome: x.name, pax: x.cost },
              ]);
              setAbrirCon(false);
            }}
          />
          <Text
            onPress={() => setAbrirCon(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );

  const eSel = d.equip_sel ?? [];
  const pEquip = (
    <Painel key="equ" titulo="Equipamento" cor={J.azul}>
      {eSel.map((it, i) => {
        const lib = equips.find((x) => x.id === it.id);
        return (
          <ItemSel
            key={i}
            nome={it.nome}
            pax={it.pax}
            pode={pode}
            onPax={(n) =>
              set(
                "equip_sel",
                eSel.map((y, j) => (j === i ? { ...y, pax: n } : y)),
              )
            }
            onRemover={() =>
              set(
                "equip_sel",
                eSel.filter((_, j) => j !== i),
              )
            }
            texto={
              lib ? (
                <>
                  <Text
                    style={{
                      color: J.azul,
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                    }}
                  >
                    {ROT_EQUIP[lib.category]}
                  </Text>
                  <Text style={{ color: J.mudo, fontSize: 13, lineHeight: 19 }}>
                    {lib.body}
                  </Text>
                  {lib.category === "apetrecho" && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <Mini
                        rotulo="usos"
                        value={it.usos ?? 3}
                        disabled={!pode}
                        onChange={(n) =>
                          set(
                            "equip_sel",
                            eSel.map((y, j) =>
                              j === i ? { ...y, usos: n } : y,
                            ),
                          )
                        }
                      />
                      <Text style={{ color: J.mudo, fontSize: 12, flex: 1 }}>
                        3 usos, recarregam no começo de cada Edição.
                      </Text>
                    </View>
                  )}
                  <Campo
                    value={it.nota}
                    editable={pode}
                    placeholder="Nome ou anotação (ex.: este é meu tridente)"
                    onChangeText={(x) =>
                      set(
                        "equip_sel",
                        eSel.map((y, j) => (j === i ? { ...y, nota: x } : y)),
                      )
                    }
                  />
                </>
              ) : (
                <Text style={{ color: J.mudo }}>Carregando…</Text>
              )
            }
          />
        );
      })}
      {eSel.length === 0 && (
        <Text style={{ color: J.mudo, fontSize: 13 }}>
          Armas, materiais especiais, armaduras e apetrechos. Só uma Armadura
          pode ser vestida por vez.
        </Text>
      )}
      {pode && !abrirEqu && (
        <Text
          onPress={() => setAbrirEqu(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER EQUIPAMENTO DA LISTA
        </Text>
      )}
      {pode && abrirEqu && (
        <>
          <EscolherLista
            lista={equips}
            jaTem={[]}
            linha={(x) => `${ROT_EQUIP[x.category]} · ${x.pax} PAX`}
            onEscolher={(x) => {
              set("equip_sel", [
                ...eSel,
                { id: x.id, nome: x.name, pax: x.pax, nota: "", usos: 3 },
              ]);
              setAbrirEqu(false);
            }}
          />
          <Text
            onPress={() => setAbrirEqu(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );

  const trSel = d.trein_sel ?? [];
  const pTreino = (
    <Painel
      key="tre"
      titulo="Treinamento Marcial (6 PAX por Grau)"
      cor={J.vermelho}
    >
      {trSel.map((it, i) => {
        const lib = treinos.find((x) => x.id === it.id);
        return lib ? (
          <TreinoCard
            key={it.id}
            lib={lib}
            sel={it}
            maxGrau={GRAU_MAX[d.tier]}
            pode={pode}
            onChange={(n) =>
              set(
                "trein_sel",
                trSel.map((y, j) => (j === i ? { ...y, ...n } : y)),
              )
            }
            onRemover={() =>
              set(
                "trein_sel",
                trSel.filter((_, j) => j !== i),
              )
            }
          />
        ) : (
          <Text key={it.id} style={{ color: J.mudo }}>
            Carregando…
          </Text>
        );
      })}
      {trSel.length === 0 && (
        <Text style={{ color: J.mudo, fontSize: 13 }}>
          Artes Marciais, Armas Brancas ou Atirador.
        </Text>
      )}
      {pode && !abrirTre && (
        <Text
          onPress={() => setAbrirTre(true)}
          style={{
            color: J.acento,
            fontSize: 14,
            fontFamily: FONTE,
            letterSpacing: 1,
          }}
        >
          + ESCOLHER TREINAMENTO
        </Text>
      )}
      {pode && abrirTre && (
        <>
          <EscolherLista
            lista={treinos}
            jaTem={trSel.map((x) => x.id)}
            linha={(x) => x.intro}
            onEscolher={(x) => {
              set("trein_sel", [
                ...trSel,
                {
                  id: x.id,
                  nome: x.name,
                  pax: x.pax_per_grade,
                  grau: 1,
                  techs: [],
                  extras: 0,
                },
              ]);
              setAbrirTre(false);
            }}
          />
          <Text
            onPress={() => setAbrirTre(false)}
            style={{ color: J.mudo, fontSize: 13 }}
          >
            cancelar
          </Text>
        </>
      )}
    </Painel>
  );

  const pPoderes = (
    <Painel
      key="pod"
      titulo={`Poderes · PAX gastos no total: ${c.paxGasto}`}
      cor={J.acento}
    >
      {d.poderes.map((p, i) => {
        const lib = p.id ? biblioteca.find((x) => x.id === p.id) : undefined;
        if (lib) {
          return (
            <PoderCard
              key={i}
              lib={lib}
              grau={p.grau ?? 1}
              maxGrau={GRAU_MAX[d.tier]}
              pax={p.pax}
              texto={p.texto}
              pode={pode}
              onPax={(n) =>
                set(
                  "poderes",
                  d.poderes.map((y, j) => (j === i ? { ...y, pax: n } : y)),
                )
              }
              onGrau={(g) =>
                set(
                  "poderes",
                  d.poderes.map((y, j) =>
                    j === i ? { ...y, grau: g, pax: lib.pax_per_grade * g } : y,
                  ),
                )
              }
              onTexto={(x) =>
                set(
                  "poderes",
                  d.poderes.map((y, j) => (j === i ? { ...y, texto: x } : y)),
                )
              }
              onRemover={() =>
                set(
                  "poderes",
                  d.poderes.filter((_, j) => j !== i),
                )
              }
            />
          );
        }
        if (p.id) return null; // poder da biblioteca ainda carregando
        return (
          <View
            key={i}
            style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}
          >
            <Campo
              value={p.texto}
              editable={pode}
              multiline
              placeholder="Poder livre: nome, grau, habilidades…"
              onChangeText={(x) =>
                set(
                  "poderes",
                  d.poderes.map((y, j) => (j === i ? { ...y, texto: x } : y)),
                )
              }
              style={{ flex: 1, minHeight: 44, textAlignVertical: "top" }}
            />
            <Num
              value={p.pax}
              disabled={!pode}
              w={52}
              onChange={(n) =>
                set(
                  "poderes",
                  d.poderes.map((y, j) => (j === i ? { ...y, pax: n } : y)),
                )
              }
            />
            {pode && (
              <Text
                onPress={() =>
                  set(
                    "poderes",
                    d.poderes.filter((_, j) => j !== i),
                  )
                }
                style={{ color: J.vermelho, fontSize: 20, paddingTop: 6 }}
              >
                ×
              </Text>
            )}
          </View>
        );
      })}
      {pode && (
        <View style={{ flexDirection: "row", gap: 20 }}>
          <Text
            onPress={() => setAbrirBib((a) => !a)}
            style={{
              color: J.acento,
              fontSize: 14,
              fontFamily: FONTE,
              letterSpacing: 1,
            }}
          >
            {abrirBib ? "FECHAR BIBLIOTECA" : "+ DA BIBLIOTECA"}
          </Text>
          <Text
            onPress={() =>
              set("poderes", [...d.poderes, { texto: "", pax: 0 }])
            }
            style={{
              color: J.acento,
              fontSize: 14,
              fontFamily: FONTE,
              letterSpacing: 1,
            }}
          >
            + PODER LIVRE
          </Text>
        </View>
      )}
      {pode && abrirBib && (
        <Biblioteca
          lista={biblioteca}
          onEscolher={(p) => {
            const vazios =
              d.poderes.length === 1 &&
              !d.poderes[0].id &&
              !d.poderes[0].texto &&
              !d.poderes[0].pax;
            const novo = { id: p.id, grau: 1, texto: "", pax: p.pax_per_grade };
            set("poderes", vazios ? [novo] : [...d.poderes, novo]);
            setAbrirBib(false);
          }}
        />
      )}
    </Painel>
  );

  const pNotas = (
    <Painel key="not" titulo="Anotações">
      <Campo
        value={d.notas}
        editable={pode}
        multiline
        onChangeText={(x) => set("notas", x)}
        style={{ minHeight: 120, textAlignVertical: "top" }}
      />
    </Painel>
  );

  // ----- disposição: 2 colunas independentes (sem buracos) ou 1 coluna -----
  const esquerda = [pAtributos, pDeterminacao, pCondicoes, pArquetipo];
  const direita = [pCombate, pPax, pOrigem];
  const uma = [
    pAtributos,
    pCombate,
    pDeterminacao,
    pCondicoes,
    pPax,
    pArquetipo,
    pOrigem,
  ];
  const perfilEsq = [pLimit, pNotas];
  const perfilDir = [pEquip, pTracos, pConhec];
  const ABAS = [
    ["ficha", "Ficha"],
    ["poderes", "Poderes"],
    ["perfil", "Perfil"],
  ] as const;

  return moldura(
    <View
      style={{ gap: 14 }}
      onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
    >
      {voltar}

      {/* cabeçalho */}
      <View
        style={{
          backgroundColor: J.painel,
          borderWidth: 1,
          borderColor: J.borda,
          flexDirection: "row",
        }}
      >
        <Pressable
          disabled={!pode}
          onPress={() => setAbrirTier((v) => !v)}
          style={{
            width: 86,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: J.azul,
            paddingVertical: 8,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontSize: 11,
              letterSpacing: 2,
              fontFamily: FONTE,
            }}
          >
            TIER
          </Text>
          <Text
            style={{
              color: "#fff",
              fontSize: 58,
              fontWeight: "700",
              fontStyle: "italic",
              fontFamily: FONTE,
              lineHeight: 62,
            }}
          >
            {d.tier}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              color: "#dbe8ff",
              fontSize: 10,
              textTransform: "uppercase",
            }}
          >
            {t.nome}
          </Text>
          {pode && (
            <Text style={{ color: "#fff", fontSize: 10 }}>
              {abrirTier ? "▲ Fechar" : "▼ Mudar"}
            </Text>
          )}
        </Pressable>
        <View style={{ flex: 1, padding: 12, gap: 6, minWidth: 0 }}>
          <Campo
            value={nome}
            editable={pode}
            placeholder="NOME DO HERÓI"
            onChangeText={(x) => {
              setNome(x);
              atual.current.nome = x;
              agendar();
            }}
            style={{
              fontSize: 28,
              fontWeight: "700",
              fontStyle: "italic",
              fontFamily: FONTE,
              textTransform: "uppercase",
              color: J.acento,
              borderWidth: 0,
              borderBottomWidth: 1,
              backgroundColor: "transparent",
              paddingHorizontal: 0,
            }}
          />
          <Campo
            value={d.alias}
            editable={pode}
            placeholder="Identidade secreta"
            onChangeText={(x) => set("alias", x)}
            style={{
              borderWidth: 0,
              backgroundColor: "transparent",
              paddingHorizontal: 0,
              paddingVertical: 2,
            }}
          />
          <Text style={{ color: J.mudo, fontSize: 12 }}>
            jogador: {jogador} · {salvo ? "salvo" : "salvando…"}
          </Text>
        </View>
      </View>
      {!!erro && <Text style={{ color: J.vermelho }}>{erro}</Text>}

      {abrirTier && (
        <View style={{ flexDirection: "row", gap: 6 }}>
          {TIER_ORDEM.map((k) => (
            <Pressable
              key={k}
              disabled={!pode}
              onPress={() => {
                set("tier", k);
                setAbrirTier(false);
              }}
              style={{
                flex: 1,
                alignItems: "center",
                paddingVertical: 8,
                borderWidth: 1,
                borderColor: d.tier === k ? J.acento : J.borda,
                backgroundColor: d.tier === k ? J.acento : J.painel,
                transform: [{ skewX: "-10deg" }],
              }}
            >
              <Text
                style={{
                  color: d.tier === k ? "#111" : J.texto,
                  fontWeight: "700",
                  fontSize: 20,
                  fontFamily: FONTE,
                }}
              >
                {k}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* abas */}
      <View style={{ flexDirection: "row", gap: 6 }}>
        {ABAS.map(([k, rot]) => (
          <Pressable
            key={k}
            onPress={() => setAba(k)}
            style={{
              flex: 1,
              alignItems: "center",
              paddingVertical: 10,
              borderBottomWidth: 3,
              borderBottomColor: aba === k ? J.acento : J.borda,
              backgroundColor: aba === k ? J.painel : "transparent",
            }}
          >
            <Text
              style={{
                color: aba === k ? J.acento : J.mudo,
                fontWeight: "700",
                fontSize: 16,
                fontFamily: FONTE,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              {rot}
            </Text>
          </Pressable>
        ))}
      </View>

      {aba === "ficha" &&
        (duas ? (
          <View
            style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}
          >
            <View style={{ flex: 1, gap: 14, minWidth: 0 }}>{esquerda}</View>
            <View style={{ flex: 1, gap: 14, minWidth: 0 }}>{direita}</View>
          </View>
        ) : (
          <View style={{ gap: 14 }}>{uma}</View>
        ))}

      {aba === "poderes" && (
        <>
          {pTreino}
          {pPoderes}
        </>
      )}

      {aba === "perfil" &&
        (duas ? (
          <View
            style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}
          >
            <View style={{ flex: 1, gap: 14, minWidth: 0 }}>{perfilDir}</View>
            <View style={{ flex: 1, gap: 14, minWidth: 0 }}>{perfilEsq}</View>
          </View>
        ) : (
          <View style={{ gap: 14 }}>{[...perfilDir, ...perfilEsq]}</View>
        ))}

      {pode && (
        <Pressable
          onPress={apagar}
          style={{
            borderWidth: 1,
            borderColor: J.vermelho,
            paddingVertical: 12,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: J.vermelho,
              fontWeight: "700",
              fontFamily: FONTE,
              letterSpacing: 1,
            }}
          >
            APAGAR FICHA
          </Text>
        </Pressable>
      )}
    </View>,
  );
}
