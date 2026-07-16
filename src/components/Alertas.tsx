import { useEffect, useMemo, useState } from "react";
import { useLocal, uid } from "../lib/useLocal";

type Tab = "hoje" | "semana" | "prev";
type HojeItem = { id: string; h: string; icon: string; t: string; d: string };
type SemanaItem = { id: string; icon: string; t: string };
type PrevItem = { id: string; icon: string; t: string; d: string; p: string; c: "ok" | "gold" | "bad" };

const HOJE_DEF: HojeItem[] = [
  { id: uid(), h: "06:00", icon: "🏠", t: "Abrir o pombal!", d: "Solte os pombos para voo matinal." },
  { id: uid(), h: "06:30", icon: "🌾", t: "Alimentação matinal", d: "Siga sua receita conforme protocolo." },
  { id: uid(), h: "07:00", icon: "💧", t: "Trocar água", d: "Água fresca, lavar bebedouros." },
  { id: uid(), h: "08:00", icon: "👁️", t: "Observar o plantel!", d: "Verificar saúde, fezes, apetite." },
  { id: uid(), h: "10:00", icon: "🏃", t: "Treino (se programado)", d: "Observar conforme plano semanal." },
  { id: uid(), h: "12:00", icon: "💊", t: "Suplementos", d: "Minerais ou fito-fort. conforme protocolo." },
  { id: uid(), h: "16:00", icon: "🌾", t: "Alimentação da tarde", d: "Reforço antes do sol de tarde." },
  { id: uid(), h: "17:00", icon: "🛁", t: "Banho (ter/qui/sáb)", d: "Verificar se é dia de banho." },
  { id: uid(), h: "18:00", icon: "🔒", t: "Fechar o pombal!", d: "Recolher aves e fechar." },
  { id: uid(), h: "18:30", icon: "📝", t: "Registrar o dia", d: "Anotar observações no app." },
];
const SEMANA_DEF: SemanaItem[] = [
  { id: uid(), icon: "🛁", t: "Banho (ter/qui/sáb)" },
  { id: uid(), icon: "🧹", t: "Limpeza do pombal (2x)" },
  { id: uid(), icon: "💊", t: "Suplementos conforme protocolo" },
  { id: uid(), icon: "🏃", t: "Treinos programados" },
  { id: uid(), icon: "⚖️", t: "Verificação de peso" },
  { id: uid(), icon: "📝", t: "Atualizar registro no app" },
  { id: uid(), icon: "🌾", t: "Verificar estoque de grãos" },
  { id: uid(), icon: "💊", t: "Verificar validade medicamentos" },
];
const PREV_DEF: PrevItem[] = [
  { id: uid(), icon: "🧴", t: "Banho com vinagre", d: "Anticoccídio, higiene das penas.", p: "Semanal", c: "ok" },
  { id: uid(), icon: "🧹", t: "Limpeza do pombal", d: "Tábuas e superfícies.", p: "Semanal", c: "ok" },
  { id: uid(), icon: "💊", t: "Vermifugação", d: "Ivermectina ou similar.", p: "1/mês", c: "gold" },
  { id: uid(), icon: "🧪", t: "Exame de fezes", d: "Coccidiose, capilária.", p: "Mensal", c: "gold" },
  { id: uid(), icon: "💉", t: "Vacina Paramixovirose", d: "Obrigatória, reforço anual.", p: "Anual", c: "bad" },
  { id: uid(), icon: "💉", t: "Vacina Bouba Aviária", d: "Reforço anual.", p: "Anual", c: "bad" },
];

