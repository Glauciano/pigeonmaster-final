import { useEffect, useState } from "react";
import { useLocal, uid } from "../lib/useLocal";

type CheckItem = { id: string; t: string; done: boolean };
type TipoV = { id: string; nome: string; desc: string };
type Casal = { id: string; macho: string; femea: string; tipo: string; sep: string; reenc: string };

const CHECK_DEF: CheckItem[] = [
  { id: uid(), t: "Separar machos das fêmeas", done: false },
  { id: uid(), t: "Verificar motivação (pombo no ninho)", done: false },
  { id: uid(), t: "Ajustar alimentação — carga energética", done: false },
  { id: uid(), t: "Treino curto 48h antes", done: false },
  { id: uid(), t: "Apresentar a fêmea 30 min antes do encesto", done: false },
  { id: uid(), t: "Encestamento motivado", done: false },
  { id: uid(), t: "Reencontro após retorno da prova", done: false },
];
const TIPOS_DEF: TipoV[] = [
  { id: uid(), nome: "Clássica", desc: "Macho separado da fêmea. Apresentação antes do encesto." },
  { id: uid(), nome: "Dupla", desc: "Ambos machos e fêmeas separados. Maior motivação." },
  { id: uid(), nome: "Semi-viuvez", desc: "Separação parcial. Ideal para meio fundo." },
];

type Pomb = { nome: string; sexo?: string };
function loadPombos(): Pomb[] {
  try { const r = localStorage.getItem("pm.pigeons.v2"); return r ? JSON.parse(r) : []; } catch { return []; }
}

