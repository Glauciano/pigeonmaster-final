import { useState } from "react";
import { useLocal, uid } from "../lib/useLocal";

type Indice = { id: string; nome: string; icon: string; desc: string; valor: number; cor: string };
type Prova = { id: string; cidade: string; uf: string; quando: string; lugar: string; vel: number };
type Rec = { id: string; ok: boolean; titulo: string; desc: string };
type Perf = {
  prob: number; cond: string;
  vitorias: number; podios: number; velMedia: number;
  indices: Indice[];
  provas: Prova[];
  recs: Rec[];
};

const DEF: Perf = {
  prob: 55, cond: "Boa condição",
  vitorias: 1, podios: 3, velMedia: 1250,
  indices: [
    { id: uid(), nome: "Forma física", icon: "🏆", desc: "Baseado nos resultados recentes", valor: 88, cor: "#f5b50a" },
    { id: uid(), nome: "Recuperação", icon: "💎", desc: "Consistência em distâncias progressivas", valor: 82, cor: "#4f9dff" },
    { id: uid(), nome: "Nutrição", icon: "⚡", desc: "Baseado no estoque disponível", valor: 0, cor: "#3ecf8e" },
    { id: uid(), nome: "Treinamento", icon: "🏅", desc: "Conclusões em ritmo", valor: 30, cor: "#b794f6" },
    { id: uid(), nome: "Motivação", icon: "❤️", desc: "Vital e saúde geral", valor: 75, cor: "#ec4899" },
  ],
  provas: [
    { id: uid(), cidade: "Uberaba", uf: "MG", quando: "Hoje 3", lugar: "2°", vel: 1100 },
    { id: uid(), cidade: "Jardinópolis", uf: "SP", quando: "Hoje", lugar: "1°", vel: 1320 },
    { id: uid(), cidade: "Crambeíbas", uf: "SP", quando: "Hoje", lugar: "3°", vel: 1250 },
  ],
  recs: [
    { id: uid(), ok: true, titulo: "Suprir ração", desc: "Aumentar para 3–4 colheres de ração" },
    { id: uid(), ok: true, titulo: "Descanso", desc: "Ajustar descanso para próxima soltura" },
    { id: uid(), ok: false, titulo: "Treinamento com pouca distância semanal", desc: "" },
  ],
};

