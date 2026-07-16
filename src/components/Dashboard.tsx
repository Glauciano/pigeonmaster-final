import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { PigeonLogo } from "./PigeonLogo";
import { hasSupabase } from "../lib/supabase";
import { useLocal, uid } from "../lib/useLocal";
import type { User } from "../lib/db";
import { NovoPombo } from "./NovoPombo";
import { Alimentacao } from "./Alimentacao";
import { Plantel } from "./Plantel";
import { Alertas } from "./Alertas";
import { Performance } from "./Performance";
import { Viuvez } from "./Viuvez";
import { ConfigPlantel } from "./ConfigPlantel";
import { Pombal } from "./Pombal";
import { Financeiro } from "./Financeiro";
import { Flights } from "./Flights";
import { BackupRestore } from "./BackupRestore";
import { ProtocolosCompeticao } from "./ProtocolosCompeticao";
import { AssistenteIA } from "./AssistenteIA";

type Diff = "Velocidade" | "Meio Fundo" | "Fundo";

type Prova = {
  id: string; n: number; city: string; uf: string; km: number; diff: Diff;
  sab: string; dom: string; lat: number; lon: number; done?: boolean;
};

type Section =
  | "home" | "cal" | "calc" | "map" | "wx" | "ia"
  | "novo-pombo" | "alimentacao" | "plantel" | "alertas"
  | "perf" | "viuvez" | "cfg-plantel" | "pombal"
  | "financeiro" | "flights" | "backup" | "protocolos";

type Props = { user: User; onSignOut: () => void };

const PROVAS_DEFAULT: Prova[] = [
  { id: uid(), n: 1, city: "Cravinhos", uf: "SP", km: 141, diff: "Velocidade", sab: "02/05/2026", dom: "03/05/2026", lat: -21.34, lon: -47.73, done: true },
  { id: uid(), n: 2, city: "Jardinópolis", uf: "SP", km: 190, diff: "Velocidade", sab: "16/05/2026", dom: "17/05/2026", lat: -21.02, lon: -47.76, done: true },
  { id: uid(), n: 3, city: "São Joaquim da Barra", uf: "SP", km: 251, diff: "Velocidade", sab: "30/05/2026", dom: "31/05/2026", lat: -20.58, lon: -47.85, done: true },
  { id: uid(), n: 4, city: "Igarapava", uf: "SP", km: 280, diff: "Velocidade", sab: "13/06/2026", dom: "14/06/2026", lat: -20.04, lon: -47.75, done: true },
  { id: uid(), n: 5, city: "Uberaba", uf: "MG", km: 350, diff: "Meio Fundo", sab: "27/06/2026", dom: "28/06/2026", lat: -19.75, lon: -47.93, done: true },
  { id: uid(), n: 6, city: "Araguari", uf: "MG", km: 450, diff: "Meio Fundo", sab: "18/07/2026", dom: "19/07/2026", lat: -18.65, lon: -48.19 },
  { id: uid(), n: 7, city: "Catalão", uf: "GO", km: 550, diff: "Meio Fundo", sab: "25/07/2026", dom: "26/07/2026", lat: -18.17, lon: -47.94 },
  { id: uid(), n: 8, city: "Campo Alegre", uf: "GO", km: 650, diff: "Meio Fundo", sab: "01/08/2026", dom: "02/08/2026", lat: -17.63, lon: -47.78 },
  { id: uid(), n: 9, city: "Cristalina", uf: "GO", km: 840, diff: "Fundo", sab: "15/08/2026", dom: "16/08/2026", lat: -16.77, lon: -47.61 },
  { id: uid(), n: 10, city: "Brasília", uf: "DF", km: 990, diff: "Fundo", sab: "29/08/2026", dom: "30/08/2026", lat: -15.79, lon: -47.88 },
];

// ===== POMBAL EM GRAUS/MIN/SEG (cada cliente cadastra o seu) =====
type Pombal = {
  nome: string;
  latG: number; latM: number; latS: number; latHem: "N" | "S";
  lonG: number; lonM: number; lonS: number; lonHem: "L" | "O";
};

const POMBAL_PADRAO: Pombal = {
  nome: "Meu Pombal",
  latG: 21, latM: 33, latS: 46.4, latHem: "S",
  lonG: 47, lonM: 22, lonS: 55.1, lonHem: "O",
};

function gmsParaDecimal(g: number, m: number, s: number, hem: string): number {
  const dec = g + m / 60 + s / 3600;
  return hem === "S" || hem === "O" ? -dec : dec;
}

function usePombal() {
  const [pombal, setPombal] = useLocal<Pombal>("pm.pombal.gms", POMBAL_PADRAO);
  const lat = gmsParaDecimal(pombal.latG, pombal.latM, pombal.latS, pombal.latHem);
  const lon = gmsParaDecimal(pombal.lonG, pombal.lonM, pombal.lonS, pombal.lonHem);
  return { pombal, setPombal, lat, lon };
}

function daysLeftFor(dom: string, done?: boolean): number | undefined {
  if (done) return undefined;
  const [d, m, y] = dom.split("/").map(Number);
  if (!d || !m || !y) return undefined;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((+target - +today) / 86400000));
}

function parseBR(s: string) {
  const [d, m, y] = s.split("/").map(Number);
  return new Date(y, m - 1, d);
}