export function Viuvez({ onBack }: { onBack: () => void }) {
  const [check, setCheck] = useLocal<CheckItem[]>("pm.viuvez.check", CHECK_DEF);
  const [tipos, setTipos] = useLocal<TipoV[]>("pm.viuvez.tipos", TIPOS_DEF);
  const [casais, setCasais] = useLocal<Casal[]>("pm.viuvez.casais", []);
  const [openForm, setOpenForm] = useState(false);
  const [editCheckId, setEditCheckId] = useState<string | null>(null);
  const [editTipoId, setEditTipoId] = useState<string | null>(null);

  const [pombos, setPombos] = useState<Pomb[]>([]);
  useEffect(() => { setPombos(loadPombos()); }, [openForm]);

  const machos = pombos.filter((p) => (p.sexo ?? "").toLowerCase().includes("mach"));
  const femeas = pombos.filter((p) => (p.sexo ?? "").toLowerCase().includes("fêm") || (p.sexo ?? "").toLowerCase().includes("fem"));

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in">
        <h2 className="font-display text-[26px] font-bold tracking-tight">❤️ Sistema de Viuvez</h2>
        <div className="text-[13px] text-mist-500">Controle de casais e ciclos motivacionais</div>
      </div>

      {/* Checklist */}
      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[13.5px] font-semibold text-gold-300">✅ Checklist Semanal</div>
          <button onClick={() => setCheck((l) => [...l, { id: uid(), t: "Novo item", done: false }])}
            className="text-[11.5px] text-gold-300 hover:underline">+ item</button>
        </div>
        <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-ink-700">
          <div className="h-full bg-ok transition-all" style={{ width: `${(check.filter((c) => c.done).length / Math.max(1, check.length)) * 100}%` }} />
        </div>
        <ul className="space-y-1.5">
          {check.map((c) => (
            <li key={c.id} className="flex items-center gap-3 rounded-lg border border-ink-700 bg-ink-900/50 px-3 py-2.5">
              <button onClick={() => setCheck((l) => l.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)))}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition ${c.done ? "border-ok bg-ok text-ink-950" : "border-ink-600 bg-ink-800"}`}>
                {c.done && <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </button>
              {editCheckId === c.id ? (
                <input autoFocus value={c.t} onChange={(e) => setCheck((l) => l.map((x) => (x.id === c.id ? { ...x, t: e.target.value } : x)))}
                  onBlur={() => setEditCheckId(null)}
                  onKeyDown={(e) => e.key === "Enter" && setEditCheckId(null)}
                  className="focus-ring flex-1 rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[13px] text-mist-100" />
              ) : (
                <span onClick={() => setEditCheckId(c.id)} className={`flex-1 cursor-text text-[13px] ${c.done ? "text-mist-500 line-through" : "text-mist-100"}`}>{c.t}</span>
              )}
              <button onClick={() => setCheck((l) => l.filter((x) => x.id !== c.id))} className="text-mist-700 hover:text-bad">×</button>
            </li>
          ))}
        </ul>
      </div>

      {/* Tipos */}
      <div className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-[13.5px] font-semibold text-gold-300">📋 Tipos de Viuvez</div>
          <button onClick={() => setTipos((l) => [...l, { id: uid(), nome: "Novo tipo", desc: "" }])}
            className="text-[11.5px] text-gold-300 hover:underline">+ tipo</button>
        </div>
        <ul className="space-y-3">
          {tipos.map((t) => (
            <li key={t.id} className="border-b border-ink-700 pb-2 last:border-0">
              {editTipoId === t.id ? (
                <div className="space-y-1.5">
                  <input value={t.nome} onChange={(e) => setTipos((l) => l.map((x) => (x.id === t.id ? { ...x, nome: e.target.value } : x)))}
                    className="focus-ring w-full rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[13px] font-semibold text-gold-300" />
                  <input value={t.desc} onChange={(e) => setTipos((l) => l.map((x) => (x.id === t.id ? { ...x, desc: e.target.value } : x)))}
                    className="focus-ring w-full rounded-md border border-ink-700 bg-ink-900 px-2 py-1 text-[12px] text-mist-300" />
                  <div className="flex gap-2">
                    <button onClick={() => setEditTipoId(null)} className="rounded bg-gold-400 px-2 py-1 text-[11px] font-semibold text-ink-950">OK</button>
                    <button onClick={() => setTipos((l) => l.filter((x) => x.id !== t.id))} className="rounded bg-bad/15 px-2 py-1 text-[11px] text-bad">🗑</button>
                  </div>
                </div>
              ) : (
                <div onClick={() => setEditTipoId(t.id)} className="cursor-pointer">
                  <div className="text-[13.5px] font-semibold text-gold-300">{t.nome}</div>
                  <div className="text-[11.5px] text-mist-500">{t.desc}</div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Novo casal */}
      {!openForm ? (
        <button onClick={() => setOpenForm(true)} className="sheen relative w-full overflow-hidden rounded-xl bg-gold-400 px-4 py-3.5 text-[14px] font-semibold text-ink-950 transition hover:bg-gold-300">+ Novo Casal</button>
      ) : (
        <FormCasal
          machos={machos} femeas={femeas}
          onSave={(c) => { setCasais((l) => [...l, c]); setOpenForm(false); }}
          onCancel={() => setOpenForm(false)} />
      )}

      {/* Lista casais */}
      {casais.length === 0 ? (
        <div className="py-4 text-center text-[12.5px] text-mist-700">Nenhum casal cadastrado</div>
      ) : (
        <ul className="space-y-2">
          {casais.map((c) => (
            <li key={c.id} className="reveal in flex items-center gap-3 rounded-xl border border-ink-700 bg-ink-850 p-3.5">
              <span className="text-[18px]">💑</span>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-semibold text-mist-100">{c.macho || "?"} × {c.femea || "?"}</div>
                <div className="text-[11.5px] text-mist-500">{c.tipo} · Sep {c.sep || "—"} · Reenc {c.reenc || "—"}</div>
              </div>
              <button onClick={() => setCasais((l) => l.filter((x) => x.id !== c.id))} className="rounded-md bg-bad/15 px-2 py-1 text-[12px] text-bad hover:bg-bad/25">×</button>
            </li>
          ))}
        </ul>
      )}

      <footer className="pt-6 text-center text-[11px] text-mist-700">NutriPombos Pro © 2026 · v2.1 · API Clima: Real · 24 módulos</footer>
    </div>
  );
}

function FormCasal({ machos, femeas, onSave, onCancel }: { machos: Pomb[]; femeas: Pomb[]; onSave: (c: Casal) => void; onCancel: () => void }) {
  const [macho, setMacho] = useState("");
  const [femea, setFemea] = useState("");
  const [tipo, setTipo] = useState("Clássica");
  const [sep, setSep] = useState(new Date().toISOString().slice(0, 10));
  const [reenc, setReenc] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    onSave({ id: uid(), macho, femea, tipo, sep, reenc });
  }

  return (
    <form onSubmit={submit} className="reveal in space-y-3 rounded-xl border border-gold-400/40 bg-ink-850 p-5">
      <div className="text-[13.5px] font-semibold text-gold-300">+ Novo Casal</div>
      <Field label="Macho">
        <select value={macho} onChange={(e) => setMacho(e.target.value)} className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[13.5px] text-mist-100 [color-scheme:dark]">
          <option value="">Selecionar macho...</option>
          {machos.map((m) => <option key={m.nome}>{m.nome}</option>)}
        </select>
      </Field>
      <Field label="Fêmea">
        <select value={femea} onChange={(e) => setFemea(e.target.value)} className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[13.5px] text-mist-100 [color-scheme:dark]">
          <option value="">Selecionar fêmea...</option>
          {femeas.map((f) => <option key={f.nome}>{f.nome}</option>)}
        </select>
      </Field>
      <Field label="Tipo">
        <div className="grid grid-cols-3 gap-2">
          {["Clássica", "Dupla", "Semi-viuvez"].map((t) => (
            <button type="button" key={t} onClick={() => setTipo(t)} className={`rounded-md px-2 py-2 text-[12.5px] transition ${tipo === t ? "bg-gold-400 font-semibold text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:text-mist-100"}`}>{t}</button>
          ))}
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Separação"><input type="date" value={sep} onChange={(e) => setSep(e.target.value)} className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[13.5px] text-mist-100 [color-scheme:dark]" /></Field>
        <Field label="Reencontro"><input type="date" value={reenc} onChange={(e) => setReenc(e.target.value)} className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[13.5px] text-mist-100 [color-scheme:dark]" /></Field>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-2 pt-1">
        <button type="button" onClick={onCancel} className="rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[13px] text-mist-300 hover:text-mist-100">Cancelar</button>
        <button type="submit" className="rounded-lg bg-gold-400 px-3 py-2.5 text-[13px] font-semibold text-ink-950 hover:bg-gold-300">💾 Salvar</button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10.5px] uppercase tracking-wider text-mist-500">{label}</span>
      {children}
    </label>
  );
}
