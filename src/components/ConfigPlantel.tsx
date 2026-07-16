import { useState } from "react";
import { useLocal } from "../lib/useLocal";

type Cond = "Magro" | "Ideal" | "Pesado";
const COND_ADJ: Record<Cond, number> = { Magro: -5, Ideal: 0, Pesado: 5 };
const MIX_BASE = { Velocidade: 10, "Meio Fundo": 20, Fundo: 23 } as const;

export function ConfigPlantel({ onBack }: { onBack: () => void }) {
  const [consumo, setConsumo] = useLocal<number>("pm.cfg.consumo", 32);
  const [pombos, setPombos] = useLocal<number>("pm.cfg.pombos", 70);
  const [cond, setCond] = useLocal<Cond>("pm.cfg.cond", "Ideal");
  const [custom, setCustom] = useState(false);
  const [saved, setSaved] = useState(false);

  const presets = [25, 28, 30, 32, 35];

  function protocolo(mixPctBase: number) {
    const mixPct = Math.max(0, Math.min(100, mixPctBase - COND_ADJ[cond]));
    const mix = +(consumo * mixPct / 100).toFixed(1);
    const sem = +(consumo - mix).toFixed(1);
    return { sem, mix, total: consumo };
  }
  const prot = {
    Velocidade: protocolo(MIX_BASE.Velocidade),
    "Meio Fundo": protocolo(MIX_BASE["Meio Fundo"]),
    Fundo: protocolo(MIX_BASE.Fundo),
  };

  function save() { setSaved(true); window.setTimeout(() => setSaved(false), 1800); }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in">
        <h2 className="font-display text-[26px] font-bold tracking-tight">⚙ Configuração do Plantel</h2>
        <div className="text-[13px] text-mist-500">Configure o consumo base — todos os protocolos recalculam automaticamente</div>
      </div>

      {/* Consumo */}
      <Card>
        <Title>🔥 Consumo médio por pombo/dia</Title>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {presets.map((p) => (
            <button key={p} onClick={() => { setConsumo(p); setCustom(false); }}
              className={`rounded-lg px-3 py-2.5 text-[14px] font-medium transition ${consumo === p && !custom ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>
              {p}g
            </button>
          ))}
        </div>
        <button onClick={() => setCustom(true)}
          className={`mt-2 w-full rounded-lg px-3 py-2.5 text-[13px] transition ${custom ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>
          ✎ Personalizado
        </button>
        {custom && (
          <input type="number" min={0} value={consumo} onChange={(e) => setConsumo(Number(e.target.value) || 0)}
            className="focus-ring mt-2 w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-center font-mono text-[18px] text-mist-100" />
        )}
        <div className="mt-2 rounded-lg border border-gold-400/40 bg-gold-400/5 px-3 py-2 text-[12.5px] text-gold-300">
          Consumo configurado: {consumo}g por pombo/dia
        </div>
      </Card>

      {/* Qtd pombos */}
      <Card>
        <Title>🐦 Quantidade de pombos</Title>
        <input type="number" min={0} value={pombos} onChange={(e) => setPombos(Number(e.target.value) || 0)}
          className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-4 text-center font-display text-[28px] font-bold text-mist-100" />
      </Card>

      {/* Condição corporal */}
      <Card>
        <Title>📊 Condição Corporal</Title>
        <div className="space-y-2">
          {(["Magro", "Ideal", "Pesado"] as Cond[]).map((c) => (
            <button key={c} onClick={() => setCond(c)}
              className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition ${cond === c ? (c === "Ideal" ? "border-ok bg-ok/10" : c === "Magro" ? "border-info bg-info/10" : "border-warn bg-warn/10") : "border-ink-700 bg-ink-900 hover:border-ink-600"}`}>
              <span className={`flex h-5 w-5 items-center justify-center rounded ${cond === c ? (c === "Ideal" ? "bg-ok text-ink-950" : c === "Magro" ? "bg-info text-ink-950" : "bg-warn text-ink-950") : "bg-ink-800"}`}>
                {cond === c && <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </span>
              <div>
                <div className="text-[13.5px] font-semibold text-mist-100">{c}</div>
                <div className="text-[11px] text-mist-500">{c === "Magro" ? "-5% sementes" : c === "Ideal" ? "Sem ajuste" : "+5% sementes"}</div>
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Protocolo */}
      <Card>
        <Title>❤ Protocolo — Últimos 7 dias (carga energética)</Title>
        <ul className="divide-y divide-ink-700">
          {(["Velocidade", "Meio Fundo", "Fundo"] as const).map((k) => (
            <li key={k} className="flex items-center justify-between py-2.5 text-[13px]">
              <span className="text-mist-100">{k}</span>
              <span className="font-mono text-[12px] text-gold-300">
                {prot[k].sem}g sementes + {prot[k].mix}g mix = {prot[k].total.toFixed(1)}g
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <button onClick={save} className="sheen relative w-full overflow-hidden rounded-xl bg-gold-400 px-4 py-3.5 text-[14px] font-semibold text-ink-950 transition hover:bg-gold-300">
        {saved ? "✓ Configuração salva" : "💾 Salvar Configuração"}
      </button>

      <footer className="pt-6 text-center text-[11px] text-mist-700">NutriPombos Pro © 2026 · v2.1 · API Clima: Real · 24 módulos</footer>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">{children}</div>;
}
function Title({ children }: { children: React.ReactNode }) {
  return <div className="mb-3 text-[13px] font-semibold text-gold-300">{children}</div>;
}
