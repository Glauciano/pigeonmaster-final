import { useMemo, useState } from "react";

type Tab = "doencas" | "recomendacoes" | "buscar";
type Categoria = "Bacteriana" | "Protozoária" | "Parasita Interno" | "Fúngica" | "Viral";
type Gravidade = "Baixa" | "Média" | "Alta" | "Crítica";

type Doenca = {
  id: string;
  nome: string;
  categoria: Categoria;
  gravidade: Gravidade;
  principios: number;
  icon: string;
  resumo: string;
};

const DOENCAS: Doenca[] = [
  {
    id: "1",
    nome: "Salmonelose (Paratifo)",
    categoria: "Bacteriana",
    gravidade: "Alta",
    principios: 3,
    icon: "💊",
    resumo: "Diarreia verde, apatia, queda de desempenho e inflamação articular.",
  },
  {
    id: "2",
    nome: "Micoplasmose",
    categoria: "Bacteriana",
    gravidade: "Média",
    principios: 2,
    icon: "🫁",
    resumo: "Respiração ruidosa, bico aberto e queda de rendimento.",
  },
  {
    id: "3",
    nome: "Cancro infeccioso",
    categoria: "Bacteriana",
    gravidade: "Média",
    principios: 3,
    icon: "🟡",
    resumo: "Placas orais, mau hálito e dificuldade para se alimentar.",
  },
  {
    id: "4",
    nome: "Tricomoníase (Gogo/Cancro)",
    categoria: "Protozoária",
    gravidade: "Alta",
    principios: 3,
    icon: "🔴",
    resumo: "Placas na garganta, salivação e perda de peso.",
  },
  {
    id: "5",
    nome: "Coccidiose",
    categoria: "Protozoária",
    gravidade: "Alta",
    principios: 3,
    icon: "🟡",
    resumo: "Fezes aquosas, desidratação e queda de imunidade.",
  },
  {
    id: "6",
    nome: "Verminoses (Ascarídeos / Capilárias)",
    categoria: "Parasita Interno",
    gravidade: "Média",
    principios: 1,
    icon: "🪱",
    resumo: "Perda de peso progressiva, fezes alteradas e baixa performance.",
  },
  {
    id: "7",
    nome: "Candidíase (Muguet/Sapinho)",
    categoria: "Fúngica",
    gravidade: "Média",
    principios: 2,
    icon: "🍄",
    resumo: "Placas brancas, dificuldade de deglutição e baixo apetite.",
  },
  {
    id: "8",
    nome: "New Castle (Paramixovirose)",
    categoria: "Viral",
    gravidade: "Crítica",
    principios: 2,
    icon: "🚨",
    resumo: "Torcicolo, paralisia e diarreia aquosa.",
  },
  {
    id: "9",
    nome: "Diftero-Vírola (Bouba)",
    categoria: "Viral",
    gravidade: "Alta",
    principios: 3,
    icon: "⚡",
    resumo: "Crostas na pele e lesões de mucosa oral.",
  },
];