export function Performance({ onBack }: { onBack: () => void }) {
  const [p, setP] = useLocal<Perf>("pm.perf", DEF);
  const [edit, setEdit] = useState(false);

  function set<K extends keyof Perf>(k: K, v: Perf[K]) { setP((prev) => ({ ...prev, [k]: v })); }
  function setIndice(id: string, valor: number) { setP((prev) => ({ ...prev, indices: prev.indices.map((x) => (x.id === id ? { ...x, valor } : x)) })); }
  function addProva() { setP((prev) => ({ ...prev, provas: [...prev.provas, { id: uid(), cidade: "Nova", uf: "SP", quando: "Hoje", lugar: "1°", vel: 1000 }] })); }
  function delProva(id: string) { setP((prev) => ({ ...prev, provas: prev.provas.filter((x) => x.id !== id) })); }
  function updProva(id: string, patch: Partial<Prova>) { setP((prev) => ({ ...prev, provas: prev.provas.map((x) => (x.id === id ? { ...x, ...patch } : x)) })); }
  function addRec() { setP((prev) => ({ ...prev, recs: [...prev.recs, { id: uid(), ok: true, titulo: "Nova recomendação", desc: "" }] })); }
  function delRec(id: string) { setP((prev) => ({ ...prev, recs: prev.recs.filter((x) => x.id !== id) })); }
  function updRec(id: string, patch: Partial<Rec>) { setP((prev) => ({ ...prev, recs: prev.recs.map((x) => (x.id === id ? { ...x, ...patch } : x)) })); }

  const barColor = p.prob >= 70 ? "#3ecf8e" : p.prob >= 40 ? "#f5b50a" : "#f56c6c";

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[24px]">⚡</span>
          <div>
            <h2 className="font-display text-[26px] font-bold tracking-tight">Centro de Performance</h2>
            <div className="text-[13px] text-mist-500">Análise e probabilidades de resultados</div>
          </div>
        </div>
        <button onClick={() => setEdit((e) => !e)} className={`rounded-md border px-3 py-1.5 text-[12px] transition ${edit ? "border-gold-400 bg-gold-400 text-ink-950" : "border-ink-700 bg-ink-850 text-mist-300 hover:text-mist-100"}`}>
          {edit ? "✓ Editando" : "✎ Editar"}
        </button>
      </div>

      {/* Probabilidade */}
      <div className="reveal in rounded-xl border border-gold-400/40 bg-gradient-to-br from-ink-800 to-ink-900 p-5 text-center">
        <div className="text-[11px] uppercase tracking-[0.18em] text-mist-500">Probabilidade de bom resultado</div>
        {edit ? (
          <input type="number" min={0} max={100} value={p.prob} onChange={(e) => set("prob", Number(e.target.value) || 0)}
            className="focus-ring mx-auto mt-2 w-40 rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-center font-display text-[40px] font-bold text-gold-300" />
        ) : (
          <div className="mt-1 font-display text-[54px] font-bold leading-none text-gold-300">{p.prob}%</div>
        )}
        <div className="mt-1 text-[13px] text-ok">✅ {p.cond}</div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-ink-700">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${p.prob}%`, background: barColor }} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon="🏆" label="Vitórias" value={p.vitorias} edit={edit} onChange={(v) => set("vitorias", v)} />
        <StatCard icon="🏅" label="Pódios" value={p.podios} edit={edit} onChange={(v) => set("podios", v)} />
        <StatCard icon="⚡" label="Vel. média" value={p.velMedia} suffix="m/min" edit={edit} onChange={(v) => set("velMedia", v)} />
      </div>

      {/* Índices */}
      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📊 Índices Detalhados</div>
        <ul className="space-y-3">
          {p.indices.map((i) => (
            <li key={i.id}>
              <div className="mb-1 flex items-start justify-between gap-3">
                <div>
                  <div className="text-[13.5px] font-semibold" style={{ color: i.cor }}>{i.icon} {i.nome}</div>
                  <div className="text-[11px] text-mist-500">{i.desc}</div>
                </div>
                {edit ? (
                  <input type="number" min={0} max={100} value={i.valor} onChange={(e) => setIndice(i.id, Number(e.target.value) || 0)}
                    className="focus-ring w-20 rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-right font-mono text-[14px] font-bold" style={{ color: i.cor }} />
                ) : (
                  <div className="font-display text-[18px] font-bold" style={{ color: i.cor }}>{i.valor}%</div>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${i.valor}%`, background: i.cor }} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Últimas provas */}
      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[13px] font-semibold text-gold-300">🏁 Últimas Provas</div>
          {edit && <button onClick={addProva} className="rounded-md border border-gold-400/40 bg-gold-400/10 px-2 py-1 text-[11.5px] text-gold-300 hover:bg-gold-400/20">+ Prova</button>}
        </div>
        <ul className="space-y-2.5">
          {p.provas.map((pr) => {
            const max = 1500;
            const pct = Math.min(100, (pr.vel / max) * 100);
            const color = pr.vel >= 1300 ? "#f5b50a" : pr.vel >= 1100 ? "#3ecf8e" : "#f56c6c";
            return (
              <li key={pr.id} className="group">
                {edit ? (
                  <div className="grid grid-cols-[1fr_60px_60px_80px_32px] gap-1.5">
                    <input value={pr.cidade} onChange={(e) => updProva(pr.id, { cidade: e.target.value })} className="focus-ring rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[12.5px] text-mist-100" />
                    <input value={pr.uf} onChange={(e) => updProva(pr.id, { uf: e.target.value })} className="focus-ring rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[12.5px] text-mist-100" />
                    <input value={pr.lugar} onChange={(e) => updProva(pr.id, { lugar: e.target.value })} className="focus-ring rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[12.5px] text-mist-100" />
                    <input type="number" value={pr.vel} onChange={(e) => updProva(pr.id, { vel: Number(e.target.value) || 0 })} className="focus-ring rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-right font-mono text-[12.5px] text-mist-100" />
                    <button onClick={() => delProva(pr.id)} className="rounded-md bg-bad/15 text-bad hover:bg-bad/25">×</button>
                  </div>
                ) : (
                  <>
                    <div className="mb-1 flex items-center justify-between text-[13px]">
                      <span className="text-mist-100">{pr.cidade} {pr.uf} — {pr.quando}</span>
                      <span className="font-mono" style={{ color }}>{pr.lugar} — {pr.vel}m/min</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} /></div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Recomendações */}
      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[13px] font-semibold text-gold-300">💡 Recomendações</div>
          {edit && <button onClick={addRec} className="rounded-md border border-gold-400/40 bg-gold-400/10 px-2 py-1 text-[11.5px] text-gold-300 hover:bg-gold-400/20">+ Rec</button>}
        </div>
        <ul className="space-y-2">
          {p.recs.map((r) => (
            <li key={r.id} className="flex items-start gap-2 text-[13px]">
              {edit ? (
                <>
                  <button onClick={() => updRec(r.id, { ok: !r.ok })} className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[11px] ${r.ok ? "bg-ok/15 text-ok" : "bg-warn/15 text-warn"}`}>{r.ok ? "✓" : "⚠"}</button>
                  <input value={r.titulo} onChange={(e) => updRec(r.id, { titulo: e.target.value })} className="focus-ring flex-1 rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[12.5px] text-mist-100" />
                  <input value={r.desc} onChange={(e) => updRec(r.id, { desc: e.target.value })} placeholder="Descrição" className="focus-ring flex-1 rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[12.5px] text-mist-100" />
                  <button onClick={() => delRec(r.id)} className="rounded-md bg-bad/15 px-2 text-bad hover:bg-bad/25">×</button>
                </>
              ) : (
                <>
                  <span className={r.ok ? "text-ok" : "text-warn"}>{r.ok ? "✓" : "⚠"}</span>
                  <span>
                    <span className="font-semibold text-mist-100">{r.titulo}</span>
                    {r.desc && <span className="text-mist-500"> — {r.desc}</span>}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      <footer className="pt-6 text-center text-[11px] text-mist-700">NutriPombos Pro © 2026 · v2.1 · API Clima: Real · 24 módulos</footer>
    </div>
  );
}

function StatCard({ icon, label, value, suffix, edit, onChange }: { icon: string; label: string; value: number; suffix?: string; edit: boolean; onChange: (v: number) => void }) {
  return (
    <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-3 text-center">
      <div className="text-[18px]">{icon}</div>
      <div className="text-[10.5px] uppercase tracking-wider text-mist-500">{label}</div>
      {edit ? (
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)}
          className="focus-ring mx-auto mt-0.5 w-20 rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-center font-display text-[18px] font-bold text-gold-300" />
      ) : (
        <div className="mt-0.5 font-display text-[20px] font-bold text-gold-300">{value.toLocaleString("pt-BR")}{suffix ? <span className="ml-1 text-[11px] text-mist-500">{suffix}</span> : null}</div>
      )}
    </div>
  );
}