function toMin(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function Alertas({ onBack }: { onBack: () => void }) {
  const [now, setNow] = useState(() => new Date());
  const [tab, setTab] = useState<Tab>("hoje");
  const [hoje, setHoje] = useLocal<HojeItem[]>("pm.alertas.hoje", HOJE_DEF);
  const [semana, setSemana] = useLocal<SemanaItem[]>("pm.alertas.semana", SEMANA_DEF);
  const [prev, setPrev] = useLocal<PrevItem[]>("pm.alertas.prev", PREV_DEF);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const hojeSorted = useMemo(() => [...hoje].sort((a, b) => toMin(a.h) - toMin(b.h)), [hoje]);
  const proxima = useMemo(() => {
    const p = hojeSorted.find((x) => toMin(x.h) > nowMin);
    return p ?? { ...hojeSorted[0], tomorrow: true };
  }, [hojeSorted, nowMin]);

  const diaSemana = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  const horaStr = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in flex items-center gap-2">
        <span className="text-[24px]">🔔</span>
        <h2 className="font-display text-[26px] font-bold tracking-tight">Central de Alertas</h2>
        <span className="ml-auto rounded-full border border-ok/40 bg-ok/10 px-2 py-0.5 text-[10.5px] text-ok">✎ editável</span>
      </div>

      <div className="reveal in flex items-center justify-between rounded-xl border border-gold-400/50 bg-gradient-to-br from-ink-800 to-ink-900 p-5">
        <div>
          <div className="font-display text-[44px] font-bold leading-none text-gold-300 tabular-nums">{horaStr}</div>
          <div className="mt-1 text-[12px] capitalize text-mist-500">{diaSemana}</div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-bad/20 px-2.5 py-1 text-[11.5px] font-semibold text-bad">🔔 1 alarme</span>
      </div>

      <div className="reveal in rounded-xl border border-info/40 bg-info/5 p-4">
        <div className="text-[10.5px] font-semibold uppercase tracking-wider text-info">⏰ Próxima tarefa</div>
        <div className="mt-1 flex items-center gap-2 font-display text-[17px] font-bold text-mist-100"><span>{proxima.icon}</span> {proxima.t}</div>
        <div className="text-[12px] text-mist-500">{proxima.d}</div>
        <div className="mt-2 inline-flex items-center gap-1 text-[12px] text-gold-300">⏰ {proxima.h}{"tomorrow" in proxima && proxima.tomorrow && <span className="text-mist-700">· amanhã</span>}</div>
      </div>

      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-4">
        <div className="mb-1 text-[12.5px] font-semibold text-warn">⚠ Alarmes Ativos</div>
        <div className="text-[12.5px] text-mist-300">🔔 06:00 solte pela manhã</div>
      </div>

      <div className="reveal in grid grid-cols-3 gap-2">
        {([
          { id: "hoje" as Tab, label: "📅 Hoje" },
          { id: "semana" as Tab, label: "📆 Semana" },
          { id: "prev" as Tab, label: "🛡 Preventivo" },
        ]).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-2.5 text-[13px] font-medium transition ${tab === t.id ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-850 text-mist-300 hover:text-mist-100"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "hoje" && (
        <>
          <button onClick={() => { const id = uid(); setHoje((l) => [...l, { id, h: "08:00", icon: "🔔", t: "Nova tarefa", d: "" }]); setEditId(id); }}
            className="reveal in w-full rounded-lg border border-dashed border-gold-400/40 bg-gold-400/5 px-3 py-2 text-[12.5px] text-gold-300 hover:bg-gold-400/10">+ Adicionar tarefa</button>
          <ul className="space-y-2">
            {hojeSorted.map((x, i) => (
              <li key={x.id} className={`reveal in rounded-xl border bg-ink-850 p-3.5 transition ${toMin(x.h) <= nowMin ? "border-ink-700 opacity-60" : "border-ink-700"}`} style={{ animationDelay: `${i * 30}ms` }}>
                {editId === x.id ? (
                  <HojeForm value={x}
                    onSave={(v) => { setHoje((l) => l.map((y) => (y.id === x.id ? v : y))); setEditId(null); }}
                    onCancel={() => setEditId(null)}
                    onRemove={() => { setHoje((l) => l.filter((y) => y.id !== x.id)); setEditId(null); }} />
                ) : (
                  <ViewRow
                    icon={x.icon}
                    title={x.t}
                    desc={x.d}
                    right={<span className="font-mono text-[12px] text-mist-300">{x.h}</span>}
                    onEdit={() => setEditId(x.id)} />
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === "semana" && (
        <>
          <button onClick={() => { const id = uid(); setSemana((l) => [...l, { id, icon: "🔔", t: "Nova tarefa semanal" }]); setEditId(id); }}
            className="reveal in w-full rounded-lg border border-dashed border-gold-400/40 bg-gold-400/5 px-3 py-2 text-[12.5px] text-gold-300 hover:bg-gold-400/10">+ Adicionar tarefa semanal</button>
          <ul className="space-y-2">
            {semana.map((x, i) => (
              <li key={x.id} className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-3.5" style={{ animationDelay: `${i * 30}ms` }}>
                {editId === x.id ? (
                  <SemanaForm value={x}
                    onSave={(v) => { setSemana((l) => l.map((y) => (y.id === x.id ? v : y))); setEditId(null); }}
                    onCancel={() => setEditId(null)}
                    onRemove={() => { setSemana((l) => l.filter((y) => y.id !== x.id)); setEditId(null); }} />
                ) : (
                  <ViewRow icon={x.icon} title={x.t} onEdit={() => setEditId(x.id)} />
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === "prev" && (
        <>
          <button onClick={() => { const id = uid(); setPrev((l) => [...l, { id, icon: "💊", t: "Novo preventivo", d: "", p: "Mensal", c: "gold" }]); setEditId(id); }}
            className="reveal in w-full rounded-lg border border-dashed border-gold-400/40 bg-gold-400/5 px-3 py-2 text-[12.5px] text-gold-300 hover:bg-gold-400/10">+ Adicionar preventivo</button>
          <ul className="space-y-2">
            {prev.map((x, i) => (
              <li key={x.id} className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-3.5" style={{ animationDelay: `${i * 30}ms` }}>
                {editId === x.id ? (
                  <PrevForm value={x}
                    onSave={(v) => { setPrev((l) => l.map((y) => (y.id === x.id ? v : y))); setEditId(null); }}
                    onCancel={() => setEditId(null)}
                    onRemove={() => { setPrev((l) => l.filter((y) => y.id !== x.id)); setEditId(null); }} />
                ) : (
                  <ViewRow
                    icon={x.icon}
                    title={x.t}
                    desc={x.d}
                    right={<span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${x.c === "ok" ? "bg-ok/15 text-ok" : x.c === "gold" ? "bg-gold-400/15 text-gold-300" : "bg-bad/15 text-bad"}`}>{x.p}</span>}
                    onEdit={() => setEditId(x.id)} />
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <button className="reveal in flex w-full items-center justify-center gap-2 rounded-lg border border-ink-700 bg-ink-850 px-4 py-3 text-[13px] text-mist-300 transition hover:text-mist-100">
        ✅ Marcar todos como marcados
      </button>

      <footer className="pt-6 text-center text-[11px] text-mist-700">NutriPombos Pro © 2026 · v2.1 · API Clima: Real · 24 módulos</footer>
    </div>
  );
}

/* ---------- row & forms ---------- */
function ViewRow({ icon, title, desc, right, onEdit }: { icon: string; title: string; desc?: string; right?: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="group flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-[18px]">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-semibold text-mist-100">{title}</div>
        {desc && <div className="truncate text-[11.5px] text-mist-500">{desc}</div>}
      </div>
      {right}
      <button onClick={onEdit} title="Editar" className="rounded-md p-1.5 text-mist-700 opacity-0 transition hover:bg-gold-400/15 hover:text-gold-300 group-hover:opacity-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </button>
    </div>
  );
}

function BtnRow({ onSave, onCancel, onRemove }: { onSave: () => void; onCancel: () => void; onRemove: () => void }) {
  return (
    <div className="mt-3 flex items-center gap-2">
      <button onClick={onSave} className="rounded-md bg-gold-400 px-3 py-1.5 text-[12px] font-semibold text-ink-950 hover:bg-gold-300">Salvar</button>
      <button onClick={onCancel} className="rounded-md border border-ink-700 bg-ink-900 px-3 py-1.5 text-[12px] text-mist-300 hover:text-mist-100">Cancelar</button>
      <button onClick={onRemove} className="ml-auto rounded-md border border-bad/40 bg-bad/10 px-3 py-1.5 text-[12px] text-bad hover:bg-bad/20">🗑 Remover</button>
    </div>
  );
}

function HojeForm({ value, onSave, onCancel, onRemove }: { value: HojeItem; onSave: (v: HojeItem) => void; onCancel: () => void; onRemove: () => void }) {
  const [v, setV] = useState(value);
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[80px_80px_1fr] gap-2">
        <Inp label="Emoji" value={v.icon} onChange={(icon) => setV({ ...v, icon })} />
        <Inp label="Hora" value={v.h} onChange={(h) => setV({ ...v, h })} type="time" />
        <Inp label="Título" value={v.t} onChange={(t) => setV({ ...v, t })} />
      </div>
      <Inp label="Descrição" value={v.d} onChange={(d) => setV({ ...v, d })} />
      <BtnRow onSave={() => onSave(v)} onCancel={onCancel} onRemove={onRemove} />
    </div>
  );
}
function SemanaForm({ value, onSave, onCancel, onRemove }: { value: SemanaItem; onSave: (v: SemanaItem) => void; onCancel: () => void; onRemove: () => void }) {
  const [v, setV] = useState(value);
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[80px_1fr] gap-2">
        <Inp label="Emoji" value={v.icon} onChange={(icon) => setV({ ...v, icon })} />
        <Inp label="Tarefa" value={v.t} onChange={(t) => setV({ ...v, t })} />
      </div>
      <BtnRow onSave={() => onSave(v)} onCancel={onCancel} onRemove={onRemove} />
    </div>
  );
}
function PrevForm({ value, onSave, onCancel, onRemove }: { value: PrevItem; onSave: (v: PrevItem) => void; onCancel: () => void; onRemove: () => void }) {
  const [v, setV] = useState(value);
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[80px_1fr_140px] gap-2">
        <Inp label="Emoji" value={v.icon} onChange={(icon) => setV({ ...v, icon })} />
        <Inp label="Título" value={v.t} onChange={(t) => setV({ ...v, t })} />
        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Frequência</label>
          <select value={v.p} onChange={(e) => setV({ ...v, p: e.target.value, c: e.target.value === "Anual" ? "bad" : e.target.value === "Semanal" ? "ok" : "gold" })}
            className="focus-ring w-full rounded-md border border-ink-700 bg-ink-900 px-2 py-1.5 text-[12.5px] text-mist-100 [color-scheme:dark]">
            <option>Semanal</option><option>1/mês</option><option>Mensal</option><option>Anual</option>
          </select>
        </div>
      </div>
      <Inp label="Descrição" value={v.d} onChange={(d) => setV({ ...v, d })} />
      <BtnRow onSave={() => onSave(v)} onCancel={onCancel} onRemove={onRemove} />
    </div>
  );
}

function Inp({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="focus-ring w-full rounded-md border border-ink-700 bg-ink-900 px-2 py-1.5 text-[12.5px] text-mist-100" />
    </label>
  );
}