function useProvas() {
  const [list, setList] = useLocal<Prova[]>("pm.provas", PROVAS_DEFAULT);
  const sorted = useMemo(() => [...list].sort((a, b) => +parseBR(a.dom) - +parseBR(b.dom)), [list]);
  return { provas: sorted, setProvas: setList };
}
export function Dashboard({ user, onSignOut }: Props) {
  const [sec, setSec] = useState<Section>("home");

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-night text-mist-100">
      <Ambient />

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-700 bg-ink-900/85 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-2.5">
          <PigeonLogo size={30} interactive={false} />
          <div className="leading-tight">
            <div className="font-display text-[15px] font-semibold tracking-tight">
              PigeonMaster <span className="text-gold-300">AI</span>
            </div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-mist-500">
            Gestão de Columbofilia · v3.1
            </div>
          </div>
        </div>

        <Clock />

        <div className="flex items-center gap-3">
          <span className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] sm:inline-flex ${
            hasSupabase ? "border-ok/40 bg-ok/10 text-ok" : "border-ink-700 bg-ink-850 text-mist-500"
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${hasSupabase ? "bg-ok live-dot" : "bg-mist-700"}`} />
            {hasSupabase ? "Supabase" : "Demo"}
          </span>

          <div className="hidden text-right sm:block">
            <div className="text-[12.5px] font-medium text-mist-100">{user.name}</div>
            <div className="text-[11px] text-mist-500">{user.email}</div>
          </div>

          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 font-display text-[12px] font-semibold text-ink-950">
            {user.name.slice(0, 1).toUpperCase()}
          </span>

          <button onClick={() => setSec("alertas")} className="rounded-md p-2 text-mist-500 transition hover:bg-ink-800 hover:text-gold-300">🔔</button>
          <button onClick={onSignOut} className="rounded-md p-2 text-mist-500 transition hover:bg-ink-800 hover:text-mist-100">Sair</button>
        </div>
      </header>

      <div className="sticky top-[57px] z-20 border-b border-ink-700 bg-ink-900/80 backdrop-blur">
        <nav>
          <div className="mx-auto flex max-w-[1040px] gap-1 overflow-x-auto px-3 sm:px-6">
            {([
              { id: "home" as Section, label: "Início", icon: "🏠" },
              { id: "cal" as Section, label: "Calendário", icon: "📅" },
              { id: "calc" as Section, label: "Calculadora", icon: "⚡" },
              { id: "map" as Section, label: "Mapa", icon: "🗺️" },
              { id: "wx" as Section, label: "Clima", icon: "🌤️" },
              { id: "ia" as Section, label: "Assistente IA", icon: "🤖" },
            ]).map((n) => (
              <button key={n.id} onClick={() => setSec(n.id)}
                className={`relative flex shrink-0 items-center gap-2 px-3.5 py-3 text-[13.5px] transition ${
                  sec === n.id ? "text-mist-100" : "text-mist-500 hover:text-mist-300"
                }`}>
                <span className="text-[15px]">{n.icon}</span>
                {n.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="border-t border-ink-700/60 bg-ink-900/95">
          <div className="mx-auto flex max-w-[1040px] gap-1 overflow-x-auto px-3 py-2 sm:px-6">
            {([
              { id: "novo-pombo" as Section, label: "Novo Pombo", icon: "🐦" },
              { id: "alimentacao" as Section, label: "Alimentação", icon: "🌾" },
              { id: "plantel" as Section, label: "Plantel", icon: "📊" },
              { id: "perf" as Section, label: "Performance", icon: "⚡" },
              { id: "viuvez" as Section, label: "Viuvez", icon: "❤️" },
              { id: "pombal" as Section, label: "Guia Terapêutico", icon: "🩺" },
              { id: "financeiro" as Section, label: "Financeiro", icon: "💰" },
              { id: "flights" as Section, label: "Histórico", icon: "📜" },
              { id: "protocolos" as Section, label: "Protocolos", icon: "🏆" },
              { id: "backup" as Section, label: "Backup", icon: "💾" },
              { id: "cfg-plantel" as Section, label: "Configuração", icon: "⚙️" },
            ]).map((n) => (
              <button key={n.id} onClick={() => setSec(n.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-[12.5px] transition ${
                  sec === n.id ? "bg-gold-400 font-semibold text-ink-950" : "bg-ink-850 text-mist-300 hover:text-mist-100"
                }`}>
                <span className="mr-1">{n.icon}</span>
                {n.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="relative mx-auto max-w-[1040px] px-4 py-6 sm:px-6 sm:py-8">
        {sec === "home" && <Home go={setSec} />}
        {sec === "cal" && <Calendario back={() => setSec("home")} />}
        {sec === "calc" && <Calculadora back={() => setSec("home")} />}
        {sec === "map" && <Mapa back={() => setSec("home")} />}
        {sec === "wx" && <Clima back={() => setSec("home")} />}
        {sec === "ia" && <AssistenteIA onBack={() => setSec("home")} />}
        {sec === "novo-pombo" && <NovoPombo user={user} onBack={() => setSec("home")} />}
        {sec === "alimentacao" && <Alimentacao onBack={() => setSec("home")} />}
        {sec === "plantel" && <Plantel onBack={() => setSec("home")} />}
        {sec === "alertas" && <Alertas onBack={() => setSec("home")} />}
        {sec === "perf" && <Performance onBack={() => setSec("home")} />}
        {sec === "viuvez" && <Viuvez onBack={() => setSec("home")} />}
        {sec === "cfg-plantel" && <ConfigPlantel onBack={() => setSec("home")} />}
        {sec === "pombal" && <Pombal onBack={() => setSec("home")} />}
        {sec === "financeiro" && <Financeiro onBack={() => setSec("home")} />}
        {sec === "flights" && <Flights onBack={() => setSec("home")} />}
        {sec === "backup" && <BackupRestore onBack={() => setSec("home")} />}
        {sec === "protocolos" && <ProtocolosCompeticao onBack={() => setSec("home")} />}
      </main>
    </div>
  );
}