export function Pombal({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<Tab>("doencas");
  const [filtro, setFiltro] = useState<"Todos" | Categoria>("Todos");
  const [busca, setBusca] = useState("");

  const filtradas = useMemo(() => {
    return DOENCAS.filter((d) => {
      const okCategoria = filtro === "Todos" || d.categoria === filtro;
      const okBusca =
        d.nome.toLowerCase().includes(busca.toLowerCase()) ||
        d.categoria.toLowerCase().includes(busca.toLowerCase()) ||
        d.resumo.toLowerCase().includes(busca.toLowerCase());

      return okCategoria && okBusca;
    });
  }, [filtro, busca]);

  const contagem = useMemo(() => {
    return {
      baixa: filtradas.filter((d) => d.gravidade === "Baixa").length,
      media: filtradas.filter((d) => d.gravidade === "Média").length,
      alta: filtradas.filter((d) => d.gravidade === "Alta").length,
      critica: filtradas.filter((d) => d.gravidade === "Crítica").length,
    };
  }, [filtradas]);

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300"
      >
        ← Voltar
      </button>

      <div>
        <h2 className="font-display text-[28px] font-bold tracking-tight">
          🩺 Guia Terapêutico
        </h2>
        <div className="text-[13px] text-mist-500">
          Doenças, princípios ativos e protocolos para pombos
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <TabButton active={tab === "doencas"} onClick={() => setTab("doencas")}>
          🩺 Doenças
        </TabButton>
        <TabButton active={tab === "recomendacoes"} onClick={() => setTab("recomendacoes")}>
          📋 Recomendações
        </TabButton>
        <TabButton active={tab === "buscar"} onClick={() => setTab("buscar")}>
          🔎 Buscar
        </TabButton>
      </div>

      {tab !== "recomendacoes" && (
        <>
          <div className="flex flex-wrap gap-2">
            {(["Todos", "Bacteriana", "Protozoária", "Parasita Interno", "Fúngica", "Viral"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFiltro(cat)}
                className={`rounded-full px-3 py-1.5 text-[11px] transition ${
                  filtro === cat
                    ? "bg-gold-400 font-semibold text-ink-950"
                    : "border border-ink-700 bg-ink-850 text-mist-300"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <StatLevel label="Baixa" value={contagem.baixa} color="text-ok" border="border-ok/30" bg="bg-ok/5" />
            <StatLevel label="Média" value={contagem.media} color="text-gold-300" border="border-gold-400/30" bg="bg-gold-400/5" />
            <StatLevel label="Alta" value={contagem.alta} color="text-warn" border="border-warn/30" bg="bg-warn/5" />
            <StatLevel label="Crítica" value={contagem.critica} color="text-bad" border="border-bad/30" bg="bg-bad/5" />
          </div>
        </>
      )}

      {tab === "doencas" && (
        <div className="space-y-3">
          {filtradas.map((d) => (
            <DoencaCard key={d.id} d={d} />
          ))}
        </div>
      )}

      {tab === "recomendacoes" && <Recomendacoes />}

      {tab === "buscar" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-ink-700 bg-ink-850 p-4">
            <label className="mb-2 block text-[11px] uppercase tracking-wider text-mist-500">
              Buscar doença, categoria ou sintoma
            </label>
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Ex: diarreia, viral, garganta..."
              className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-[14px] text-mist-100"
            />
          </div>

          <div className="space-y-3">
            {filtradas.map((d) => (
              <DoencaCard key={d.id} d={d} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DoencaCard({ d }: { d: Doenca }) {
  const border =
    d.gravidade === "Baixa"
      ? "border-l-ok"
      : d.gravidade === "Média"
        ? "border-l-gold-400"
        : d.gravidade === "Alta"
          ? "border-l-warn"
          : "border-l-bad";

  const badge =
    d.gravidade === "Baixa"
      ? "bg-ok/15 text-ok"
      : d.gravidade === "Média"
        ? "bg-gold-400/15 text-gold-300"
        : d.gravidade === "Alta"
          ? "bg-warn/15 text-warn"
          : "bg-bad/15 text-bad";

  return (
    <div className={`rounded-xl border border-ink-700 border-l-4 ${border} bg-ink-850 p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="font-display text-[16px] font-semibold text-mist-100">
            {d.icon} {d.nome}
          </div>
          <div className="mt-1 text-[11px] text-gold-300">{d.categoria}</div>
          <div className="mt-2 text-[12px] text-mist-400">{d.resumo}</div>
        </div>

        <div className="text-right">
          <span className={`rounded-full px-2 py-0.5 text-[10px] ${badge}`}>
            {d.gravidade}
          </span>
          <div className="mt-2 text-[11px] text-mist-500">
            {d.principios} princípio(s)
          </div>
        </div>
      </div>
    </div>
  );
}

function Recomendacoes() {
  const rows = [
    "⚠️ Vermifugação — atenção especial.",
    "💉 Após antibióticos: probióticos obrigatórios.",
    "🧴 Desinfecção de pombal 2x por semana.",
    "💧 Hidratação durante tratamentos.",
    "🥗 Evitar uso de ferro em protocolos sem necessidade.",
    "🗓️ Calendário de vacinação anual.",
  ];

  const ativos = [
    ["Ronidazol", "Protozoários", "3–5 mg/pomba"],
    ["Metronidazol", "Tricomonose", "20–25mg/pomba"],
    ["Toltrazuril", "Coccidiose", "1–2mg/pomba"],
    ["Levamisol", "Verminoses", "15–20mg/pomba"],
    ["Ivermectina", "Vermes / piolhos", "0,1mg/pomba"],
    ["Tilosina", "Micoplasma", "10–20mg/pomba"],
    ["Nistatina", "Candidíase", "10UI/kg"],
    ["Fluconazol", "Fungos", "5mg/pomba/dia"],
  ];

  return (
    <div className="space-y-4">
      {rows.map((r) => (
        <div key={r} className="rounded-xl border border-ink-700 bg-ink-850 p-4 text-[13px] text-mist-300">
          {r}
        </div>
      ))}

      <div className="rounded-xl border border-ink-700 bg-ink-850 p-4">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">
          ⚡ Referência Rápida de Princípios Ativos
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="text-left text-mist-500">
                <th className="pb-2">Princípio ativo</th>
                <th className="pb-2">Uso principal</th>
                <th className="pb-2">Dose</th>
              </tr>
            </thead>
            <tbody>
              {ativos.map((a) => (
                <tr key={a[0]} className="border-t border-ink-700">
                  <td className="py-2 text-mist-100">{a[0]}</td>
                  <td className="py-2 text-mist-400">{a[1]}</td>
                  <td className="py-2 text-gold-300">{a[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-2.5 text-[12.5px] transition ${
        active
          ? "bg-gold-400 font-semibold text-ink-950"
          : "border border-ink-700 bg-ink-850 text-mist-300"
      }`}
    >
      {children}
    </button>
  );
}

function StatLevel({
  label,
  value,
  color,
  border,
  bg,
}: {
  label: string;
  value: number;
  color: string;
  border: string;
  bg: string;
}) {
  return (
    <div className={`rounded-xl border ${border} ${bg} p-4`}>
      <div className={`text-[12px] ${color}`}>{label}</div>
      <div className={`mt-2 font-display text-[28px] font-bold ${color}`}>{value}</div>
    </div>
  );
}