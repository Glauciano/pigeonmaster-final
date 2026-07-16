import { useMemo, useState } from "react";

type Cat = "Velocidade" | "Meio Fundo" | "Fundo";
type Cond = "Magro" | "Ideal" | "Pesado";
const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;
const DIAS_FULL = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const PRESETS = [22, 25, 30, 32, 35];
const MIX_ADJ = [-6, -4, -2, -1, 0, 1, 2, 4, 6];
const MIX_BASE: Record<Cat, number> = { "Velocidade": 17, "Meio Fundo": 20, "Fundo": 23 };
const COND_ADJ: Record<Cond, number> = { Magro: 5, Ideal: 0, Pesado: -5 };

export function Plantel({ onBack }: { onBack: () => void }) {
  const [cat, setCat] = useState<Cat>("Velocidade");
  const [dia, setDia] = useState(4); // Qui
  const [base, setBase] = useState(30);
  const [cond, setCond] = useState<Cond>("Ideal");
  const [mixAdj, setMixAdj] = useState(0);
  const [pombos, setPombos] = useState(20);
  const [tab, setTab] = useState<"dia" | "semana">("dia");

  const calc = useMemo(() => {
    const consumo = base + COND_ADJ[cond];
    const mixPct = Math.max(0, Math.min(100, MIX_BASE[cat] + mixAdj));
    const mixFinal = Math.round((consumo * mixPct) / 100);
    const sementes = consumo - mixFinal;
    return {
      consumo, mixPct, mixFinal, sementes,
      sementesN: sementes * pombos,
      mixN: mixFinal * pombos,
      totalN: consumo * pombos,
    };
  }, [cat, base, cond, mixAdj, pombos]);

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in">
        <h2 className="font-display text-[26px] font-bold tracking-tight">📊 Calculadora do Plantel</h2>
        <div className="text-[13px] text-mist-500">Calcule sementes por categoria, dia e plantel</div>
      </div>

      {/* Configuração */}
      <Card>
        <Title>⚙ Configuração</Title>

        <Label>★ Categoria</Label>
        <div className="grid gap-2 sm:grid-cols-3">
          {(["Velocidade", "Meio Fundo", "Fundo"] as Cat[]).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-3 py-2.5 text-[13px] font-medium transition ${cat === c ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>{c}</button>
          ))}
        </div>

        <Label>📅 Dia da semana</Label>
        <div className="grid grid-cols-7 gap-1.5">
          {DIAS.map((d, i) => (
            <button key={d} onClick={() => setDia(i)} className={`rounded-md px-2 py-2 text-[12px] font-medium transition ${dia === i ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>{d}</button>
          ))}
        </div>

        <div className="my-3 rounded-md bg-gradient-to-r from-gold-400/20 via-info/20 to-ok/20 px-3 py-1.5 text-[12px] text-mist-300">
          🧬 Campanha 2026 — VIP
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>⚖ g/d por pombo</Label>
            <input type="number" min={0} value={base} onChange={(e) => setBase(Number(e.target.value) || 0)}
              className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-center font-display text-[22px] font-bold text-mist-100" />
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {PRESETS.map((p) => (
                <button key={p} onClick={() => setBase(p)} className={`rounded-md py-1.5 text-[12px] font-mono transition ${base === p ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>{p}</button>
              ))}
            </div>
          </div>
          <div>
            <Label>🔥 Consumo (g/dia)</Label>
            <div className="rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-center font-display text-[22px] font-bold text-mist-100">{calc.consumo}</div>
            <div className="mt-2">
              <Label>🐦 Pombos no plantel</Label>
              <input type="number" min={1} value={pombos} onChange={(e) => setPombos(Number(e.target.value) || 1)}
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-center font-mono text-[14px] text-mist-100" />
            </div>
          </div>
        </div>

        <Label>📐 Condição corporal</Label>
        <div className="grid gap-2 sm:grid-cols-3">
          {(["Magro", "Ideal", "Pesado"] as Cond[]).map((c) => (
            <button key={c} onClick={() => setCond(c)} className={`rounded-lg border px-3 py-2.5 text-[12.5px] transition ${cond === c ? (c === "Ideal" ? "border-ok bg-ok/15 text-ok" : c === "Magro" ? "border-info bg-info/15 text-info" : "border-warn bg-warn/15 text-warn") : "border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>
              {c === "Magro" ? "📉" : c === "Ideal" ? "✅" : "📈"} {c}
              <span className="block text-[10.5px] opacity-70">{c === "Magro" ? "+5g/semana" : c === "Ideal" ? "neutro" : "-5g/semana"}</span>
            </button>
          ))}
        </div>

        <Label>🎚 Mix final (ajuste volume por categoria)</Label>
        <div className="flex flex-wrap gap-1.5">
          {MIX_ADJ.map((a) => (
            <button key={a} onClick={() => setMixAdj(a)} className={`rounded-md px-2.5 py-1.5 font-mono text-[12px] transition ${mixAdj === a ? "bg-[#b794f6] text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>{a === 0 ? "0" : a > 0 ? `+${a}g` : `${a}g`}</button>
          ))}
        </div>
      </Card>

      {/* Quantidades */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="reveal in rounded-xl border border-gold-400/40 bg-ink-850 p-4">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-gold-300">Quant. 1 pombo</div>
          <Row k="Sementes" v={`${calc.sementes}g`} />
          <Row k="Mix final" v={`${calc.mixFinal}g`} />
          <Row k="Total" v={`${calc.consumo.toFixed(1)}g`} strong />
        </div>
        <div className="reveal in rounded-xl border border-info/40 bg-ink-850 p-4">
          <div className="text-[12px] font-semibold uppercase tracking-wider text-info">Para {pombos} pombos</div>
          <Row k="Sementes" v={`${calc.sementesN}g`} c="text-info" />
          <Row k="Mix final" v={`${calc.mixN}g`} c="text-info" />
          <Row k="Total (dia)" v={`${(calc.totalN / 1000).toFixed(2)}kg`} c="text-info" strong />
        </div>
      </div>

      {/* Proporção */}
      <Card>
        <div className="mb-2 flex items-center justify-between text-[12px] text-mist-300">
          <span>Proporção sementes × Mix final</span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-ink-700">
          <div className="h-full bg-gold-400" style={{ width: `${100 - calc.mixPct}%` }} />
          <div className="h-full bg-[#b794f6]" style={{ width: `${calc.mixPct}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11.5px]">
          <span className="text-gold-300">◆ Sementes {100 - calc.mixPct}%</span>
          <span className="text-[#b794f6]">◆ Mix {calc.mixPct}%</span>
        </div>
      </Card>

      {/* Tabs */}
      <div className="grid gap-2 sm:grid-cols-2">
        <button onClick={() => setTab("dia")} className={`rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition ${tab === "dia" ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-850 text-mist-300 hover:text-mist-100"}`}>📅 Resumo do Dia</button>
        <button onClick={() => setTab("semana")} className={`rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition ${tab === "semana" ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-850 text-mist-300 hover:text-mist-100"}`}>📆 Semana Completa</button>
      </div>

      {tab === "dia" ? (
        <Card>
          <div className="mb-2 text-[13px] font-semibold text-gold-300">📍 Resumo — {DIAS_FULL[dia]}</div>
          <ul className="space-y-1.5 text-[13px]">
            <Bullet k="Categoria" v={cat} />
            <Bullet k="Consumo base" v={`${base}g/pombo`} />
            <Bullet k="Condição" v={`${cond} (${COND_ADJ[cond] >= 0 ? "+" : ""}${COND_ADJ[cond]}g de ajuste)`} />
            <Bullet k="Sementes/pombo" v={`${calc.sementes}g`} />
            <Bullet k="Mix final/pombo" v={`${calc.mixFinal}g`} />
            <Bullet k="Total/pombo" v={`${calc.consumo.toFixed(1)}g`} />
            <Bullet k={`Total plantel (${pombos} pombos)`} v={`${(calc.totalN / 1000).toFixed(2)}kg`} c="text-gold-300" />
          </ul>
        </Card>
      ) : (
        <Card>
          <div className="mb-2 text-[13px] font-semibold text-gold-300">📆 Semana Completa — {cat}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-mist-500">
                  <th className="py-1.5">Dia</th><th className="py-1.5 text-right">Sementes</th><th className="py-1.5 text-right">Mix</th><th className="py-1.5 text-right">Total</th><th className="py-1.5 text-right">Plantel</th>
                </tr>
              </thead>
              <tbody>
                {DIAS_FULL.map((d, i) => (
                  <tr key={d} className={`border-t border-ink-700 ${i === dia ? "bg-gold-400/10" : ""}`}>
                    <td className="py-2 text-mist-100">{d}</td>
                    <td className="py-2 text-right font-mono text-gold-300">{calc.sementesN}g</td>
                    <td className="py-2 text-right font-mono text-[#b794f6]">{calc.mixN}g</td>
                    <td className="py-2 text-right font-mono text-mist-300">{calc.totalN}g</td>
                    <td className="py-2 text-right font-mono text-mist-300">{(calc.totalN / 1000).toFixed(2)}kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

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
function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1.5 mt-3 text-[11px] uppercase tracking-wider text-mist-500">{children}</div>;
}
function Row({ k, v, strong, c }: { k: string; v: string; strong?: boolean; c?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ink-700/60 py-2 text-[13px] last:border-0">
      <span className="text-mist-500">{k}</span>
      <span className={`font-mono ${strong ? "font-display text-[16px] font-bold" : "text-[14px]"} ${c ?? "text-gold-300"}`}>{v}</span>
    </div>
  );
}
function Bullet({ k, v, c }: { k: string; v: string; c?: string }) {
  return (
    <li className="flex flex-wrap items-baseline gap-2">
      <span className="text-gold-300">▸</span>
      <span className="font-semibold text-mist-100">{k}:</span>
      <span className={c ?? "text-mist-300"}>{v}</span>
    </li>
  );
}
