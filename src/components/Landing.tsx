import { useEffect, type ReactNode } from "react";
import { PigeonLogo } from "./PigeonLogo";
import { hasSupabase } from "../lib/supabase";

type Props = {
  onSignup: () => void;
  onSignin: () => void;
};

export function Landing({ onSignup, onSignin }: Props) {
  useLandingReveal();

  return (
    <div className="relative min-h-screen overflow-hidden bg-night text-mist-100">
      <Ambient />
      <TopBar onSignup={onSignup} onSignin={onSignin} />
      <Hero onSignup={onSignup} />
      <TrustStrip />
      <Bento />
      <Steps />
      <FinalCTA onSignup={onSignup} onSignin={onSignin} />
      <Footer />
    </div>
  );
}

function TopBar({ onSignup, onSignin }: Props) {
  return (
    <header className="relative z-20 flex items-center justify-between px-6 py-5 sm:px-10">
      <div className="flex items-center gap-2">
        <PigeonLogo size={30} interactive={false} />
        <span className="font-display text-[16px] font-semibold tracking-tight">
          PigeonMaster
        </span>
        <span className="ml-1 rounded-full border border-ink-700 bg-ink-850 px-1.5 py-0.5 font-mono text-[10px] text-mist-500">
          AI
        </span>
      </div>

      <nav className="hidden items-center gap-6 text-[13px] text-mist-300 md:flex">
        <a href="#modulos" className="transition hover:text-mist-100">Módulos</a>
        <a href="#como" className="transition hover:text-mist-100">Como funciona</a>
        <a href="#preco" className="transition hover:text-mist-100">Preço</a>
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={onSignin}
          className="rounded-md px-3 py-1.5 text-[13px] text-mist-300 transition hover:text-mist-100"
        >
          Entrar
        </button>
        <button
          onClick={onSignup}
          className="rounded-md bg-gold-400 px-3.5 py-1.5 text-[13px] font-semibold text-ink-950 transition hover:bg-gold-300"
        >
          Começar grátis
        </button>
      </div>
    </header>
  );
}

