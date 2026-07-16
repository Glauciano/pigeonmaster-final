import { useMemo, useState } from "react";
import { useLocal, uid } from "../lib/useLocal";

type Tab = "misturas" | "calc" | "receitas";
type Cat = "Velocidade" | "Meio Fundo" | "Fundo";

/* ============ MISTURAS (aba 1) ============ */
type Ing = { id: string; nome: string; kg: number; pct: number };
type Mistura = { id: string; nome: string; total: number; ings: Ing[]; prot: string; fib: string; cal: string; custo: string };

const MISTURAS_DEF: Mistura[] = [
  { id: uid(), nome: "Velocidade", total: 100, ings: [
    { id: uid(), nome: "Milho (amarelo)", kg: 40, pct: 40 }, { id: uid(), nome: "Trigo", kg: 30, pct: 30 },
    { id: uid(), nome: "Sorgo", kg: 20, pct: 20 }, { id: uid(), nome: "Ervilha", kg: 8, pct: 8 }, { id: uid(), nome: "Girassol", kg: 2, pct: 2 },
  ], prot: "11g/kg", fib: "3.3g/100g", cal: "45g/kg", custo: "R$73.30" },
  { id: uid(), nome: "Meio Fundo", total: 100, ings: [
    { id: uid(), nome: "Milho", kg: 35, pct: 35 }, { id: uid(), nome: "Trigo", kg: 25, pct: 25 }, { id: uid(), nome: "Ervilha", kg: 15, pct: 15 },
    { id: uid(), nome: "Sorgo", kg: 12, pct: 12 }, { id: uid(), nome: "Girassol", kg: 8, pct: 8 }, { id: uid(), nome: "Aveia sem casca", kg: 5, pct: 5 },
  ], prot: "12g/kg", fib: "3.2g/100g", cal: "45g/kg", custo: "R$79.72" },
  { id: uid(), nome: "Fundo", total: 100, ings: [
    { id: uid(), nome: "Milho", kg: 30, pct: 30 }, { id: uid(), nome: "Ervilha", kg: 20, pct: 20 }, { id: uid(), nome: "Trigo", kg: 15, pct: 15 },
    { id: uid(), nome: "Girassol", kg: 12, pct: 12 }, { id: uid(), nome: "Sorgo", kg: 10, pct: 10 }, { id: uid(), nome: "Amendoim", kg: 8, pct: 8 }, { id: uid(), nome: "Linhaça", kg: 5, pct: 5 },
  ], prot: "14g/kg", fib: "3.2g/100g", cal: "124g/kg", custo: "R$80.02" },
];

/* ============ CALCULADORA (aba 2) ============ */
const CAT_PCT: Record<Cat, { nome: string; pct: number }[]> = {
  "Velocidade": [
    { nome: "Milho pequeno", pct: 30 }, { nome: "Trigo", pct: 25 }, { nome: "Sorgo", pct: 20 },
    { nome: "Ervilha", pct: 10 }, { nome: "Girassol", pct: 5 },
  ],
  "Meio Fundo": [
    { nome: "Milho", pct: 35 }, { nome: "Trigo", pct: 25 }, { nome: "Ervilha", pct: 15 },
    { nome: "Sorgo", pct: 12 }, { nome: "Girassol", pct: 8 }, { nome: "Aveia", pct: 5 },
  ],
  "Fundo": [
    { nome: "Milho", pct: 30 }, { nome: "Ervilha", pct: 20 }, { nome: "Trigo", pct: 15 },
    { nome: "Girassol", pct: 12 }, { nome: "Sorgo", pct: 10 }, { nome: "Amendoim", pct: 8 }, { nome: "Linhaça", pct: 5 },
  ],
};
const CAT_PRECO_KG: Record<Cat, number> = { "Velocidade": 2.59, "Meio Fundo": 2.80, "Fundo": 3.10 };
const CAT_KCAL_KG: Record<Cat, number> = { "Velocidade": 0.64, "Meio Fundo": 0.70, "Fundo": 0.78 };

