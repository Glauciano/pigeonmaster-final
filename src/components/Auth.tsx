import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { PigeonLogo } from "./PigeonLogo";
import * as db from "../lib/db";
import { hasSupabase } from "../lib/supabase";

type Props = {
  onSuccess: (user: db.User) => void;
  initialMode?: "signup" | "signin";
  onBack?: () => void;
};

type Mode = "signup" | "signin";
type Field = "name" | "email" | "password";

export function Auth({ onSuccess, initialMode = "signup", onBack }: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    name: false,
    email: false,
    password: false,
  });

  const emailOk = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), [email]);
  const pwOk = password.length >= 6;
  const nameOk = name.trim().length >= 2;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && !nameOk) {
      setError("Informe seu nome para continuar.");
      return;
    }

    if (!emailOk) {
      setError("E-mail inválido. Confira e tente novamente.");
      return;
    }

    if (!pwOk) {
      setError("A senha precisa ter ao menos 6 caracteres.");
      return;
    }

    setLoading(true);

    try {
      const res =
        mode === "signup"
          ? await db.signUp({ name: name.trim(), email, password })
          : await db.signIn(email, password);

      if (res.error) setError(res.error);
      else if (res.user) onSuccess(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-night">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />

      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <button type="button" onClick={onBack} className="flex items-center gap-2">
          <PigeonLogo size={28} interactive={false} />
          <span className="font-display text-[15px] font-semibold tracking-tight text-mist-100">
            PigeonMaster
          </span>
        </button>
        <BackendChip />
      </div>

      <main className="relative z-10 flex flex-col items-center px-6 pb-16 pt-10">
        <PigeonLogo size={72} />
        <h1 className="mt-5 font-display text-[34px] font-semibold tracking-tight text-mist-100">
          {mode === "signup" ? "Criar Conta" : "Entrar"}
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-6 w-full max-w-[460px] rounded-xl border border-ink-700 bg-ink-850/80 p-5 backdrop-blur-sm sm:p-6"
        >
          {error && (
            <div className="mb-5 rounded-lg border border-bad/40 bg-bad/10 px-3.5 py-3 text-[13.5px] text-bad">
              {error}
            </div>
          )}

          {mode === "signup" && (
            <FieldWrap label="Seu nome" ok={nameOk && touched.name} error={touched.name && !nameOk}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                placeholder="Seu nome"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3.5 py-3 text-[15px] text-mist-100"
              />
            </FieldWrap>
          )}

          <FieldWrap label="E-mail" ok={emailOk && touched.email} error={touched.email && !emailOk}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              placeholder="voce@exemplo.com"
              className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3.5 py-3 text-[15px] text-mist-100"
            />
          </FieldWrap>

          <FieldWrap label="Senha" ok={pwOk && touched.password} error={touched.password && !pwOk}>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                placeholder="••••••••"
                className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3.5 py-3 pr-20 text-[15px] text-mist-100"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-xs text-mist-500 hover:text-gold-300"
              >
                {showPw ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </FieldWrap>

          <button
            type="submit"
            disabled={loading}
            className="sheen relative mt-6 flex w-full items-center justify-center overflow-hidden rounded-lg bg-gold-400 px-4 py-3 text-[15px] font-semibold text-ink-950 transition hover:bg-gold-300 disabled:opacity-70"
          >
            {loading
              ? mode === "signup"
                ? "Criando conta..."
                : "Entrando..."
              : mode === "signup"
                ? "Criar Conta Grátis"
                : "Entrar no PigeonMaster"}
          </button>

          <p className="mt-4 text-center text-[12.5px] text-mist-500">
            {mode === "signup" ? "Já tem conta? " : "Novo aqui? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signup" ? "signin" : "signup");
                setError(null);
              }}
              className="font-medium text-gold-300 underline-offset-2 hover:underline"
            >
              {mode === "signup" ? "Entrar" : "Criar conta"}
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}

function BackendChip() {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${
        hasSupabase ? "border-ok/40 bg-ok/10 text-ok" : "border-ink-700 bg-ink-850 text-mist-500"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${hasSupabase ? "bg-ok live-dot" : "bg-mist-700"}`} />
      {hasSupabase ? "Supabase" : "Demo local"}
    </span>
  );
}

function FieldWrap({
  label,
  children,
  ok,
  error,
}: {
  label: ReactNode;
  children: ReactNode;
  ok?: boolean;
  error?: boolean;
}) {
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">
        <span>{label}</span>
        {ok && <span className="text-ok">ok</span>}
        {error && !ok && <span className="text-bad">revise</span>}
      </span>
      {children}
    </label>
  );
}
