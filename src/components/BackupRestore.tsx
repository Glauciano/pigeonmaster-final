import { useMemo, useRef, useState, type ReactNode } from "react";

type StoreCheck = {
  key: string;
  label: string;
  status: "ok" | "vazio";
};

export function BackupRestore({ onBack }: { onBack: () => void }) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string>("");

  const keys = [
    { key: "pm.provas", label: "provas" },
    { key: "pm.financeiro", label: "financeiro" },
    { key: "pm.users", label: "usuários" },
    { key: "pm.session", label: "sessão" },
    { key: "pm.pigeons", label: "pombos" },
    { key: "pm.misturas", label: "misturas" },
    { key: "pm.receitas.custom", label: "receitas" },
    { key: "pm.suplementos.extras", label: "suplementos" },
    { key: "pm.protocolos.ingredientes", label: "protocolos" },
  ];

  const checks = useMemo<StoreCheck[]>(() => {
    return keys.map((k) => {
      const raw = localStorage.getItem(k.key);
      return {
        key: k.key,
        label: k.label,
        status: raw ? "ok" : "vazio",
      };
    });
  }, [msg]);

  const summary = useMemo(() => {
    const total = checks.length;
    const ok = checks.filter((c) => c.status === "ok").length;
    const vazio = total - ok;

    return { total, ok, vazio };
  }, [checks]);

  function handleBackup() {
    const backup: Record<string, unknown> = {};
    keys.forEach(({ key }) => {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          backup[key] = JSON.parse(raw);
        } catch {
          backup[key] = raw;
        }
      }
    });

    const payload = {
      app: "PigeonMaster AI",
      version: "1.0",
      createdAt: new Date().toISOString(),
      data: backup,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-pigeonmaster-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setMsg("✅ Backup gerado com sucesso.");
  }

  function triggerRestore() {
    fileRef.current?.click();
  }

  function handleRestore(file: File) {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        const parsed = JSON.parse(text);

        if (!parsed?.data || typeof parsed.data !== "object") {
          setMsg("❌ Arquivo inválido.");
          return;
        }

        Object.entries(parsed.data).forEach(([key, value]) => {
          localStorage.setItem(key, JSON.stringify(value));
        });

        setMsg("✅ Backup restaurado com sucesso.");
      } catch {
        setMsg("❌ Não foi possível restaurar o backup.");
      }
    };

    reader.readAsText(file);
  }

  function handleResetAll() {
    const ok = window.confirm("Tem certeza que deseja apagar todos os dados locais?");
    if (!ok) return;

    keys.forEach(({ key }) => localStorage.removeItem(key));
    setMsg("⚠️ Dados locais removidos.");
  }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300">
        ← Voltar
      </button>

      <div>
        <h2 className="font-display text-[28px] font-bold tracking-tight">
          💾 Backup & Restauração
        </h2>
        <div className="text-[13px] text-mist-500">
          Proteja e recupere os dados do app
        </div>
      </div>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📊 Dados atuais</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <MiniStat label="Perfis" value={String(summary.total)} />
          <MiniStat label="Ativos" value={String(summary.ok)} />
          <MiniStat label="Vazios" value={String(summary.vazio)} />
          <MiniStat label="Backup" value="Pronto" />
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📤 Fazer backup</div>
        <button
          onClick={handleBackup}
          className="w-full rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 hover:bg-gold-300"
        >
          💾 Baixar Backup
        </button>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">📥 Restaurar backup</div>
        <button
          onClick={triggerRestore}
          className="w-full rounded-lg border border-dashed border-gold-400/40 bg-gold-400/5 px-4 py-3 text-[14px] font-semibold text-gold-300 hover:bg-gold-400/10"
        >
          📂 Selecionar arquivo de backup
        </button>

        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleRestore(file);
          }}
        />
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-gold-300">🧾 Situação dos dados</div>
        <div className="space-y-2">
          {checks.map((c) => (
            <div key={c.key} className="flex items-center justify-between border-b border-ink-700 pb-2 text-[12px] last:border-0">
              <span className="text-mist-300">{c.label}</span>
              <span className={c.status === "ok" ? "text-ok" : "text-bad"}>
                {c.status === "ok" ? "✔ ativo" : "vazio"}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-3 text-[13px] font-semibold text-bad">⚠ Resetar tudo</div>
        <button
          onClick={handleResetAll}
          className="w-full rounded-lg border border-bad/40 bg-bad/10 px-4 py-3 text-[14px] font-semibold text-bad hover:bg-bad/20"
        >
          🗑 Resetar
        </button>
      </Card>

      {msg && (
        <Card className="p-4">
          <div className="text-[13px] text-mist-200">{msg}</div>
        </Card>
      )}
    </div>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-ink-700 bg-ink-850 ${className}`}>{children}</div>;
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900/60 p-4 text-center">
      <div className="text-[11px] uppercase tracking-wider text-mist-500">{label}</div>
      <div className="mt-2 font-display text-[22px] font-bold text-gold-300">{value}</div>
    </div>
  );
}