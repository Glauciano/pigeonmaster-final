import { useMemo, useState, type ReactNode } from "react";
import { useLocal, uid } from "../lib/useLocal";

type FlightItem = {
  id: string;
  competicao: string;
  data: string;
  distancia: number;
  colocacao: number;
  velocidade: number;
};

const DEF: FlightItem[] = [
  {
    id: uid(),
    competicao: "Uberaba MG — Etapa 5",
    data: "2026-07-06",
    distancia: 333,
    colocacao: 2,
    velocidade: 1180,
  },
  {
    id: uid(),
    competicao: "Jardinópolis SP — Etapa 2",
    data: "2026-05-15",
    distancia: 174,
    colocacao: 1,
    velocidade: 1320,
  },
  {
    id: uid(),
    competicao: "Cravinhos SP — Etapa 1",
    data: "2026-05-07",
    distancia: 144,
    colocacao: 3,
    velocidade: 1250,
  },
];

export function Flights({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useLocal<FlightItem[]>("pm.flights.history", DEF);
  const [showForm, setShowForm] = useState(false);

  const [competicao, setCompeticao] = useState("");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [distancia, setDistancia] = useState("300");
  const [colocacao, setColocacao] = useState("1");
  const [velocidade, setVelocidade] = useState("1200");

  const ordered = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.colocacao !== b.colocacao) return a.colocacao - b.colocacao;
      return b.velocidade - a.velocidade;
    });
  }, [items]);

  function resetForm() {
    setCompeticao("");
    setData(new Date().toISOString().slice(0, 10));
    setDistancia("300");
    setColocacao("1");
    setVelocidade("1200");
  }

  function salvar() {
    if (!competicao.trim()) return;

    const novo: FlightItem = {
      id: uid(),
      competicao: competicao.trim(),
      data,
      distancia: Number(distancia) || 0,
      colocacao: Number(colocacao) || 0,
      velocidade: Number(velocidade) || 0,
    };

    setItems((prev) => [novo, ...prev]);
    resetForm();
    setShowForm(false);
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300">
        ← Voltar
      </button>

      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-bold tracking-tight">
            📜 Histórico de Provas
          </h2>
          <div className="text-[13px] text-mist-500">
            {items.length} provas
          </div>
        </div>

        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-lg bg-gold-400 px-4 py-2 text-[13px] font-semibold text-ink-950 hover:bg-gold-300"
        >
          + Prova
        </button>
      </div>

      {showForm && (
        <Card className="p-5">
          <div className="mb-4 text-[13px] font-semibold text-gold-300">
            + Registrar Prova
          </div>

          <div className="space-y-4">
            <Field label="Competição">
              <input
                value={competicao}
                onChange={(e) => setCompeticao(e.target.value)}
                placeholder="Ex: Cravinhos SP"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <Field label="Data">
              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100 [color-scheme:dark]"
              />
            </Field>

            <Field label="Distância (km)">
              <input
                value={distancia}
                onChange={(e) => setDistancia(e.target.value)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <Field label="Colocação">
              <input
                value={colocacao}
                onChange={(e) => setColocacao(e.target.value)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <Field label="Velocidade (m/min)">
              <input
                value={velocidade}
                onChange={(e) => setVelocidade(e.target.value)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <div className="grid grid-cols-[1fr_2fr] gap-3">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="rounded-lg border border-ink-700 bg-ink-850 px-4 py-3 text-[14px] text-mist-300"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={salvar}
                className="rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 hover:bg-gold-300"
              >
                💾 Salvar
              </button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {ordered.map((item) => {
          const bar =
            item.colocacao === 1 ? "bg-gold-400" :
            item.colocacao === 2 ? "bg-ok" :
            item.colocacao === 3 ? "bg-ok" :
            "bg-info";

          const width =
            item.colocacao === 1 ? "85%" :
            item.colocacao === 2 ? "76%" :
            item.colocacao === 3 ? "67%" :
            "50%";

          return (
            <Card key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-display text-[18px] font-semibold text-mist-100">
                    {item.competicao}
                  </div>
                  <div className="mt-1 text-[12px] text-mist-500">
                    {item.data} · {item.distancia}km · {item.velocidade}m/min
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="font-display text-[30px] font-bold text-gold-300">
                    {item.colocacao}º
                  </div>
                  <button
                    onClick={() => remove(item.id)}
                    className="rounded-md bg-bad/10 px-2 py-1 text-[12px] text-bad hover:bg-bad/20"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-700">
                <div className={`h-full ${bar}`} style={{ width }} />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-ink-700 bg-ink-850 ${className}`}>{children}</div>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-mist-500">{label}</span>
      {children}
    </label>
  );
}