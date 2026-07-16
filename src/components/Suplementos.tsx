import { useMemo, useState, type ReactNode } from "react";
import { useLocal, uid } from "../lib/useLocal";

type Tab =
  | "protocolo"
  | "calc"
  | "bioxan"
  | "aminomix"
  | "hemolitan"
  | "potenfort"
  | "custom";

type Categoria = "Velocidade" | "Meio Fundo" | "Fundo";

type DiaPlano = {
  id: string;
  dia: string;
  bioxan: string;
  aminomix: string;
  hemolitan: string;
  potenfort: string;
  obs: string;
};

type ProdutoExtra = {
  id: string;
  nome: string;
  dose: string;
  observacao: string;
};

const BASE_VELOCIDADE: DiaPlano[] = [
  { id: uid(), dia: "Domingo", bioxan: "2 ml/L", aminomix: "", hemolitan: "", potenfort: "", obs: "Recuperação pós-prova." },
  { id: uid(), dia: "Segunda", bioxan: "2 ml/L", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Bioxan + Aminomix leve." },
  { id: uid(), dia: "Terça", bioxan: "", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Aminomix recuperação muscular." },
  { id: uid(), dia: "Quarta", bioxan: "", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Continuidade da recuperação." },
  { id: uid(), dia: "Quinta", bioxan: "2 ml/L", aminomix: "1,5 g/L", hemolitan: "", potenfort: "1 ml/L", obs: "Carga pré-prova." },
  { id: uid(), dia: "Sexta", bioxan: "", aminomix: "", hemolitan: "", potenfort: "", obs: "Água limpa." },
  { id: uid(), dia: "Sábado", bioxan: "", aminomix: "", hemolitan: "", potenfort: "", obs: "Dia de prova, água limpa." },
];

const BASE_MEIO_FUNDO: DiaPlano[] = [
  { id: uid(), dia: "Domingo", bioxan: "2 ml/L", aminomix: "", hemolitan: "", potenfort: "", obs: "Recuperação pós-prova." },
  { id: uid(), dia: "Segunda", bioxan: "2 ml/L", aminomix: "1 g/L", hemolitan: "1 ml/L", potenfort: "", obs: "Recuperação ampliada." },
  { id: uid(), dia: "Terça", bioxan: "", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Aminomix pós-esforço." },
  { id: uid(), dia: "Quarta", bioxan: "", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Continuidade." },
  { id: uid(), dia: "Quinta", bioxan: "2 ml/L", aminomix: "1,5 g/L", hemolitan: "", potenfort: "1 ml/L", obs: "Início carga pré-prova." },
  { id: uid(), dia: "Sexta", bioxan: "2 ml/L", aminomix: "1,5 g/L", hemolitan: "", potenfort: "1 ml/L", obs: "Carga máxima antes da prova." },
  { id: uid(), dia: "Sábado", bioxan: "", aminomix: "", hemolitan: "", potenfort: "", obs: "Dia de prova, água limpa." },
];

const BASE_FUNDO: DiaPlano[] = [
  { id: uid(), dia: "Domingo", bioxan: "2 ml/L", aminomix: "", hemolitan: "2 ml/L", potenfort: "", obs: "Recuperação forte pós-prova." },
  { id: uid(), dia: "Segunda", bioxan: "2 ml/L", aminomix: "1 g/L", hemolitan: "1 ml/L", potenfort: "", obs: "Recuperação ampliada." },
  { id: uid(), dia: "Terça", bioxan: "", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Aminomix recuperação muscular." },
  { id: uid(), dia: "Quarta", bioxan: "", aminomix: "1 g/L", hemolitan: "", potenfort: "", obs: "Continuidade." },
  { id: uid(), dia: "Quinta", bioxan: "2 ml/L", aminomix: "1,5 g/L", hemolitan: "", potenfort: "1,5 ml/L", obs: "Início carga para prova." },
  { id: uid(), dia: "Sexta", bioxan: "2 ml/L", aminomix: "1,5 g/L", hemolitan: "", potenfort: "1,5 ml/L", obs: "Carga máxima antes da prova." },
  { id: uid(), dia: "Sábado", bioxan: "", aminomix: "", hemolitan: "", potenfort: "", obs: "Água limpa." },
];

export function Suplementos({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<Tab>("protocolo");
  const [cat, setCat] = useState<Categoria>("Velocidade");
  const [pombos, setPombos] = useState("30");

  const [extras, setExtras] = useLocal<ProdutoExtra[]>("pm.suplementos.extras", []);
  const [extraNome, setExtraNome] = useState("");
  const [extraDose, setExtraDose] = useState("");
  const [extraObs, setExtraObs] = useState("");

  const plano = useMemo(() => {
    if (cat === "Velocidade") return BASE_VELOCIDADE;
    if (cat === "Meio Fundo") return BASE_MEIO_FUNDO;
    return BASE_FUNDO;
  }, [cat]);

  const qtd = Number(pombos) || 0;
  const aguaEstimada = Math.max(1, Math.ceil(qtd / 10));

  const calc = {
    bioxanBase: `${(aguaEstimada * 2).toFixed(1)} ml`,
    bioxanCarga: `${(aguaEstimada * 3).toFixed(1)} ml`,
    aminomixBase: `${(aguaEstimada * 1).toFixed(1)} g`,
    aminomixCarga: `${(aguaEstimada * 1.5).toFixed(1)} g`,
    hemolitanBase: `${(aguaEstimada * 1).toFixed(1)} ml`,
    hemolitanForte: `${(aguaEstimada * 2).toFixed(1)} ml`,
    potenfortBase: `${(aguaEstimada * 1).toFixed(1)} ml`,
    potenfortCarga: `${(aguaEstimada * 1.5).toFixed(1)} ml`,
  };

  function addExtra() {
    if (!extraNome.trim()) return;
    setExtras((prev) => [
      ...prev,
      {
        id: uid(),
        nome: extraNome.trim(),
        dose: extraDose.trim(),
        observacao: extraObs.trim(),
      },
    ]);
    setExtraNome("");
    setExtraDose("");
    setExtraObs("");
  }

  function removeExtra(id: string) {
    setExtras((prev) => prev.filter((e) => e.id !== id));
  }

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
          💊 Bioxan + Aminomix + Hemolitan + Potenfort
        </h2>
        <div className="text-[13px] text-mist-500">
          Protocolo semanal, dosagem e princípios por categoria
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <TabBtn active={tab === "protocolo"} onClick={() => setTab("protocolo")}>📅 Protocolo Semanal</TabBtn>
        <TabBtn active={tab === "calc"} onClick={() => setTab("calc")}>🧮 Calculadora</TabBtn>
        <TabBtn active={tab === "bioxan"} onClick={() => setTab("bioxan")}>💉 Bioxan</TabBtn>
        <TabBtn active={tab === "aminomix"} onClick={() => setTab("aminomix")}>💪 Aminomix</TabBtn>
        <TabBtn active={tab === "hemolitan"} onClick={() => setTab("hemolitan")}>🩸 Hemolitan</TabBtn>
        <TabBtn active={tab === "potenfort"} onClick={() => setTab("potenfort")}>⚡ Potenfort</TabBtn>
        <TabBtn active={tab === "custom"} onClick={() => setTab("custom")}>➕ Personalizados</TabBtn>
      </div>

      {tab === "protocolo" && (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            {(["Velocidade", "Meio Fundo", "Fundo"] as Categoria[]).map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-lg px-3 py-2.5 text-[13px] transition ${
                  cat === c
                    ? "bg-gold-400 font-semibold text-ink-950"
                    : "border border-ink-700 bg-ink-850 text-mist-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {plano.map((d) => (
              <Card key={d.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-[16px] font-semibold text-mist-100">
                      {d.dia}
                    </div>
                    <div className="mt-1 text-[12px] text-mist-400">{d.obs}</div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 text-[11px]">
                    {d.bioxan && <Badge color="blue">💉 {d.bioxan}</Badge>}
                    {d.aminomix && <Badge color="green">💪 {d.aminomix}</Badge>}
                    {d.hemolitan && <Badge color="red">🩸 {d.hemolitan}</Badge>}
                    {d.potenfort && <Badge color="yellow">⚡ {d.potenfort}</Badge>}
                    {!d.bioxan && !d.aminomix && !d.hemolitan && !d.potenfort && (
                      <Badge color="gray">💧 água limpa</Badge>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-5">
            <div className="mb-3 text-[13px] font-semibold text-gold-300">
              📊 Resumo da Semana — {cat}
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <ResumoBox title="Bioxan" value={countDose(plano, "bioxan")} color="text-info" />
              <ResumoBox title="Aminomix" value={countDose(plano, "aminomix")} color="text-ok" />
              <ResumoBox title="Hemolitan" value={countDose(plano, "hemolitan")} color="text-bad" />
              <ResumoBox title="Potenfort" value={countDose(plano, "potenfort")} color="text-gold-300" />
            </div>
            <div className="mt-4 text-[12px] text-mist-500">
              ⚠ Água da cura: usar Bioxan, Aminomix, Hemolitan e Potenfort na mesma água somente se necessário e conforme sua rotina.
            </div>
          </Card>
        </div>
      )}

      {tab === "calc" && (
        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-3 text-[13px] font-semibold text-gold-300">
              🧮 Calculadora de Dosagem
            </div>

            <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-mist-500">
              Quantidade de pombos
            </label>
            <input
              value={pombos}
              onChange={(e) => setPombos(e.target.value)}
              className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-center font-display text-[24px] font-bold text-mist-100"
            />

            <div className="mt-2 text-[12px] text-mist-500">
              Água estimada: <span className="text-mist-100">{aguaEstimada} litro(s)</span>
            </div>
          </Card>

          <DoseCard
            title="💉 Bioxan"
            subtitle={`Para ${pombos} pombos`}
            rows={[
              ["Recuperação pós-prova", calc.bioxanBase],
              ["Manutenção semanal", calc.bioxanBase],
              ["Carga pré-prova", calc.bioxanCarga],
            ]}
            color="blue"
          />

          <DoseCard
            title="💪 Aminomix"
            subtitle={`Para ${pombos} pombos`}
            rows={[
              ["Recuperação muscular", calc.aminomixBase],
              ["Manutenção", calc.aminomixBase],
              ["Pós-prova e carga", calc.aminomixCarga],
            ]}
            color="green"
          />

          <DoseCard
            title="🩸 Hemolitan"
            subtitle={`Para ${pombos} pombos`}
            rows={[
              ["Apoio hematínico", calc.hemolitanBase],
              ["Recuperação forte", calc.hemolitanForte],
            ]}
            color="red"
          />

          <DoseCard
            title="⚡ Potenfort"
            subtitle={`Para ${pombos} pombos`}
            rows={[
              ["Energia base", calc.potenfortBase],
              ["Pré-prova/intensificação", calc.potenfortCarga],
            ]}
            color="yellow"
          />

          <Card className="p-4">
            <div className="text-[12px] text-gold-300">
              💡 Como calcular a água
            </div>
            <div className="mt-2 text-[12px] text-mist-400">
              Água estimada ≈ 1 litro para cada 10 pombos.
              Ajuste conforme clima, manejo e consumo real.
            </div>
          </Card>
        </div>
      )}

      {tab === "bioxan" && (
        <ProdutoView
          title="💉 Bioxan"
          subtitle="Antibiótico / apoio digestivo"
          pontos={[
            "Manutenção digestiva e suporte microbiológico.",
            "Pode ser usado em fases de recuperação.",
            "Aplicação mais comum em água de bebida.",
            "Avaliar rotina conforme condição do plantel.",
          ]}
          doseRows={[
            ["Recuperação pós-prova", "2 ml/L"],
            ["Manutenção semanal", "2 ml/L"],
            ["Carga pré-prova", "3 ml/L"],
          ]}
          alertas={[
            "Evitar misturas excessivas sem necessidade.",
            "Observar resposta individual do plantel.",
            "Manter água limpa e fresca.",
          ]}
          tone="blue"
        />
      )}

      {tab === "aminomix" && (
        <ProdutoView
          title="💪 Aminomix"
          subtitle="Aminoácidos / recuperação muscular"
          pontos={[
            "Recuperação muscular após esforço intenso.",
            "Útil em pré-prova e pós-prova.",
            "Favorece recuperação e suporte nutricional.",
            "Pode ser incluído em dias estratégicos.",
          ]}
          doseRows={[
            ["Recuperação", "1 g/L"],
            ["Manutenção", "1 g/L"],
            ["Carga pré-prova", "1,5 g/L"],
          ]}
          alertas={[
            "Ajustar conforme manejo nutricional.",
            "Observar aceitação da água.",
            "Evitar excessos desnecessários.",
          ]}
          tone="green"
        />
      )}

      {tab === "hemolitan" && (
        <ProdutoView
          title="🩸 Hemolitan"
          subtitle="Fortalecimento / apoio hematínico"
          pontos={[
            "Apoio hematínico em fases de maior desgaste.",
            "Útil após provas longas e em recuperação.",
            "Pode contribuir para suporte geral.",
          ]}
          doseRows={[
            ["Uso base", "1 ml/L"],
            ["Recuperação forte", "2 ml/L"],
          ]}
          alertas={[
            "Não usar sem critério por longos períodos.",
            "Ajustar conforme recuperação do plantel.",
          ]}
          tone="red"
        />
      )}

      {tab === "potenfort" && (
        <ProdutoView
          title="⚡ Potenfort"
          subtitle="Energia / tônico"
          pontos={[
            "Tônico energético em fases de intensificação.",
            "Pode ser usado em carga pré-prova.",
            "Suporte em dias estratégicos de esforço.",
          ]}
          doseRows={[
            ["Energia base", "1 ml/L"],
            ["Pré-prova", "1,5 ml/L"],
          ]}
          alertas={[
            "Evitar excesso em aves já muito excitadas.",
            "Usar conforme rotina do criador.",
          ]}
          tone="yellow"
        />
      )}

      {tab === "custom" && (
        <div className="space-y-4">
          <Card className="p-5">
            <div className="mb-3 text-[13px] font-semibold text-gold-300">
              ➕ Adicionar produto livre
            </div>

            <div className="space-y-4">
              <Field label="Nome do produto">
                <input
                  value={extraNome}
                  onChange={(e) => setExtraNome(e.target.value)}
                  className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
                />
              </Field>

              <Field label="Dose">
                <input
                  value={extraDose}
                  onChange={(e) => setExtraDose(e.target.value)}
                  placeholder="Ex: 2ml/L ou 1g/L"
                  className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
                />
              </Field>

              <Field label="Observação">
                <textarea
                  rows={4}
                  value={extraObs}
                  onChange={(e) => setExtraObs(e.target.value)}
                  className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
                />
              </Field>

              <button
                onClick={addExtra}
                className="rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 hover:bg-gold-300"
              >
                Salvar produto
              </button>
            </div>
          </Card>

          <div className="space-y-3">
            {extras.map((e) => (
              <Card key={e.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-[16px] font-semibold text-mist-100">
                      {e.nome}
                    </div>
                    <div className="mt-1 text-[12px] text-gold-300">{e.dose}</div>
                    <div className="mt-2 text-[12px] text-mist-400">{e.observacao}</div>
                  </div>

                  <button
                    onClick={() => removeExtra(e.id)}
                    className="rounded-md bg-bad/10 px-2 py-1 text-[12px] text-bad hover:bg-bad/20"
                  >
                    ×
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TabBtn({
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
      className={`rounded-lg px-3 py-2.5 text-[12px] transition ${
        active
          ? "bg-gold-400 font-semibold text-ink-950"
          : "border border-ink-700 bg-ink-850 text-mist-300"
      }`}
    >
      {children}
    </button>
  );
}

function Badge({
  children,
  color,
}: {
  children: ReactNode;
  color: "blue" | "green" | "red" | "yellow" | "gray";
}) {
  const styles = {
    blue: "bg-info/15 text-info",
    green: "bg-ok/15 text-ok",
    red: "bg-bad/15 text-bad",
    yellow: "bg-gold-400/15 text-gold-300",
    gray: "bg-ink-800 text-mist-400",
  };

  return (
    <span className={`rounded-full px-2 py-1 ${styles[color]}`}>
      {children}
    </span>
  );
}

function ResumoBox({
  title,
  value,
  color,
}: {
  title: string;
  value: string;
  color: string;
}) {
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900/60 p-4 text-center">
      <div className="text-[11px] uppercase tracking-wider text-mist-500">{title}</div>
      <div className={`mt-2 font-display text-[24px] font-bold ${color}`}>{value}</div>
    </div>
  );
}

function DoseCard({
  title,
  subtitle,
  rows,
  color,
}: {
  title: string;
  subtitle: string;
  rows: [string, string][];
  color: "blue" | "green" | "red" | "yellow";
}) {
  const tone = {
    blue: "border-info/40 bg-info/5",
    green: "border-ok/40 bg-ok/5",
    red: "border-bad/40 bg-bad/5",
    yellow: "border-gold-400/40 bg-gold-400/5",
  }[color];

  return (
    <Card className={`p-5 ${tone}`}>
      <div className="text-[13px] font-semibold text-mist-100">{title}</div>
      <div className="mt-1 text-[12px] text-mist-500">{subtitle}</div>

      <div className="mt-4 space-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between rounded-lg bg-ink-900/60 px-3 py-2">
            <span className="text-[12px] text-mist-300">{label}</span>
            <span className="font-display text-[16px] font-bold text-mist-100">{value}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function ProdutoView({
  title,
  subtitle,
  pontos,
  doseRows,
  alertas,
  tone,
}: {
  title: string;
  subtitle: string;
  pontos: string[];
  doseRows: [string, string][];
  alertas: string[];
  tone: "blue" | "green" | "red" | "yellow";
}) {
  const boxTone = {
    blue: "border-info/40 bg-info/5",
    green: "border-ok/40 bg-ok/5",
    red: "border-bad/40 bg-bad/5",
    yellow: "border-gold-400/40 bg-gold-400/5",
  }[tone];

  return (
    <div className="space-y-4">
      <Card className={`p-5 ${boxTone}`}>
        <div className="font-display text-[20px] font-bold text-mist-100">{title}</div>
        <div className="mt-1 text-[13px] text-mist-400">{subtitle}</div>

        <ul className="mt-4 space-y-2 text-[12px] text-mist-300">
          {pontos.map((p) => (
            <li key={p}>• {p}</li>
          ))}
        </ul>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📋 Protocolo por fase</div>
        <div className="space-y-2">
          {doseRows.map(([fase, dose]) => (
            <div key={fase} className="flex items-center justify-between rounded-lg bg-ink-900/60 px-3 py-2">
              <span className="text-[12px] text-mist-300">{fase}</span>
              <span className="font-display text-[16px] font-bold text-gold-300">{dose}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">⚠ Alertas</div>
        <ul className="space-y-2 text-[12px] text-mist-400">
          {alertas.map((a) => (
            <li key={a}>• {a}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function countDose(plano: DiaPlano[], key: keyof Pick<DiaPlano, "bioxan" | "aminomix" | "hemolitan" | "potenfort">) {
  return `${plano.filter((p) => p[key]).length} dia(s)/semana`;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-mist-500">
        {label}
      </span>
      {children}
    </label>
  );
}