function Hero({ onSignup }: { onSignup: () => void }) {
  return (
    <section className="relative z-10 mx-auto grid max-w-[1180px] gap-12 px-6 pb-16 pt-8 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
      <div className="reveal in">
        <div className="inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-850/70 px-3 py-1 text-[11.5px] text-mist-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-400 live-dot" />
          ERP de columbofilia · v1.0
        </div>

        <h1 className="mt-5 font-display text-[44px] font-semibold leading-[0.98] tracking-tight sm:text-[64px]">
          O pombal
          <br />
          <span className="text-gold-300">inteiro</span> na palma
          <br />
          da mão.
        </h1>

        <p className="mt-6 max-w-[34ch] text-[15.5px] leading-relaxed text-mist-300">
          Cadastre pombos, monte lotes, registre voos e acompanhe o desempenho —
          tudo sincronizado na nuvem. Feito por criadores, para criadores.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            onClick={onSignup}
            className="sheen relative overflow-hidden rounded-lg bg-gold-400 px-5 py-3 text-[14.5px] font-semibold text-ink-950 shadow-[0_18px_40px_-18px_rgba(245,181,10,0.75)] transition hover:bg-gold-300"
          >
            Começar grátis — sem cartão
          </button>

          <a
            href="#modulos"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink-700 bg-ink-850/60 px-4 py-3 text-[14px] text-mist-100 transition hover:border-ink-600"
          >
            Ver módulos
          </a>
        </div>

        <div className="mt-8 flex items-center gap-5 text-[12px] text-mist-500">
          <span className="inline-flex items-center gap-1.5">
            <Dot className="bg-ok" /> {hasSupabase ? "Supabase ativo" : "Funciona offline"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Dot className="bg-gold-400" /> Pombal · Lotes · Voos
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Dot className="bg-info" /> Relatórios
          </span>
        </div>
      </div>

      <LivePanel />
    </section>
  );
}

function LivePanel() {
  const birds = [
    { n: "Asa Negra", r: "BR-24-1042", s: "M", st: "Em voo" },
    { n: "Veludo", r: "BR-24-0817", s: "F", st: "Pousado" },
    { n: "Trovão", r: "BR-23-2290", s: "M", st: "Em voo" },
    { n: "Safira", r: "BR-24-1133", s: "F", st: "Descanso" },
  ];

  return (
    <div className="reveal in relative" style={{ animationDelay: "120ms" }}>
      <div className="relative overflow-hidden rounded-2xl border border-ink-700 bg-gradient-to-b from-ink-800 to-ink-950 p-4 shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)]">
        <div className="relative flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-mist-500">
              Hoje · Pombal
            </div>
            <div className="font-display text-[20px] font-semibold">
              14 pombos · 2 em voo
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ok/40 bg-ok/10 px-2 py-0.5 text-[11px] text-ok">
            <span className="h-1.5 w-1.5 rounded-full bg-ok live-dot" /> ao vivo
          </span>
        </div>

        <div className="relative mt-1 grid grid-cols-3 gap-2">
          {[
            { k: "Em voo", v: 2, c: "text-gold-300" },
            { k: "Pousados", v: 10, c: "text-ok" },
            { k: "Descanso", v: 2, c: "text-mist-300" },
          ].map((s) => (
            <div key={s.k} className="rounded-lg border border-ink-700 bg-ink-900/70 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-mist-500">{s.k}</div>
              <div className={`font-display text-[20px] font-semibold ${s.c}`}>{s.v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative -mt-4 ml-6 overflow-hidden rounded-2xl border border-ink-700 bg-ink-850/95 p-3 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur">
        <div className="mb-1 flex items-center justify-between px-1 pt-1 text-[11px] uppercase tracking-[0.14em] text-mist-500">
          <span>Atividade recente</span>
          <span className="text-mist-700">hoje</span>
        </div>
        <ul className="space-y-1">
          {birds.map((b) => (
            <li
              key={b.r}
              className="flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-ink-800/70"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-md font-display text-[12px] font-semibold ${
                  b.s === "M" ? "bg-info/15 text-info" : "bg-gold-400/15 text-gold-300"
                }`}
              >
                {b.n[0]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] text-mist-100">{b.n}</div>
                <div className="font-mono text-[10.5px] text-mist-500">{b.r}</div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10.5px] ${
                  b.st === "Em voo"
                    ? "bg-gold-400/15 text-gold-300"
                    : b.st === "Pousado"
                      ? "bg-ok/15 text-ok"
                      : "bg-ink-800 text-mist-500"
                }`}
              >
                {b.st}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TrustStrip() {
  return (
    <section className="relative z-10 mx-auto max-w-[1180px] px-6 py-6 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-ink-700 py-5 text-mist-500">
        <span className="text-[12px] uppercase tracking-[0.18em]">
          confiam no PigeonMaster
        </span>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2 font-display text-[14px] font-medium tracking-tight text-mist-300">
          <span>CoopAvícola</span>
          <span>NutriBird</span>
          <span>Pombal.io</span>
          <span>GranjaMaster</span>
          <span>AviaSoft</span>
        </div>
      </div>
    </section>
  );
}

function Bento() {
  return (
    <section id="modulos" className="relative z-10 mx-auto max-w-[1180px] px-6 py-16 sm:px-10">
      <div className="mb-8 max-w-[40ch]">
        <div className="text-[12px] uppercase tracking-[0.18em] text-gold-300">Módulos</div>
        <h2 className="mt-2 font-display text-[32px] font-semibold tracking-tight sm:text-[40px]">
          Um app. Todo o pombal.
        </h2>
        <p className="mt-3 text-[15px] text-mist-300">
          Cada módulo é pensado para o dia a dia do criador.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-6 lg:grid-rows-2">
        <BentoCard
          className="lg:col-span-3 lg:row-span-2"
          accent="gold"
          title="Pombal"
          kicker="Cadastro mestre"
          desc="Anilha, sexo, linhagem, nascimento e observações."
          visual={<PombalVisual />}
        />
        <BentoCard
          className="lg:col-span-3"
          accent="info"
          title="Voos & Provas"
          kicker="Performance"
          desc="Registre solturas com distância, data, local e os pombos que voaram."
          visual={<FlightsVisual />}
        />
        <BentoCard
          className="lg:col-span-2"
          accent="ok"
          title="Lotes"
          kicker="Organização"
          desc="Agrupe pombos por finalidade."
          visual={<FlockVisual />}
        />
        <BentoCard
          className="lg:col-span-2"
          accent="warn"
          title="Relatórios"
          kicker="Em breve"
          desc="Desempenho por linhagem, velocidade média e taxa de retorno."
          visual={<ChartVisual />}
        />
        <BentoCard
          className="lg:col-span-2"
          accent="gold"
          title="Assistente IA"
          kicker="Em breve"
          desc="Pergunte ao PigeonMaster quais pombos voaram melhor."
          visual={<AiVisual />}
        />
      </div>
    </section>
  );
}

function BentoCard({
  className = "",
  accent,
  title,
  kicker,
  desc,
  visual,
}: {
  className?: string;
  accent: "gold" | "info" | "ok" | "warn";
  title: string;
  kicker: string;
  desc: string;
  visual: ReactNode;
}) {
  const ring = {
    gold: "hover:border-gold-400/50",
    info: "hover:border-info/50",
    ok: "hover:border-ok/50",
    warn: "hover:border-warn/50",
  }[accent];

  const text = {
    gold: "text-gold-300",
    info: "text-info",
    ok: "text-ok",
    warn: "text-warn",
  }[accent];

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-ink-700 bg-ink-850 p-5 transition ${ring} ${className}`}
    >
      <div>
        <div className={`text-[11px] uppercase tracking-[0.16em] ${text}`}>{kicker}</div>
        <h3 className="mt-1 font-display text-[22px] font-semibold tracking-tight text-mist-100">
          {title}
        </h3>
      </div>
      <p className="mt-2 max-w-[36ch] text-[13.5px] leading-relaxed text-mist-300">{desc}</p>
      <div className="mt-4">{visual}</div>
    </article>
  );
}

function PombalVisual() {
  return <div className="text-sm text-mist-300">Cadastro inteligente de pombos</div>;
}
function FlightsVisual() {
  return <div className="text-sm text-mist-300">Histórico e métricas de voo</div>;
}
function FlockVisual() {
  return <div className="text-sm text-mist-300">Agrupamento por lotes</div>;
}
function ChartVisual() {
  return <div className="text-sm text-mist-300">Relatórios em construção</div>;
}
function AiVisual() {
  return <div className="text-sm text-mist-300">Assistente analítico em breve</div>;
}

function Steps() {
  const steps = [
    { n: "01", t: "Crie sua conta", d: "Grátis, sem cartão." },
    { n: "02", t: "Cadastre o pombal", d: "Importe anilhas ou comece do zero." },
    { n: "03", t: "Acompanhe e decida", d: "Use relatórios para orientar manejo." },
  ];

  return (
    <section id="como" className="relative z-10 mx-auto max-w-[1180px] px-6 py-16 sm:px-10">
      <div className="mb-10 max-w-[40ch]">
        <div className="text-[12px] uppercase tracking-[0.18em] text-gold-300">Como funciona</div>
        <h2 className="mt-2 font-display text-[32px] font-semibold tracking-tight sm:text-[40px]">
          Três passos. Um pombal digital.
        </h2>
      </div>
      <ol className="relative grid gap-6 md:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className="reveal in relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-400/40 bg-ink-850 font-display text-[16px] font-semibold text-gold-300">
              {s.n}
            </div>
            <h3 className="mt-4 font-display text-[18px] font-semibold text-mist-100">{s.t}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-mist-300">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FinalCTA({
  onSignup,
  onSignin,
}: {
  onSignup: () => void;
  onSignin: () => void;
}) {
  return (
    <section id="preco" className="relative z-10 mx-auto max-w-[1180px] px-6 pb-20 sm:px-10">
      <div className="relative overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-ink-800 via-ink-850 to-ink-950 p-8 sm:p-12">
        <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <div className="text-[12px] uppercase tracking-[0.18em] text-gold-300">
              Grátis para começar
            </div>
            <h2 className="mt-2 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
              Leve seu pombal para a nuvem hoje.
            </h2>
            <p className="mt-3 max-w-[46ch] text-[15px] text-mist-300">
              Sem cartão, sem pegadinha.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <button
              onClick={onSignup}
              className="sheen relative w-full overflow-hidden rounded-xl bg-gold-400 px-5 py-4 text-[15px] font-semibold text-ink-950 transition hover:bg-gold-300 lg:w-auto"
            >
              Criar conta grátis
            </button>
            <div className="text-[12px] text-mist-500">
              Já tem conta?{" "}
              <button
                onClick={onSignin}
                className="text-gold-300 underline-offset-2 hover:underline"
              >
                Entrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 border-t border-ink-700 px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 text-[12.5px] text-mist-500">
        <div className="flex items-center gap-2">
          <PigeonLogo size={22} interactive={false} />
          <span className="font-display text-[13px] text-mist-300">PigeonMaster AI</span>
          <span className="text-mist-700">· © {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}

function Ambient() {
  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />
    </>
  );
}

function Dot({ className }: { className: string }) {
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${className}`} />;
}

function useRevealOnScroll() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export function useLandingReveal() {
  useRevealOnScroll();
}
