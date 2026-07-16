import { useMemo, useState, type ReactNode } from "react";
import { useLocal, uid } from "../lib/useLocal";

type TipoMov = "entrada" | "saida";

type Movimento = {
  id: string;
  data: string;
  descricao: string;
  valor: number;
  tipo: TipoMov;
  categoria: string;
};

const DEF: Movimento[] = [
  {
    id: uid(),
    data: "2025-02-02",
    descricao: "Inscrição 2026",
    valor: 320,
    tipo: "saida",
    categoria: "Inscrições",
  },
  {
    id: uid(),
    data: "2025-01-26",
    descricao: "1º lugar Etapa 2",
    valor: 1200,
    tipo: "entrada",
    categoria: "Premiação",
  },
  {
    id: uid(),
    data: "2025-01-05",
    descricao: "Compra milho/trigo",
    valor: 580,
    tipo: "saida",
    categoria: "Grãos",
  },
];

export function Financeiro({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useLocal<Movimento[]>("pm.financeiro", DEF);
  const [showForm, setShowForm] = useState(false);

  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("0");
  const [tipo, setTipo] = useState<TipoMov>("saida");
  const [categoria, setCategoria] = useState("");

  const resumo = useMemo(() => {
    const entradas = items.filter((i) => i.tipo === "entrada").reduce((acc, i) => acc + i.valor, 0);
    const saidas = items.filter((i) => i.tipo === "saida").reduce((acc, i) => acc + i.valor, 0);

    return {
      entradas,
      saidas,
      saldo: entradas - saidas,
    };
  }, [items]);

  function resetForm() {
    setData(new Date().toISOString().slice(0, 10));
    setDescricao("");
    setValor("0");
    setTipo("saida");
    setCategoria("");
  }

  function salvar() {
    const valorNum = Number(valor);
    if (!descricao.trim() || !valorNum) return;

    const novo: Movimento = {
      id: uid(),
      data,
      descricao: descricao.trim(),
      valor: valorNum,
      tipo,
      categoria: categoria.trim() || (tipo === "entrada" ? "Entrada" : "Saída"),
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
          <h2 className="font-display text-[28px] font-bold tracking-tight">💰 Financeiro</h2>
          <div className="text-[13px] text-mist-500">Controle de gastos</div>
        </div>

        <button
          onClick={() => setShowForm((s) => !s)}
          className="rounded-lg bg-gold-400 px-4 py-2 text-[13px] font-semibold text-ink-950 hover:bg-gold-300"
        >
          + Movimento
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Entradas" value={`R$${resumo.entradas.toFixed(0)}`} color="text-ok" />
        <StatCard label="Saídas" value={`R$${resumo.saidas.toFixed(0)}`} color="text-bad" />
        <StatCard label="Saldo" value={`R$${resumo.saldo.toFixed(0)}`} color={resumo.saldo >= 0 ? "text-ok" : "text-bad"} />
      </div>

      {showForm && (
        <Card className="p-5">
          <div className="space-y-4">
            <Field label="Data">
              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100 [color-scheme:dark]"
              />
            </Field>

            <Field label="Descrição">
              <input
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Compra milho"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <Field label="Valor (R$)">
              <input
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <Field label="Categoria">
              <input
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Ex: Grãos"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
              />
            </Field>

            <Field label="Tipo">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTipo("entrada")}
                  className={`rounded-lg px-3 py-3 text-[14px] transition ${
                    tipo === "entrada"
                      ? "bg-ink-900 text-mist-100"
                      : "border border-ink-700 bg-ink-850 text-mist-300"
                  }`}
                >
                  Entrada
                </button>
                <button
                  type="button"
                  onClick={() => setTipo("saida")}
                  className={`rounded-lg px-3 py-3 text-[14px] transition ${
                    tipo === "saida"
                      ? "bg-[#ff7272] text-ink-950"
                      : "border border-ink-700 bg-ink-850 text-mist-300"
                  }`}
                >
                  Saída
                </button>
              </div>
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

      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between border-b border-ink-700 px-1 py-3">
            <div>
              <div className="font-display text-[16px] font-semibold text-mist-100">{item.descricao}</div>
              <div className="text-[11px] text-mist-500">{item.data} · {item.categoria}</div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`font-display text-[20px] font-bold ${item.tipo === "entrada" ? "text-ok" : "text-bad"}`}>
                {item.tipo === "entrada" ? "+" : "-"}R${item.valor.toFixed(0)}
              </div>

              <button
                onClick={() => remove(item.id)}
                className="rounded-md bg-bad/10 px-2 py-1 text-[12px] text-bad hover:bg-bad/20"
              >
                ×
              </button>
            </div>
          </div>
        ))}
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

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <Card className="p-5 text-center">
      <div className="text-[11px] uppercase tracking-wider text-mist-500">{label}</div>
      <div className={`mt-2 font-display text-[30px] font-bold ${color}`}>{value}</div>
    </Card>
  );
}