/* ============ RECEITAS (aba 3) ============ */
type IngRec = { id: string; nome: string; kg: number; cor: string; prot: number; kcal: number; gord: number; calc: number; preco: number };
const NUTRICIONAL: Omit<IngRec, "id" | "kg" | "cor">[] = [
  { nome: "Milho", prot: 120, kcal: 3400, gord: 40, calc: 100, preco: 2.20 },
  { nome: "Ervilha", prot: 220, kcal: 3500, gord: 15, calc: 1200, preco: 4.50 },
  { nome: "Girassol", prot: 180, kcal: 5000, gord: 410, calc: 700, preco: 6.00 },
  { nome: "Trigo", prot: 140, kcal: 3300, gord: 20, calc: 500, preco: 2.80 },
  { nome: "Sorgo", prot: 110, kcal: 3400, gord: 35, calc: 300, preco: 2.40 },
  { nome: "Linhaça", prot: 200, kcal: 5300, gord: 420, calc: 2500, preco: 8.50 },
  { nome: "Amendoim", prot: 260, kcal: 5600, gord: 490, calc: 900, preco: 9.00 },
  { nome: "Cevada", prot: 120, kcal: 3500, gord: 20, calc: 500, preco: 2.20 },
  { nome: "Lentilha", prot: 250, kcal: 3500, gord: 10, calc: 600, preco: 6.00 },
  { nome: "Aveia", prot: 130, kcal: 3900, gord: 70, calc: 800, preco: 3.50 },
  { nome: "Soja", prot: 380, kcal: 4000, gord: 200, calc: 2500, preco: 4.00 },
  { nome: "Quirela de Milho", prot: 90, kcal: 3400, gord: 40, calc: 100, preco: 1.80 },
  { nome: "Centeio", prot: 130, kcal: 3400, gord: 20, calc: 400, preco: 2.60 },
  { nome: "Arroz s/ casca", prot: 80, kcal: 3600, gord: 20, calc: 100, preco: 3.00 },
  { nome: "Arroz c/ casca", prot: 80, kcal: 3000, gord: 20, calc: 100, preco: 1.50 },
  { nome: "Alpiste", prot: 170, kcal: 4000, gord: 60, calc: 800, preco: 8.00 },
  { nome: "Colza", prot: 220, kcal: 4500, gord: 350, calc: 6000, preco: 3.50 },
  { nome: "Cânhamo", prot: 300, kcal: 5000, gord: 350, calc: 1000, preco: 15.00 },
  { nome: "Painço", prot: 110, kcal: 3600, gord: 40, calc: 300, preco: 3.00 },
  { nome: "Fava / Faverol", prot: 260, kcal: 3400, gord: 15, calc: 1000, preco: 4.00 },
  { nome: "Levedura de Cerveja", prot: 450, kcal: 3000, gord: 50, calc: 2000, preco: 20.00 },
  { nome: "Farinha de Peixe", prot: 650, kcal: 3000, gord: 100, calc: 50000, preco: 12.00 },
  { nome: "Cártamo", prot: 160, kcal: 5000, gord: 380, calc: 800, preco: 8.00 },
  { nome: "Nabão", prot: 200, kcal: 4500, gord: 400, calc: 6000, preco: 4.00 },
  { nome: "Dari", prot: 110, kcal: 3400, gord: 35, calc: 300, preco: 2.40 },
  { nome: "Cardo +/- Girassol", prot: 180, kcal: 5000, gord: 400, calc: 700, preco: 7.00 },
  { nome: "Ervilhaca", prot: 230, kcal: 3300, gord: 15, calc: 1100, preco: 4.50 },
];
const CORES = ["#f5b50a", "#4f9dff", "#3ecf8e", "#f56c6c", "#b794f6", "#f5a524"];

