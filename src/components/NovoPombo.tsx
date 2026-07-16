import { useState } from "react";

type Sexo = "Macho" | "Fêmea" | "Indefinido";
type Cor = "Azul" | "Vermelho" | "Preto" | "Branco" | "Cinza" | "Outro";
type Categoria = "Velocidade" | "Meio Fundo" | "Fundo" | "Maratona" | "Reprodução";
type Status = "Ativo" | "Em tratamento" | "Aposentado" | "Reprodução";

const CATEGORIAS: Categoria[] = ["Velocidade", "Meio Fundo", "Fundo", "Maratona", "Reprodução"];
const STATUSES: Status[] = ["Ativo", "Em tratamento", "Aposentado", "Reprodução"];
const CORES: Cor[] = ["Azul", "Vermelho", "Preto", "Branco", "Cinza", "Outro"];

type PigeonV2 = {
  id: string;
  anilha: string;
  nome: string;
  linhagem: string;
  nascimento: string;
  sexo: Sexo;
  cor: Cor;
  categoria: Categoria;
  status: Status;
  obs: string;
  criadoEm: string;
};

const LS_KEY = "pm.pigeons.v2";

function load(): PigeonV2[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
function save(list: PigeonV2[]) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch { /* noop */ }
}

export function NovoPombo({ onBack }: { onBack: () => void }) {
  const [anilha, setAnilha] = useState("BR-2024-0001");
  const [nome, setNome] = useState("");
  const [linhagem, setLinhagem] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [sexo, setSexo] = useState<Sexo>("Macho");
  const [cor, setCor] = useState<Cor>("Azul");
  const [categoria, setCategoria] = useState<Categoria>("Velocidade");
  const [status, setStatus] = useState<Status>("Ativo");
  const [obs, setObs] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setOk(false);
    if (!anilha.trim()) return setErr("Informe a anilha.");
    if (!nome.trim()) return setErr("Informe o nome do pombo.");
    const p: PigeonV2 = {
      id: crypto.randomUUID(),
      anilha: anilha.trim(), nome: nome.trim(), linhagem: linhagem.trim(),
      nascimento, sexo, cor, categoria, status, obs: obs.trim(),
      criadoEm: new Date().toISOString(),
    };
    const list = load();
    list.unshift(p);
    save(list);
    setOk(true);
    window.setTimeout(() => { setOk(false); onBack(); }, 900);
  }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="reveal in inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12.5px] text-mist-300 transition hover:border-gold-400/60 hover:text-mist-100">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Voltar
      </button>

      <div className="reveal in flex items-center gap-2">
        <span className="text-[22px]">🐦</span>
        <h2 className="font-display text-[26px] font-bold tracking-tight">Novo Pombo</h2>
      </div>

      <form onSubmit={submit} className="reveal in rounded-xl border border-ink-700 bg-ink-850 p-5 sm:p-6">
        {err && <div className="mb-4 rounded-lg border border-bad/40 bg-bad/10 px-3 py-2 text-[12.5px] text-bad">{err}</div>}
        {ok && <div className="mb-4 rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-[12.5px] text-ok">✓ Pombo salvo com sucesso.</div>}

        <Field label="Anilha" required>
          <input value={anilha} onChange={(e) => setAnilha(e.target.value)} placeholder="BR-2024-0001"
            className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 font-mono text-[14px] text-mist-100 placeholder:text-mist-700" />
        </Field>

        <Field label="Nome" required>
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do pombo"
            className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 placeholder:text-mist-700" />
        </Field>

        <Field label="Linhagem">
          <input value={linhagem} onChange={(e) => setLinhagem(e.target.value)} placeholder="Ex: Janssen"
            className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 placeholder:text-mist-700" />
        </Field>

        <Field label="Data nascimento">
          <input type="date" value={nascimento} onChange={(e) => setNascimento(e.target.value)}
            className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 [color-scheme:dark]" />
        </Field>

        <Field label="Sexo">
          <select value={sexo} onChange={(e) => setSexo(e.target.value as Sexo)}
            className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 [color-scheme:dark]">
            <option>Macho</option><option>Fêmea</option><option>Indefinido</option>
          </select>
        </Field>

        <Field label="Cor">
          <select value={cor} onChange={(e) => setCor(e.target.value as Cor)}
            className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 [color-scheme:dark]">
            {CORES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Categoria">
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.map((c) => (
              <button type="button" key={c} onClick={() => setCategoria(c)}
                className={`rounded-md px-3 py-1.5 text-[12.5px] transition ${categoria === c ? "bg-gold-400 font-semibold text-ink-950" : "border border-ink-700 bg-ink-900 text-mist-300 hover:border-ink-600"}`}>
                {c}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Status">
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button type="button" key={s} onClick={() => setStatus(s)}
                className={`rounded-md px-3 py-1.5 text-[12.5px] transition ${status === s ? (s === "Ativo" ? "border border-ok bg-ok/15 font-semibold text-ok" : "bg-gold-400 font-semibold text-ink-950") : "border border-ink-700 bg-ink-900 text-mist-300 hover:border-ink-600"}`}>
                {s}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Observações">
          <textarea value={obs} onChange={(e) => setObs(e.target.value)} rows={4}
            className="focus-ring w-full resize-none rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 placeholder:text-mist-700" />
        </Field>

        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_2fr]">
          <button type="button" onClick={onBack} className="rounded-lg border border-ink-700 bg-ink-900 px-4 py-3 text-[14px] text-mist-300 transition hover:border-ink-600 hover:text-mist-100">Cancelar</button>
          <button type="submit" className="sheen relative overflow-hidden rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 transition hover:bg-gold-300">💾 Salvar</button>
        </div>
      </form>

      <footer className="pt-4 text-center text-[11px] text-mist-700">
        NutriPombos Pro © 2026 · v2.1 · API Clima: Real · 24 módulos
      </footer>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">
        {label}{required && <span className="ml-0.5 text-bad">*</span>}
      </label>
      {children}
    </div>
  );
}