function Card({ children, className = "", glow, style }: {
  children: ReactNode; className?: string; glow?: boolean; style?: CSSProperties;
}) {
  return (
    <div className={`rounded-xl border border-ink-700 bg-ink-850 transition ${
      glow ? "shadow-[0_0_0_1px_rgba(245,181,10,0.35),0_30px_80px_-40px_rgba(245,181,10,0.4)]" : ""
    } ${className}`} style={style}>
      {children}
    </div>
  );
}

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-700">
      <div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-all duration-700" style={{ width: `${pct}%` }} />
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="hidden rounded-md border border-ink-700 bg-ink-850 px-2 py-1 font-mono text-[10.5px] text-mist-500 sm:block">
      🕐 {now.toLocaleTimeString("pt-BR")}
    </div>
  );
}

function Ambient() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-gold-400/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-info/5 blur-3xl" />
    </>
  );
}
function Home({ go }: { go: (s: Section) => void }) {
  const { provas } = useProvas();
  const next = provas.find((p) => !p.done) ?? provas[0];
  const done = provas.filter((p) => p.done).length;
  const nextDays = next ? daysLeftFor(next.dom, next.done) : 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[26px] font-bold tracking-tight sm:text-[30px]">⚙️ Centro de Provas</h1>
        <div className="text-[12.5px] text-mist-500">Calendário · Mapa · Clima · IA integrados</div>
      </div>

      <Card glow className="overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">⚡ Próxima prova</div>
            <h2 className="mt-1 font-display text-[28px] font-bold leading-tight tracking-tight sm:text-[34px]">
              #{next.n} {next.city} — {next.uf}
            </h2>
            <div className="mt-1 text-[13px] text-mist-500">↑ {next.diff} · {next.km} km · Domingo {next.dom}</div>
          </div>
          <div className="text-right">
            <div className="font-display text-[48px] font-bold leading-none text-info">{nextDays}</div>
            <div className="text-[11px] uppercase tracking-wider text-mist-500">dias</div>
          </div>
        </div>

        <button onClick={() => go("cal")} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 transition hover:bg-gold-300">
          📋 Ver Protocolo Completo →
        </button>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <div className="text-[12px] text-mist-500">🏁 Provas 2026</div>
          <div className="font-display text-[38px] font-bold text-gold-300">{provas.length}</div>
          <div className="text-[12px] text-mist-500">{done} realizadas</div>
        </Card>
        <Card className="p-5">
          <div className="text-[12px] text-mist-500">✅ Realizadas</div>
          <div className="font-display text-[38px] font-bold text-ok">{done}</div>
          <div className="text-[12px] text-mist-500">{provas.length - done} agendadas</div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-[13px] text-mist-300">🏆 Temporada 2026</div>
          <div className="font-display text-[15px] font-bold text-gold-300">{done}/{provas.length}</div>
        </div>
        <ProgressBar value={done} max={provas.length} />
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <button onClick={() => go("ia")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">🤖 Assistente IA</button>
        <button onClick={() => go("novo-pombo")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">🐦 Novo pombo</button>
        <button onClick={() => go("alimentacao")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">🌾 Alimentação</button>
        <button onClick={() => go("plantel")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">📊 Plantel</button>
        <button onClick={() => go("perf")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">⚡ Performance</button>
        <button onClick={() => go("viuvez")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">❤️ Viuvez</button>
        <button onClick={() => go("pombal")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">🩺 Guia Terapêutico</button>
        <button onClick={() => go("financeiro")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">💰 Financeiro</button>
        <button onClick={() => go("flights")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">📜 Histórico</button>
        <button onClick={() => go("protocolos")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">🏆 Protocolos</button>
        <button onClick={() => go("backup")} className="rounded-xl border border-gold-400/50 bg-gold-400/10 px-4 py-3 text-[14px] font-semibold text-gold-300 transition hover:bg-gold-400/20">💾 Backup</button>
      </div>
    </div>
  );
}

function Calendario({ back }: { back: () => void }) {
  const { provas } = useProvas();
  const diffStyle: Record<Diff, string> = {
    Velocidade: "border-info/40 bg-info/10 text-info",
    "Meio Fundo": "border-gold-400/40 bg-gold-400/10 text-gold-300",
    Fundo: "border-bad/40 bg-bad/10 text-bad",
  };
  const total = provas.length;
  const done = provas.filter((p) => p.done).length;
  const totalKm = provas.reduce((s, p) => s + p.km, 0);
  const nextIdx = provas.findIndex((p) => !p.done);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button onClick={back} className="mb-3 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300 transition hover:text-mist-100">← Voltar</button>
          <h1 className="font-display text-[26px] font-bold tracking-tight sm:text-[30px]">📅 Calendário 2026</h1>
          <div className="text-[12.5px] text-mist-500">{total} provas · {totalKm.toLocaleString("pt-BR")} km na temporada</div>
        </div>
        <div className="flex gap-3">
          <Card className="px-4 py-3 text-center">
            <div className="font-display text-[24px] font-bold text-ok">{done}</div>
            <div className="text-[10.5px] uppercase tracking-wider text-mist-500">feitas</div>
          </Card>
          <Card className="px-4 py-3 text-center">
            <div className="font-display text-[24px] font-bold text-gold-300">{total - done}</div>
            <div className="text-[10.5px] uppercase tracking-wider text-mist-500">restam</div>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-[13px] text-mist-300">🏆 Progresso da temporada</div>
          <div className="font-display text-[15px] font-bold text-gold-300">{done}/{total}</div>
        </div>
        <ProgressBar value={done} max={total} />
      </Card>

      <div className="space-y-3">
        {provas.map((p, i) => {
          const days = daysLeftFor(p.dom, p.done);
          const isNext = i === nextIdx;
          return (
            <Card key={p.id} glow={isNext} className={`relative overflow-hidden p-4 sm:p-5 ${p.done ? "opacity-60" : ""}`}>
              {isNext && (
                <div className="absolute right-0 top-0 rounded-bl-lg bg-gold-400 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-950">⚡ Próxima</div>
              )}
              <div className="flex flex-wrap items-center gap-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-[20px] font-bold ${p.done ? "bg-ink-700 text-mist-500" : "bg-gradient-to-br from-gold-500 to-gold-300 text-ink-950"}`}>
                  {p.done ? "✓" : p.n}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-display text-[17px] font-semibold tracking-tight">{p.city} — {p.uf}</h3>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${diffStyle[p.diff]}`}>{p.diff}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[12px] text-mist-500">
                    <span>📏 {p.km} km</span>
                    <span>📅 Sáb {p.sab}</span>
                    <span>🏁 Dom {p.dom}</span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  {p.done ? (
                    <span className="rounded-full border border-ok/40 bg-ok/10 px-3 py-1 text-[11px] font-semibold text-ok">Realizada</span>
                  ) : (
                    <>
                      <div className={`font-display text-[26px] font-bold leading-none ${days !== undefined && days <= 7 ? "text-bad" : "text-info"}`}>{days ?? "—"}</div>
                      <div className="text-[10px] uppercase tracking-wider text-mist-500">dias</div>
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
function Calculadora({ back }: { back: () => void }) {
  const [aba, setAba] = useState<"vel" | "tempo" | "dist">("vel");

  const [vKm, setVKm] = useState("300");
  const [vSoltura, setVSoltura] = useState("07:00");
  const [vChegada, setVChegada] = useState("09:45");
  const [tKm, setTKm] = useState("300");
  const [tVel, setTVel] = useState("72");
  const [dVel, setDVel] = useState("1200");
  const [dHoras, setDHoras] = useState("2");
  const [dMin, setDMin] = useState("45");
  const [cMmin, setCMmin] = useState("1200");
  const [cKmh, setCKmh] = useState("72");

  const num = (s: string) => parseFloat(s.replace(",", ".")) || 0;

  const velTempoMin = (() => {
    const [hs, ms] = vSoltura.split(":").map(Number);
    const [hc, mc] = vChegada.split(":").map(Number);
    return hc * 60 + mc - (hs * 60 + ms);
  })();
  const velOk = num(vKm) > 0 && velTempoMin > 0;
  const velMmin = velOk ? (num(vKm) * 1000) / velTempoMin : 0;
  const velKmh = velMmin * 0.06;
  const velH = Math.floor(velTempoMin / 60);
  const velM = velTempoMin % 60;

  function classificar(v: number) {
    if (v >= 1400) return { txt: "🏆 Excepcional", cor: "text-gold-300" };
    if (v >= 1200) return { txt: "⚡ Excelente", cor: "text-ok" };
    if (v >= 1100) return { txt: "🏅 Muito boa", cor: "text-info" };
    if (v >= 1000) return { txt: "👍 Boa", cor: "text-info" };
    if (v >= 900) return { txt: "📊 Regular", cor: "text-mist-300" };
    if (v >= 800) return { txt: "⚠️ Abaixo da média", cor: "text-gold-300" };
    return { txt: "🔻 Muito baixa", cor: "text-bad" };
  }
  const velCls = classificar(velMmin);

  const tKmh = num(tVel);
  const tMmin = (tKmh * 1000) / 60;
  const tempoOk = num(tKm) > 0 && tKmh > 0;
  const tempoTotalMin = tempoOk ? (num(tKm) / tKmh) * 60 : 0;
  const tHoras = Math.floor(tempoTotalMin / 60);
  const tMins = Math.round(tempoTotalMin % 60);
  const chegadaPrevista = (() => {
    const total = 7 * 60 + tempoTotalMin;
    const h = Math.floor(total / 60) % 24;
    const m = Math.round(total % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  })();

  const dKmh = num(dVel);
  const dTempoMin = num(dHoras) * 60 + num(dMin);
  const distOk = dKmh > 0 && dTempoMin > 0;
  const distKm = distOk ? (dKmh * dTempoMin) / 60 : 0;

  function convMmin(v: string) { setCMmin(v); setCKmh((num(v) * 0.06).toFixed(0)); }
  function convKmh(v: string) { setCKmh(v); setCMmin((num(v) / 0.06).toFixed(0)); }

  const abas = [
    { id: "vel" as const, label: "⚡ Velocidade" },
    { id: "tempo" as const, label: "⏱️ Tempo" },
    { id: "dist" as const, label: "📏 Distância" },
  ];

  const inp = "w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-center font-display text-[22px] font-bold text-mist-100 outline-none transition focus:border-gold-400";
  const lbl = "mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-mist-500";

  const tabela = [
    { faixa: "≥ 1.400 m/min", kmh: "> 84 km/h", cls: "🏆 Excepcional", cor: "text-gold-300" },
    { faixa: "1.200 – 1.399", kmh: "72 – 83 km/h", cls: "⚡ Excelente", cor: "text-ok" },
    { faixa: "1.100 – 1.199", kmh: "66 – 71 km/h", cls: "🏅 Muito boa", cor: "text-info" },
    { faixa: "1.000 – 1.099", kmh: "60 – 65 km/h", cls: "👍 Boa", cor: "text-info" },
    { faixa: "900 – 999", kmh: "54 – 59 km/h", cls: "📊 Regular", cor: "text-mist-300" },
    { faixa: "800 – 899", kmh: "48 – 53 km/h", cls: "⚠️ Abaixo média", cor: "text-gold-300" },
    { faixa: "< 800 m/min", kmh: "< 48 km/h", cls: "🔻 Muito baixa", cor: "text-bad" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <button onClick={back} className="mb-3 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300 transition hover:text-mist-100">← Voltar</button>
        <h1 className="font-display text-[26px] font-bold tracking-tight sm:text-[30px]">⚡ Calculadora de Velocidade</h1>
        <div className="text-[12.5px] text-mist-500">Calcule velocidade, tempo ou distância na prova</div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {abas.map((a) => (
          <button key={a.id} onClick={() => setAba(a.id)}
            className={`rounded-lg border px-2 py-2.5 text-[12.5px] font-semibold transition ${
              aba === a.id ? "border-gold-400 bg-gold-400 text-ink-950" : "border-ink-700 bg-ink-850 text-mist-300 hover:text-mist-100"
            }`}>
            {a.label}
          </button>
        ))}
      </div>

      {aba === "vel" && (
        <Card className="space-y-4 p-5">
          <div className="text-[12px] font-semibold text-gold-300">🎯 Velocidade = Distância ÷ Tempo de voo</div>
          <div>
            <label className={lbl}>📏 Distância da prova (km)</label>
            <input className={inp} type="number" value={vKm} onChange={(e) => setVKm(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>🕊️ Hora da soltura</label>
              <input className={inp + " text-gold-300"} type="time" value={vSoltura} onChange={(e) => setVSoltura(e.target.value)} /></div>
            <div><label className={lbl}>🏁 Hora da chegada</label>
              <input className={inp + " text-ok"} type="time" value={vChegada} onChange={(e) => setVChegada(e.target.value)} /></div>
          </div>
          {velOk && (
            <Card className="border-gold-400/30 bg-ink-900 p-5">
              <div className="mb-3 text-center text-[12px] text-mist-500">⏱️ Tempo de voo: {velH}h {velM}min ({velTempoMin} min)</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="font-display text-[38px] font-bold text-gold-300">{velMmin.toFixed(0)}</div>
                  <div className="text-[11px] uppercase tracking-wider text-mist-500">metros / minuto</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-[38px] font-bold text-gold-300">{velKmh.toFixed(1)}</div>
                  <div className="text-[11px] uppercase tracking-wider text-mist-500">km / hora</div>
                </div>
              </div>
              <div className={`mt-3 text-center font-display text-[18px] font-bold ${velCls.cor}`}>{velCls.txt}</div>
            </Card>
          )}
        </Card>
      )}

      {aba === "tempo" && (
        <Card className="space-y-4 p-5">
          <div className="text-[12px] font-semibold text-info">🎯 Tempo previsto = Distância ÷ Velocidade</div>
          <div>
            <label className={lbl}>📏 Distância (km)</label>
            <input className={inp} type="number" value={tKm} onChange={(e) => setTKm(e.target.value)} />
          </div>
          <div>
            <label className={lbl}>⚡ Velocidade esperada (km/h)</label>
            <input className={inp} type="number" value={tVel} onChange={(e) => setTVel(e.target.value)} />
            <div className="mt-1 text-center text-[11px] text-mist-500">= {tMmin.toFixed(0)} m/min</div>
          </div>
          {tempoOk && (
            <Card className="border-info/30 bg-ink-900 p-5 text-center">
              <div className="text-[12px] text-mist-500">⏱️ Tempo estimado de voo</div>
              <div className="font-display text-[40px] font-bold text-info">{tHoras}h {tMins}min</div>
              <div className="text-[12px] text-mist-500">{Math.round(tempoTotalMin)} minutos no total</div>
              <div className="mt-3 border-t border-ink-700 pt-3 text-[12px] text-mist-500">
                Soltura às 07:00 — chegada prevista:
                <div className="font-display text-[24px] font-bold text-gold-300">{chegadaPrevista}</div>
              </div>
            </Card>
          )}
        </Card>
      )}

      {aba === "dist" && (
        <Card className="space-y-4 p-5">
          <div className="text-[12px] font-semibold text-mist-300">🎯 Distância = Velocidade × Tempo</div>
          <div>
            <label className={lbl}>⚡ Velocidade (m/min)</label>
            <input className={inp} type="number" value={dVel} onChange={(e) => setDVel(e.target.value)} />
            <div className="mt-1 text-center text-[11px] text-mist-500">= {(num(dVel) * 0.06).toFixed(1)} km/h</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl}>Horas</label>
              <input className={inp} type="number" value={dHoras} onChange={(e) => setDHoras(e.target.value)} /></div>
            <div><label className={lbl}>Minutos</label>
              <input className={inp} type="number" value={dMin} onChange={(e) => setDMin(e.target.value)} /></div>
          </div>
          {distOk && (
            <Card className="border-info/30 bg-ink-900 p-5 text-center">
              <div className="text-[12px] text-mist-500">📏 Distância percorrida</div>
              <div className="font-display text-[44px] font-bold text-info">{distKm.toFixed(1)}<span className="text-[18px]"> km</span></div>
              <div className="text-[12px] text-mist-500">em {dHoras}h {dMin}min</div>
            </Card>
          )}
        </Card>
      )}

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-mist-300">📊 Tabela de Referência de Velocidade</div>
        <div className="space-y-1.5">
          {tabela.map((t, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-[12px]">
              <span className="font-mono text-mist-100">{t.faixa}</span>
              <span className="text-mist-500">{t.kmh}</span>
              <span className={`font-semibold ${t.cor}`}>{t.cls}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 text-[10.5px] text-mist-500">* Referência para pombos-correio. Vento e clima afetam significativamente.</div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-mist-300">🔄 Conversor Rápido m/min ↔ km/h</div>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className={lbl}>m/min</label>
            <input className={inp + " text-info"} type="number" value={cMmin} onChange={(e) => convMmin(e.target.value)} />
          </div>
          <div className="pt-6 text-[18px] text-mist-500">⇄</div>
          <div className="flex-1">
            <label className={lbl}>km/h</label>
            <input className={inp + " text-ok"} type="number" value={cKmh} onChange={(e) => convKmh(e.target.value)} />
          </div>
        </div>
        <div className="mt-2 text-[10.5px] text-mist-500">fórmula: km/h = m/min × 60 ÷ 1000 · m/min = km/h × 1000 ÷ 60</div>
      </Card>
    </div>
  );
}
// ========================= CLIMA =========================
type DiaClima = {
  dia: string; icon: string; cond: string;
  max: number; min: number; chuva: number;
  ventoKmh: number; ventoDir: string;
};

function graus2dir(deg: number): string {
  const dirs = ["N", "NE", "L", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(deg / 45) % 8];
}

function codigo2cond(code: number): { icon: string; cond: string } {
  if (code === 0) return { icon: "☀️", cond: "Céu limpo" };
  if (code <= 2) return { icon: "🌤️", cond: "Parcialmente nublado" };
  if (code === 3) return { icon: "☁️", cond: "Nublado" };
  if (code <= 48) return { icon: "🌫️", cond: "Neblina" };
  if (code <= 67) return { icon: "🌧️", cond: "Chuva" };
  if (code <= 77) return { icon: "🌨️", cond: "Neve" };
  if (code <= 82) return { icon: "🌦️", cond: "Pancadas" };
  if (code <= 99) return { icon: "⛈️", cond: "Tempestade" };
  return { icon: "🌤️", cond: "Variável" };
}

function ventoQualidade(kmh: number): { txt: string; cor: string } {
  if (kmh < 10) return { txt: "🟢 Ideal para voo", cor: "text-ok" };
  if (kmh < 25) return { txt: "🟡 Moderado", cor: "text-gold-300" };
  if (kmh < 40) return { txt: "🟠 Forte — cautela", cor: "text-info" };
  return { txt: "🔴 Muito forte — risco", cor: "text-bad" };
}

function Clima({ back }: { back: () => void }) {
  const { provas } = useProvas();
  const { pombal, lat: pLat, lon: pLon } = usePombal();
  const [dias, setDias] = useState<DiaClima[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(false);
  const [local, setLocal] = useState("pombal");

  const provaSel = provas.find((p) => p.id === local);
  const lat = provaSel ? provaSel.lat : pLat;
  const lon = provaSel ? provaSel.lon : pLon;
  const nomeLocal = provaSel ? `${provaSel.city} — ${provaSel.uf}` : pombal.nome;

  useEffect(() => {
    let ativo = true;
    setLoading(true);
    setErro(false);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=America%2FSao_Paulo&forecast_days=7`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (!ativo) return;
        const d = data.daily;
        if (!d || !d.time) { setErro(true); setLoading(false); return; }
        const nomeDias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
        const lista: DiaClima[] = d.time.map((t: string, i: number) => {
          const dt = new Date(t + "T12:00:00");
          const { icon, cond } = codigo2cond(d.weather_code[i]);
          return {
            dia: i === 0 ? "Hoje" : nomeDias[dt.getDay()],
            icon, cond,
            max: Math.round(d.temperature_2m_max[i]),
            min: Math.round(d.temperature_2m_min[i]),
            chuva: d.precipitation_probability_max[i] ?? 0,
            ventoKmh: Math.round(d.wind_speed_10m_max[i]),
            ventoDir: graus2dir(d.wind_direction_10m_dominant[i]),
          };
        });
        setDias(lista);
        setLoading(false);
      })
      .catch(() => { if (ativo) { setErro(true); setLoading(false); } });
    return () => { ativo = false; };
  }, [lat, lon]);

  const hoje = dias[0];
  const ventoHoje = hoje ? ventoQualidade(hoje.ventoKmh) : null;

  return (
    <div className="space-y-4">
      <div>
        <button onClick={back} className="mb-3 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300 transition hover:text-mist-100">← Voltar</button>
        <h1 className="font-display text-[26px] font-bold tracking-tight sm:text-[30px]">🌤️ Clima — 7 dias</h1>
        <div className="text-[12.5px] text-mist-500">Previsão + vento para {nomeLocal}</div>
      </div>

      <Card className="p-5">
        <label className="mb-1.5 block text-[12px] font-medium text-mist-300">📍 Local da previsão</label>
        <select value={local} onChange={(e) => setLocal(e.target.value)} className="w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-[14px] text-mist-100 outline-none transition focus:border-gold-400">
          <option value="pombal">🏠 {pombal.nome}</option>
          {provas.filter((p) => !p.done).map((p) => (
            <option key={p.id} value={p.id}>🏁 #{p.n} {p.city} — {p.uf}</option>
          ))}
        </select>
      </Card>

      {loading && <Card className="p-8 text-center text-[13px] text-mist-500">🌍 Carregando previsão...</Card>}

      {erro && !loading && (
        <Card className="p-8 text-center text-[13px] text-bad">
          ⚠️ Não foi possível carregar o clima.<br />
          <span className="text-[11px] text-mist-500">Verifique sua conexão com a internet.</span>
        </Card>
      )}

      {!loading && !erro && hoje && (
        <>
          <Card glow className="p-5 sm:p-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">Hoje em {nomeLocal}</div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="text-[56px] leading-none">{hoje.icon}</div>
                <div>
                  <div className="font-display text-[44px] font-bold leading-none">{hoje.max}°</div>
                  <div className="text-[13px] text-mist-500">mín {hoje.min}° · {hoje.cond}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-[26px] font-bold text-info">💨 {hoje.ventoKmh}<span className="text-[14px]"> km/h</span></div>
                <div className="text-[12px] text-mist-500">Direção {hoje.ventoDir} · 💧 {hoje.chuva}% chuva</div>
              </div>
            </div>
            {ventoHoje && (
              <div className={`mt-4 rounded-lg border border-ink-700 bg-ink-900 px-4 py-2.5 text-center text-[13px] font-semibold ${ventoHoje.cor}`}>
                {ventoHoje.txt}
              </div>
            )}
          </Card>

          <div>
            <div className="mb-2 text-[13px] font-semibold text-mist-300">📅 Próximos 7 dias</div>
            <div className="space-y-2">
              {dias.map((d, i) => {
                const vq = ventoQualidade(d.ventoKmh);
                return (
                  <Card key={i} className="flex items-center gap-3 p-3 sm:p-4">
                    <div className="w-12 shrink-0 font-display text-[13px] font-semibold text-mist-100">{d.dia}</div>
                    <div className="text-[26px]">{d.icon}</div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] text-mist-300">{d.cond}</div>
                      <div className="text-[11px] text-mist-500">💧 {d.chuva}% chuva</div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className={`text-[12px] font-semibold ${vq.cor}`}>💨 {d.ventoKmh} km/h {d.ventoDir}</div>
                    </div>
                    <div className="w-16 shrink-0 text-right font-display">
                      <span className="text-[16px] font-bold text-mist-100">{d.max}°</span>
                      <span className="text-[13px] text-mist-500"> {d.min}°</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          <Card className="p-4 text-[11.5px] text-mist-500">📡 Dados: Open-Meteo · Vento a 10m · Fuso America/Sao_Paulo</Card>
        </>
      )}
    </div>
  );
}

// ========================= MAPA (Graus/Min/Seg) =========================
function Mapa({ back }: { back: () => void }) {
  const { provas } = useProvas();
  const { pombal, setPombal, lat: pLat, lon: pLon } = usePombal();
  const [sel, setSel] = useState(provas.find((p) => !p.done)?.id ?? provas[0]?.id ?? "");
  const [editando, setEditando] = useState(false);
  const provaSel = provas.find((p) => p.id === sel);

  function distancia(la1: number, lo1: number, la2: number, lo2: number): number {
    const R = 6371;
    const dLat = ((la2 - la1) * Math.PI) / 180;
    const dLon = ((lo2 - lo1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((la1 * Math.PI) / 180) * Math.cos((la2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  const nInp = "w-full rounded-lg border border-ink-700 bg-ink-900 px-2 py-2 text-center font-mono text-[14px] text-mist-100 outline-none focus:border-gold-400";
  const selInp = "rounded-lg border border-ink-700 bg-ink-900 px-2 py-2 text-[14px] text-mist-100 outline-none focus:border-gold-400";
  const setP = (campo: keyof Pombal, v: any) => setPombal({ ...pombal, [campo]: v });

  return (
    <div className="space-y-4">
      <div>
        <button onClick={back} className="mb-3 rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300 transition hover:text-mist-100">← Voltar</button>
        <h1 className="font-display text-[26px] font-bold tracking-tight sm:text-[30px]">🗺️ Mapa de Solturas</h1>
        <div className="text-[12.5px] text-mist-500">Rota do pombal até os locais de prova</div>
      </div>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[13px] font-semibold text-gold-300">🏠 {pombal.nome}</div>
            <div className="font-mono text-[11px] text-mist-500">
              {pombal.latG}° {pombal.latM}' {pombal.latS}" {pombal.latHem} · {pombal.lonG}° {pombal.lonM}' {pombal.lonS}" {pombal.lonHem}
            </div>
          </div>
          <button onClick={() => setEditando(!editando)} className="rounded-md border border-ink-700 bg-ink-900 px-3 py-1.5 text-[12px] text-mist-300 transition hover:text-mist-100">
            {editando ? "✔ Fechar" : "⚙️ Configurar"}
          </button>
        </div>

        {editando && (
          <div className="mt-4 space-y-4 border-t border-ink-700 pt-4">
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-mist-500">Nome do pombal</label>
              <input value={pombal.nome} onChange={(e) => setP("nome", e.target.value)}
                className="w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-[14px] text-mist-100 outline-none focus:border-gold-400" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-mist-500">Latitude (Graus / Min / Seg)</label>
              <div className="flex items-center gap-2">
                <input type="number" className={nInp} value={pombal.latG} onChange={(e) => setP("latG", parseFloat(e.target.value) || 0)} />
                <span className="text-mist-500">°</span>
                <input type="number" className={nInp} value={pombal.latM} onChange={(e) => setP("latM", parseFloat(e.target.value) || 0)} />
                <span className="text-mist-500">'</span>
                <input type="number" step="any" className={nInp} value={pombal.latS} onChange={(e) => setP("latS", parseFloat(e.target.value) || 0)} />
                <span className="text-mist-500">"</span>
                <select className={selInp} value={pombal.latHem} onChange={(e) => setP("latHem", e.target.value)}>
                  <option value="S">S</option><option value="N">N</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] uppercase tracking-wider text-mist-500">Longitude (Graus / Min / Seg)</label>
              <div className="flex items-center gap-2">
                <input type="number" className={nInp} value={pombal.lonG} onChange={(e) => setP("lonG", parseFloat(e.target.value) || 0)} />
                <span className="text-mist-500">°</span>
                <input type="number" className={nInp} value={pombal.lonM} onChange={(e) => setP("lonM", parseFloat(e.target.value) || 0)} />
                <span className="text-mist-500">'</span>
                <input type="number" step="any" className={nInp} value={pombal.lonS} onChange={(e) => setP("lonS", parseFloat(e.target.value) || 0)} />
                <span className="text-mist-500">"</span>
                <select className={selInp} value={pombal.lonHem} onChange={(e) => setP("lonHem", e.target.value)}>
                  <option value="O">O</option><option value="L">L</option>
                </select>
              </div>
            </div>
            <div className="rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-center font-mono text-[11px] text-ok">
              📍 Decimal: {pLat.toFixed(5)}, {pLon.toFixed(5)}
            </div>
            <div className="text-[10.5px] text-mist-500">💡 Use os mesmos valores da sua ficha de concorrente (Federação).</div>
          </div>
        )}
      </Card>

      <Card className="p-5">
        <div className="relative mx-auto max-w-[420px]">
          <div className="absolute left-1/2 top-4 bottom-4 w-0.5 -translate-x-1/2 bg-gradient-to-b from-bad via-info to-gold-300" />
          <div className="space-y-3">
            {[...provas].reverse().map((p) => {
              const cor = p.diff === "Fundo" ? "bg-bad" : p.diff === "Meio Fundo" ? "bg-info" : "bg-ok";
              const isSel = p.id === sel;
              return (
                <button key={p.id} onClick={() => setSel(p.id)}
                  className={`relative flex w-full items-center gap-3 rounded-lg border px-3 py-2 transition ${isSel ? "border-gold-400 bg-gold-400/10" : "border-transparent hover:bg-ink-900"}`}>
                  <span className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cor} font-display text-[12px] font-bold text-ink-950`}>{p.n}</span>
                  <div className="min-w-0 flex-1 text-left">
                    <div className="truncate text-[13px] font-semibold text-mist-100">{p.city} — {p.uf}</div>
                    <div className="text-[11px] text-mist-500">{p.km} km · {p.diff}</div>
                  </div>
                  {p.done && <span className="text-[12px] text-ok">✓</span>}
                </button>
              );
            })}
            <div className="relative flex items-center gap-3 rounded-lg border border-gold-400/50 bg-gold-400/10 px-3 py-2">
              <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 text-[14px]">🏠</span>
              <div className="text-[13px] font-semibold text-gold-300">{pombal.nome} (chegada)</div>
            </div>
          </div>
        </div>
      </Card>

      {provaSel && (
        <>
          <Card glow className="overflow-hidden">
            <iframe
              key={provaSel.id + pLat}
              title="Mapa"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${Math.min(pLon, provaSel.lon) - 0.5},${Math.min(pLat, provaSel.lat) - 0.5},${Math.max(pLon, provaSel.lon) + 0.5},${Math.max(pLat, provaSel.lat) + 0.5}&layer=mapnik&marker=${provaSel.lat},${provaSel.lon}`}
              className="h-[300px] w-full border-0"
              loading="lazy"
            />
          </Card>

          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4 text-center">
              <div className="text-[11px] text-mist-500">📏 Distância oficial</div>
              <div className="font-display text-[26px] font-bold text-gold-300">{provaSel.km}<span className="text-[13px]"> km</span></div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-[11px] text-mist-500">📐 Distância reta</div>
              <div className="font-display text-[26px] font-bold text-info">{distancia(pLat, pLon, provaSel.lat, provaSel.lon)}<span className="text-[13px]"> km</span></div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-[11px] text-mist-500">🏆 Categoria</div>
              <div className="font-display text-[16px] font-bold text-mist-100">{provaSel.diff}</div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}