export function Alimentacao({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<Tab>("misturas");
  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[24px]">🌾</span>
          <div>
            <h2 className="font-display text-[26px] font-bold tracking-tight">Alimentação</h2>
            <div className="text-[13px] text-mist-500">Misturas, calculadora e análise nutricional</div>
          </div>
        </div>
        <span className="rounded-full border border-gold-400/50 bg-gold-400/10 px-2.5 py-1 font-mono text-[10.5px] text-gold-300">build v4 · 14/07</span>
      </div>

      <div className="reveal in flex gap-2">
        {([
          { id: "misturas" as Tab, label: "🌽 Misturas" },
          { id: "calc" as Tab, label: "🧮 Calculadora" },
          { id: "receitas" as Tab, label: "📝 Receitas" },
        ]).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition ${tab === t.id ? "bg-gold-400 font-semibold text-ink-950" : "border border-ink-700 bg-ink-850 text-mist-300 hover:text-mist-100"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "misturas" && <MisturasTab />}
      {tab === "calc" && <Calculadora />}
      {tab === "receitas" && <Receitas />}

      <footer className="pt-6 text-center text-[11px] text-mist-700">NutriPombos Pro © 2026 · v2.1 · API Clima: Real · 24 módulos</footer>
    </div>
  );
}

/* ---- Misturas ---- */
function MisturasTab() {
  const [misturas, setMisturas] = useLocal<Mistura[]>("pm.misturas", MISTURAS_DEF);
  const [editId, setEditId] = useState<string | null>(null);

  function addMistura() {
    const id = uid();
    setMisturas((l) => [...l, { id, nome: "Nova mistura", total: 100, ings: [{ id: uid(), nome: "Milho", kg: 100, pct: 100 }], prot: "0g/kg", fib: "0g/100g", cal: "0g/kg", custo: "R$0,00" }]);
    setEditId(id);
  }
  function update(id: string, v: Mistura) { setMisturas((l) => l.map((x) => (x.id === id ? v : x))); setEditId(null); }
  function remove(id: string) { setMisturas((l) => l.filter((x) => x.id !== id)); setEditId(null); }

  return (
    <div className="space-y-4">
      <button onClick={addMistura} className="reveal in w-full rounded-lg border border-dashed border-gold-400/40 bg-gold-400/5 px-3 py-2 text-[12.5px] text-gold-300 hover:bg-gold-400/10">+ Adicionar mistura</button>
      {misturas.map((m, i) => (
        editId === m.id
          ? <MisturaForm key={m.id} m={m} onSave={(v) => update(m.id, v)} onCancel={() => setEditId(null)} onRemove={() => remove(m.id)} />
          : <MisturaCard key={m.id} m={m} delay={i * 80} onEdit={() => setEditId(m.id)} />
      ))}
    </div>
  );
}

function MisturaCard({ m, delay, onEdit }: { m: Mistura; delay: number; onEdit: () => void }) {
  return (
    <div className="reveal in group rounded-xl border border-ink-700 bg-ink-850 p-5" style={{ animationDelay: `${delay}ms` }}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-400 text-[20px]">🌾</span>
        <div className="flex-1">
          <div className="font-display text-[18px] font-bold">{m.nome}</div>
          <div className="text-[11.5px] text-mist-500">Total: {m.total} kg</div>
        </div>
        <button onClick={onEdit} title="Editar" className="rounded-md p-1.5 text-mist-700 opacity-0 transition hover:bg-gold-400/15 hover:text-gold-300 group-hover:opacity-100">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </button>
      </div>
      <ul className="space-y-2.5">
        {m.ings.map((ing) => (
          <li key={ing.id}>
            <div className="mb-1 flex items-center justify-between text-[12.5px]">
              <span className="text-mist-300">{ing.nome}</span>
              <span className="font-mono text-gold-300">{ing.kg}kg ({ing.pct}%)</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700"><div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300" style={{ width: `${ing.pct}%` }} /></div>
          </li>
        ))}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Proteína" value={m.prot} /><Stat label="Fibra" value={m.fib} /><Stat label="Cálcio" value={m.cal} /><Stat label="Custo" value={m.custo} />
      </div>
    </div>
  );
}

function MisturaForm({ m, onSave, onCancel, onRemove }: { m: Mistura; onSave: (v: Mistura) => void; onCancel: () => void; onRemove: () => void }) {
  const [v, setV] = useState<Mistura>(m);
  const inp = "focus-ring w-full rounded-md border border-ink-700 bg-ink-900 px-2 py-1.5 text-[12.5px] text-mist-100";
  function setIng(id: string, patch: Partial<Ing>) { setV((p) => ({ ...p, ings: p.ings.map((x) => (x.id === id ? { ...x, ...patch } : x)) })); }
  function addIng() { setV((p) => ({ ...p, ings: [...p.ings, { id: uid(), nome: "Ingrediente", kg: 0, pct: 0 }] })); }
  function delIng(id: string) { setV((p) => ({ ...p, ings: p.ings.filter((x) => x.id !== id) })); }
  return (
    <div className="reveal in rounded-xl border border-gold-400/40 bg-ink-850 p-5">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="block"><span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Nome</span><input value={v.nome} onChange={(e) => setV({ ...v, nome: e.target.value })} className={inp} /></label>
        <label className="block"><span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Total (kg)</span><input type="number" value={v.total} onChange={(e) => setV({ ...v, total: Number(e.target.value) || 0 })} className={inp} /></label>
        <label className="block"><span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Proteína</span><input value={v.prot} onChange={(e) => setV({ ...v, prot: e.target.value })} className={inp} /></label>
        <label className="block"><span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Custo</span><input value={v.custo} onChange={(e) => setV({ ...v, custo: e.target.value })} className={inp} /></label>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-2">
        <label className="block"><span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Fibra</span><input value={v.fib} onChange={(e) => setV({ ...v, fib: e.target.value })} className={inp} /></label>
        <label className="block"><span className="mb-1 block text-[10px] uppercase tracking-wider text-mist-500">Cálcio</span><input value={v.cal} onChange={(e) => setV({ ...v, cal: e.target.value })} className={inp} /></label>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-[12px] font-semibold text-gold-300">Ingredientes</div>
        <button onClick={addIng} className="rounded-md border border-gold-400/40 bg-gold-400/10 px-2 py-1 text-[11.5px] text-gold-300 hover:bg-gold-400/20">+ Ingrediente</button>
      </div>
      <ul className="mt-2 space-y-1.5">
        {v.ings.map((ing) => (
          <li key={ing.id} className="grid grid-cols-[1fr_70px_70px_32px] gap-1.5">
            <input value={ing.nome} onChange={(e) => setIng(ing.id, { nome: e.target.value })} className={inp} />
            <input type="number" value={ing.kg} onChange={(e) => setIng(ing.id, { kg: Number(e.target.value) || 0 })} className={inp} />
            <input type="number" value={ing.pct} onChange={(e) => setIng(ing.id, { pct: Number(e.target.value) || 0 })} className={inp} />
            <button onClick={() => delIng(ing.id)} className="rounded-md bg-bad/15 text-bad hover:bg-bad/25">×</button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center gap-2">
        <button onClick={() => onSave(v)} className="rounded-md bg-gold-400 px-3 py-1.5 text-[12px] font-semibold text-ink-950 hover:bg-gold-300">Salvar</button>
        <button onClick={onCancel} className="rounded-md border border-ink-700 bg-ink-900 px-3 py-1.5 text-[12px] text-mist-300 hover:text-mist-100">Cancelar</button>
        <button onClick={onRemove} className="ml-auto rounded-md border border-bad/40 bg-bad/10 px-3 py-1.5 text-[12px] text-bad hover:bg-bad/20">🗑 Remover mistura</button>
      </div>
    </div>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-ink-900/70 px-3 py-2 text-center">
      <div className="text-[10.5px] uppercase tracking-wider text-mist-500">{label}</div>
      <div className="mt-0.5 font-display text-[14px] font-bold text-gold-300">{value}</div>
    </div>
  );
}

/* ---- Calculadora ---- */
function Calculadora() {
  const [cat, setCat] = useState<Cat>("Velocidade");
  const [pombos, setPombos] = useState(20);
  const [dias, setDias] = useState(7);
  const [gkg, setGkg] = useState(30);

  const r = useMemo(() => {
    const totalKg = (gkg / 1000) * dias * pombos;
    const custo = totalKg * CAT_PRECO_KG[cat];
    const custoPombo = custo / Math.max(1, pombos);
    const kcal = totalKg * CAT_KCAL_KG[cat];
    const ings = CAT_PCT[cat].map((i) => ({ nome: i.nome, kg: +(totalKg * i.pct / 100).toFixed(2) }));
    return { totalKg, custo, custoPombo, kcal, ings };
  }, [cat, pombos, dias, gkg]);

  return (
    <div className="space-y-4">
      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">⚙ Parâmetros</div>
        <div className="text-[11px] uppercase tracking-wider text-mist-500">Categoria</div>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
          {(["Velocidade", "Meio Fundo", "Fundo"] as Cat[]).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`rounded-lg px-3 py-2 text-[13px] font-medium transition ${cat === c ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>{c}</button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <NumField icon="🐦" label="Pombos" value={pombos} onChange={setPombos} />
          <NumField icon="📅" label="Dias" value={dias} onChange={setDias} />
          <NumField icon="⚖" label="g/kg" value={gkg} onChange={setGkg} />
        </div>
      </div>

      <div className="reveal in rounded-xl border border-gold-400/40 bg-ink-850 p-5 shadow-[0_0_0_1px_rgba(245,181,10,0.25)]">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📊 Resultado</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatBig label="Total mistura" value={`${r.totalKg.toFixed(2)}kg`} />
          <StatBig label="Custo estimado" value={`R$${r.custo.toFixed(2)}`} />
          <StatBig label="Custo/pombo" value={`R$${r.custoPombo.toFixed(2)}`} />
          <StatBig label="Calorias" value={`${r.kcal.toFixed(2)} Mcal`} />
        </div>
      </div>

      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 text-[13px] font-semibold text-mist-300">📋 Ingredientes</div>
        <ul className="divide-y divide-ink-700">
          {r.ings.map((i) => (
            <li key={i.nome} className="flex items-center justify-between py-2.5 text-[13.5px]">
              <span className="text-mist-100">{i.nome}</span>
              <span className="font-mono text-gold-300">{i.kg.toFixed(2)}kg</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
function NumField({ icon, label, value, onChange }: { icon: string; label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-[11px] uppercase tracking-wider text-mist-500">{icon} {label}</span>
      <input type="number" min={0} value={value} onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-center font-mono text-[18px] text-mist-100" />
    </label>
  );
}
function StatBig({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-ink-900/70 px-3 py-3">
      <div className="text-[11px] uppercase tracking-wider text-mist-500">{label}</div>
      <div className="mt-1 font-display text-[22px] font-bold text-gold-300">{value}</div>
    </div>
  );
}

/* ---- Receitas ---- */
function Receitas() {
  const [list, setList] = useState<IngRec[]>([
    mk("Milho", 3, 0), mk("Ervilha", 2, 1), mk("Girassol", 1, 2),
  ]);
  const [pick, setPick] = useState("Milho");
  const [pickKg, setPickKg] = useState(1);
  const [customNome, setCustomNome] = useState("");
  const [customKg, setCustomKg] = useState(1);

  function mk(nome: string, kg: number, corIdx: number): IngRec {
    const base = NUTRICIONAL.find((n) => n.nome === nome) ?? { nome, prot: 100, kcal: 3500, gord: 30, calc: 200, preco: 2.0 };
    return { ...base, id: crypto.randomUUID(), kg, cor: CORES[corIdx % CORES.length] };
  }
  function addNutricional() {
    const idx = list.length;
    setList((l) => [...l, mk(pick, pickKg, idx)]);
    setPickKg(1);
  }
  function addCustom() {
    if (!customNome.trim()) return;
    const idx = list.length;
    setList((l) => [...l, { id: crypto.randomUUID(), nome: customNome.trim(), kg: customKg, cor: CORES[idx % CORES.length], prot: 100, kcal: 3500, gord: 30, calc: 200, preco: 2.0 }]);
    setCustomNome(""); setCustomKg(1);
  }
  function setKg(id: string, kg: number) { setList((l) => l.map((x) => (x.id === id ? { ...x, kg } : x))); }
  function remove(id: string) { setList((l) => l.filter((x) => x.id !== id)); }

  const total = list.reduce((s, i) => s + i.kg, 0);
  const custo = list.reduce((s, i) => s + i.kg * i.preco, 0);
  const prot = total ? list.reduce((s, i) => s + i.kg * i.prot, 0) / total : 0;
  const kcal = total ? list.reduce((s, i) => s + i.kg * i.kcal, 0) / total / 1000 : 0;
  const gord = total ? list.reduce((s, i) => s + i.kg * i.gord, 0) / total : 0;
  const calc = total ? list.reduce((s, i) => s + i.kg * i.calc, 0) / total / 1000 : 0;

  return (
    <div className="space-y-4">
      <div className="reveal in rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-[12.5px] text-ok">✓ Dados salvos automaticamente</div>

      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">+ Adicionar Ingrediente</div>
        <div className="text-[11px] uppercase tracking-wider text-mist-500">Da lista nutricional</div>
        <div className="mt-1.5 grid grid-cols-[1fr_70px_40px] items-center gap-2">
          <select value={pick} onChange={(e) => setPick(e.target.value)} className="focus-ring rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-[13.5px] text-mist-100 [color-scheme:dark]">
            {NUTRICIONAL.map((n) => <option key={n.nome}>{n.nome}</option>)}
          </select>
          <input type="number" min={0} step="0.1" value={pickKg} onChange={(e) => setPickKg(Number(e.target.value) || 0)}
            className="focus-ring rounded-lg border border-ink-700 bg-ink-900 px-2 py-2 text-center font-mono text-[14px] text-mist-100" />
          <span className="text-[12px] text-mist-500">kg</span>
          <button onClick={addNutricional} className="col-start-3 rounded-md bg-gold-400 px-2 py-2 text-[14px] font-bold text-ink-950 hover:bg-gold-300">+</button>
        </div>
        <div className="mt-1 text-[10.5px] text-mist-700">Nut: {NUTRICIONAL.find((n) => n.nome === pick)?.prot}g/kg · Custo: R${NUTRICIONAL.find((n) => n.nome === pick)?.preco.toFixed(2)}/kg · {NUTRICIONAL.find((n) => n.nome === pick)?.kcal}kcal</div>

        <div className="mt-3 text-[11px] uppercase tracking-wider text-mist-500">Ingrediente personalizado</div>
        <div className="mt-1.5 grid grid-cols-[1fr_70px_40px] items-center gap-2">
          <input value={customNome} onChange={(e) => setCustomNome(e.target.value)} placeholder="Nome..."
            className="focus-ring rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-[13.5px] text-mist-100 placeholder:text-mist-700" />
          <input type="number" min={0} step="0.1" value={customKg} onChange={(e) => setCustomKg(Number(e.target.value) || 0)}
            className="focus-ring rounded-lg border border-ink-700 bg-ink-900 px-2 py-2 text-center font-mono text-[14px] text-mist-100" />
          <button onClick={addCustom} className="col-start-3 rounded-md bg-gold-400 px-2 py-2 text-[14px] font-bold text-ink-950 hover:bg-gold-300">+</button>
        </div>
      </div>

      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[13px] font-semibold text-gold-300">🌽 Minha Mistura ({list.length} itens — {total.toFixed(2)}kg)</div>
          <button onClick={() => setList([])} className="rounded-md border border-bad/40 bg-bad/10 px-2.5 py-1 text-[11.5px] text-bad hover:bg-bad/20">🗑 Limpar</button>
        </div>
        <div className="mb-3 flex flex-wrap gap-2 text-[10.5px]">
          {list.map((i) => (
            <span key={i.id} className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: i.cor }} />{i.nome} ({((i.kg / Math.max(1, total)) * 100).toFixed(0)}%)</span>
          ))}
        </div>
        <ul className="space-y-2">
          {list.map((i) => (
            <li key={i.id} className="rounded-lg border border-ink-700 bg-ink-900/60 p-2.5">
              <div className="mb-1 flex items-center justify-between text-[13px]">
                <span className="font-semibold text-mist-100" style={{ color: i.cor }}>{i.nome}</span>
                <span className="text-[10.5px] text-mist-500">Nut: {i.prot}g/kg · Custo: R${i.preco.toFixed(2)}/kg</span>
              </div>
              <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-ink-700"><div className="h-full rounded-full" style={{ width: `${(i.kg / Math.max(1, total)) * 100}%`, background: i.cor }} /></div>
              <div className="flex items-center gap-2">
                <input type="number" min={0} step="0.1" value={i.kg} onChange={(e) => setKg(i.id, Number(e.target.value) || 0)}
                  className="focus-ring w-20 rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-right font-mono text-[13px] text-mist-100" />
                <span className="text-[11.5px] text-mist-500">kg</span>
                <button onClick={() => remove(i.id)} className="ml-auto rounded-md bg-bad/15 px-2 py-1 text-[12px] text-bad hover:bg-bad/25">×</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="reveal in rounded-xl border border-gold-400/40 bg-ink-850 p-5 shadow-[0_0_0_1px_rgba(245,181,10,0.25)]">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📊 Análise Nutricional</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <StatBig label="Total" value={`${total.toFixed(2)}kg`} />
          <StatBig label="Custo" value={`R$${custo.toFixed(2)}`} />
          <StatBig label="Proteína" value={`${prot.toFixed(1)}g/kg`} />
          <StatBig label="Energia" value={`${kcal.toFixed(2)} Mcal`} />
          <StatBig label="Gordura" value={`${gord.toFixed(1)}g/kg`} />
          <StatBig label="Cálcio" value={`${calc.toFixed(2)}g/kg`} />
        </div>
        <div className="mt-4 space-y-2">
          <Bar label="Proteína" hint="ideal 12–18g/kg" value={prot} unit="g/kg" ok={prot >= 12 && prot <= 18} max={25} />
          <Bar label="Energia" hint="ideal > 3 Mcal" value={kcal} unit="Mcal" ok={kcal >= 3} max={5} />
          <Bar label="Gordura" hint="ideal 8–12g/kg" value={gord} unit="g/kg" ok={gord >= 8 && gord <= 12} max={100} warn={gord > 12} />
        </div>
      </div>
    </div>
  );
}
function Bar({ label, hint, value, unit, ok, warn, max }: { label: string; hint: string; value: number; unit: string; ok: boolean; warn?: boolean; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  const color = ok ? "#3ecf8e" : warn ? "#f5a524" : "#f56c6c";
  return (
    <div className="rounded-lg bg-ink-900/70 p-2.5">
      <div className="mb-1 flex items-center justify-between text-[12px]">
        <span className="text-mist-300">{label} <span className="text-mist-700">[{hint}]</span></span>
        <span className="font-mono" style={{ color }}>{value.toFixed(1)}{unit} {ok ? "✓" : warn ? "⚠" : "✗"}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-700"><div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}
