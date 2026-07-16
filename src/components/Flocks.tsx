import { useEffect, useState } from "react";
import * as db from "../lib/db";
import type { Flock, User, Pigeon } from "../lib/db";

export function Flocks({ user }: { user: User }) {
  const [rows, setRows] = useState<Flock[]>([]);
  const [pigeons, setPigeons] = useState<Pigeon[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setErr(null);
    try {
      const [f, p] = await Promise.all([db.listFlocks(user.id), db.listPigeons(user.id)]);
      setRows(f);
      setPigeons(p);
    } catch (e: any) {
      setErr(e?.message ?? "Erro ao carregar.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [user.id]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await db.addFlock({ owner_id: user.id, name: name.trim(), description: description.trim() || null });
      setName(""); setDescription(""); setOpen(false);
      await load();
    } catch (e: any) { setErr(e?.message ?? "Erro ao salvar."); }
    finally { setSaving(false); }
  }

  async function remove(id: string) {
    try { await db.removeFlock(id); setRows((r) => r.filter((x) => x.id !== id)); }
    catch (e: any) { setErr(e?.message ?? "Erro ao remover."); }
  }

  // contagem de pombos por lote (heurística local: sem vínculo ainda — exibimos total geral como placeholder)
  const totalPigeons = pigeons.length;

  return (
    <div className="space-y-5">
      <div className="reveal in flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[12px] uppercase tracking-[0.18em] text-mist-500">Módulo</div>
          <h2 className="font-display text-[28px] font-semibold tracking-tight text-mist-100">Lotes</h2>
          <p className="text-[13px] text-mist-500">
            {rows.length === 0 ? "Nenhum lote ainda" : `${rows.length} ${rows.length === 1 ? "lote" : "lotes"} · ${totalPigeons} pombos cadastrados`}
          </p>
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="sheen relative inline-flex items-center gap-2 overflow-hidden rounded-lg bg-gold-400 px-3.5 py-2 text-[13.5px] font-semibold text-ink-950 transition hover:bg-gold-300"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d={open ? "M6 9l6 6 6-6" : "M12 5v14M5 12h14"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {open ? "Fechar" : "Novo lote"}
        </button>
      </div>

      {open && (
        <form onSubmit={submit} className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5" style={{ animation: "rise 320ms ease forwards" }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">Nome do lote</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Reprodutores 2024"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 placeholder:text-mist-700" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">Descrição</span>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Linhagem Janssen, foco em velocidade"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 placeholder:text-mist-700" />
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-ink-700 bg-ink-900 px-3.5 py-2 text-[13px] text-mist-300 hover:text-mist-100">Cancelar</button>
            <button type="submit" disabled={saving || !name.trim()} className="rounded-lg bg-gold-400 px-3.5 py-2 text-[13px] font-semibold text-ink-950 hover:bg-gold-300 disabled:opacity-50">
              {saving ? "Salvando…" : "Salvar lote"}
            </button>
          </div>
        </form>
      )}

      {err && <div className="rounded-lg border border-bad/40 bg-bad/10 px-3.5 py-2.5 text-[13px] text-bad">{err}</div>}

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-xl border border-ink-700 bg-ink-850 shimmer" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="reveal in flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-600 bg-ink-850/50 px-6 py-14 text-center">
          <div className="font-display text-[16px] font-semibold text-mist-100">Nenhum lote ainda</div>
          <p className="mt-1 max-w-xs text-[13px] text-mist-500">Lotes ajudam a organizar pombos por finalidade: reprodução, voo, venda.</p>
          <button onClick={() => setOpen(true)} className="mt-4 rounded-lg bg-gold-400 px-3.5 py-2 text-[13px] font-semibold text-ink-950 hover:bg-gold-300">+ Criar lote</button>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((f, i) => (
            <li key={f.id} className="reveal in group relative overflow-hidden rounded-xl border border-ink-700 bg-ink-850 p-4 transition hover:border-ok/50" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-ok">Lote</div>
                  <div className="mt-0.5 font-display text-[16px] font-semibold text-mist-100">{f.name}</div>
                </div>
                <button onClick={() => remove(f.id)} title="Remover"
                  className="rounded-md p-1.5 text-mist-700 opacity-0 transition hover:bg-bad/10 hover:text-bad group-hover:opacity-100">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
              {f.description && <p className="mt-2 text-[12.5px] leading-relaxed text-mist-300">{f.description}</p>}
              <div className="mt-3 flex items-center justify-between text-[11.5px] text-mist-500">
                <span>criado {new Date(f.created_at).toLocaleDateString("pt-BR")}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2 py-0.5 text-ok">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok" /> ativo
                </span>
              </div>
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ok/50 to-transparent opacity-0 transition group-hover:opacity-100" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
