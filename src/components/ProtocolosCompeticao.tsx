import { useMemo, useState, type ReactNode } from "react";
import { useLocal, uid } from "../lib/useLocal";

type Categoria = "Velocidade" | "Meio Fundo" | "Fundo" | "Mix Final";

type DiaPlano = {
  id: string;
  dia: string;
  cor: string;
  titulo: string;
  descricao: string;
  dose?: string;
  destaque?: boolean;
};

type DoseCategoria = {
  id: string;
  nome: string;
  dose: string;
  nota: string;
  cor: string;
};

type IngredienteLivre = {
  id: string;
  nome: string;
  qtd: string;
  obs: string;
};

const BASE_VELOCIDADE: DiaPlano[] = [
  { id: uid(), dia: "Domingo", cor: "bg-blue-500", titulo: "Recuperação", descricao: "Pós-prova, descanso leve, eletrólitos e água." },
  { id: uid(), dia: "Segunda", cor: "bg-lime-500", titulo: "Limpeza", descricao: "Desintoxicação e hidratação estável." },
  { id: uid(), dia: "Terça", cor: "bg-red-500", titulo: "Treino Explosivo", descricao: "Solta curta e intensa. Foco em velocidade." },
  { id: uid(), dia: "Quarta", cor: "bg-violet-500", titulo: "Treino Técnico", descricao: "Solta média, manutenção do retorno." },
  { id: uid(), dia: "Quinta", cor: "bg-yellow-400", titulo: "Carga Energética", descricao: "Pré-prova com reforço estratégico.", dose: "5g/pombo", destaque: true },
  { id: uid(), dia: "Sexta", cor: "bg-sky-500", titulo: "Encestamento", descricao: "Alimentação leve, hidratação controlada." },
  { id: uid(), dia: "Sábado", cor: "bg-yellow-300", titulo: "PROVA", descricao: "Dia de competição. Água limpa sempre." },
];

const BASE_MEIO_FUNDO: DiaPlano[] = [
  { id: uid(), dia: "Domingo", cor: "bg-blue-500", titulo: "Recuperação", descricao: "Descanso, eletrólitos e água leve." },
  { id: uid(), dia: "Segunda", cor: "bg-lime-500", titulo: "Recuperação Ativa", descricao: "Voo leve 30–40 min." },
  { id: uid(), dia: "Terça", cor: "bg-red-500", titulo: "Treino Resistência", descricao: "Solta média, foco em resistência." },
  { id: uid(), dia: "Quarta", cor: "bg-violet-500", titulo: "Treino Longo", descricao: "Base física e quilometragem." },
  { id: uid(), dia: "Quinta", cor: "bg-yellow-400", titulo: "Descanso + Carga", descricao: "Base energética." },
  { id: uid(), dia: "Sexta", cor: "bg-orange-500", titulo: "Carga Pesada", descricao: "Mistura de competição.", dose: "7g/pombo", destaque: true },
  { id: uid(), dia: "Sábado", cor: "bg-yellow-300", titulo: "Encestamento", descricao: "Competição 300–600 km." },
];

const BASE_FUNDO: DiaPlano[] = [
  { id: uid(), dia: "Domingo", cor: "bg-blue-500", titulo: "Recuperação Total", descricao: "Pós-prova com descanso total." },
  { id: uid(), dia: "Segunda", cor: "bg-lime-500", titulo: "Recuperação", descricao: "Ração leve e voo livre." },
  { id: uid(), dia: "Terça", cor: "bg-red-500", titulo: "Treino Médio", descricao: "Solta de média distância." },
  { id: uid(), dia: "Quarta", cor: "bg-violet-500", titulo: "Treino Longo", descricao: "Base física principal." },
  { id: uid(), dia: "Quinta", cor: "bg-yellow-400", titulo: "Descanso", descricao: "Foco em digestão e água." },
  { id: uid(), dia: "Sexta", cor: "bg-orange-500", titulo: "Carga Energética", descricao: "Energia final e gordura leve.", dose: "10g/pombo", destaque: true },
  { id: uid(), dia: "Sábado", cor: "bg-red-500", titulo: "Carga Máxima", descricao: "Carga máxima antes da prova." },
  { id: uid(), dia: "Domingo", cor: "bg-sky-500", titulo: "Encestamento", descricao: "Competição 600–1200 km." },
];

const DOSES_DEF: DoseCategoria[] = [
  { id: uid(), nome: "Velocidade", dose: "5g/pombo", nota: "até 300km", cor: "text-gold-300" },
  { id: uid(), nome: "Meio Fundo", dose: "7g/pombo", nota: "300–600km", cor: "text-info" },
  { id: uid(), nome: "Fundo", dose: "10g/pombo", nota: "600–1200km", cor: "text-warn" },
  { id: uid(), nome: "Extra / Reserva", dose: "10g+", nota: "ajuste do criador", cor: "text-bad" },
  { id: uid(), nome: "Mudas", dose: "6g/pombo", nota: "apoio", cor: "text-violet-300" },
  { id: uid(), nome: "Reprodução", dose: "5g/pombo", nota: "base", cor: "text-pink-300" },
];

export function ProtocolosCompeticao({ onBack }: { onBack: () => void }) {
  const [cat, setCat] = useState<Categoria>("Velocidade");
  const [doses, setDoses] = useLocal<DoseCategoria[]>("pm.protocolos.doses", DOSES_DEF);
  const [ingredientes, setIngredientes] = useLocal<IngredienteLivre[]>("pm.protocolos.ingredientes", []);

  const [nomeIng, setNomeIng] = useState("");
  const [qtdIng, setQtdIng] = useState("");
  const [obsIng, setObsIng] = useState("");

  const plano = useMemo(() => {
    if (cat === "Velocidade") return BASE_VELOCIDADE;
    if (cat === "Meio Fundo") return BASE_MEIO_FUNDO;
    if (cat === "Fundo") return BASE_FUNDO;
    return [];
  }, [cat]);

  function addIngrediente() {
    if (!nomeIng.trim()) return;

    setIngredientes((prev) => [
      ...prev,
      {
        id: uid(),
        nome: nomeIng.trim(),
        qtd: qtdIng.trim(),
        obs: obsIng.trim(),
      },
    ]);

    setNomeIng("");
    setQtdIng("");
    setObsIng("");
  }

  function removeIngrediente(id: string) {
    setIngredientes((prev) => prev.filter((i) => i.id !== id));
  }

  function updateDose(id: string, dose: string) {
    setDoses((prev) => prev.map((d) => (d.id === id ? { ...d, dose } : d)));
  }

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300"
      >
        ← Voltar
      </button>

      <div>
        <h2 className="font-display text-[28px] font-bold tracking-tight">
          🏆 Protocolos de Competição
        </h2>
        <div className="text-[13px] text-mist-500">
          Estratégias semanais e mistura final livre
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["Velocidade", "Meio Fundo", "Fundo", "Mix Final"] as Categoria[]).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-lg px-4 py-3 text-[13px] transition ${
              cat === c
                ? "bg-gold-400 font-semibold text-ink-950"
                : "border border-ink-700 bg-ink-850 text-mist-300"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {cat !== "Mix Final" && (
        <>
          <Card className="p-4">
            <div className="font-display text-[18px] font-semibold text-mist-100">
              📦 Mix Final — {cat === "Velocidade" ? "5g/pombo" : cat === "Meio Fundo" ? "7g/pombo" : "10g/pombo"}
            </div>
            <div className="mt-1 text-[12px] text-mist-400">
              Formulação própria do criador — o app não expõe a receita.
            </div>
          </Card>

          <div className="space-y-3">
            {plano.map((d) => (
              <Card
                key={d.id}
                className={`p-4 ${d.destaque ? "border border-violet-400/50 bg-violet-400/5" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <span className={`mt-1 inline-block h-4 w-4 rounded-full ${d.cor}`} />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] text-mist-500">{d.dia}</span>
                      <span className="font-display text-[16px] font-semibold text-mist-100">
                        {d.titulo}
                      </span>
                      {d.dose && (
                        <span className="rounded-full bg-violet-400/15 px-2 py-0.5 text-[10px] text-violet-300">
                          {d.dose}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[12px] text-mist-400">{d.descricao}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {cat === "Mix Final" && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="font-display text-[18px] font-semibold text-mist-100">
              🧪 Mix Final Personalizado
            </div>
            <div className="mt-1 text-[12px] text-mist-400">
              Campo livre para o criador montar o próprio mix sem compartilhar a fórmula real.
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 text-[13px] font-semibold text-gold-300">
              📊 Dose por categoria
            </div>

            <div className="space-y-3">
              {doses.map((d) => (
                <div key={d.id} className="rounded-lg border border-ink-700 bg-ink-900/60 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className={`font-display text-[16px] font-semibold ${d.cor}`}>
                        {d.nome}
                      </div>
                      <div className="text-[11px] text-mist-500">{d.nota}</div>
                    </div>

                    <input
                      value={d.dose}
                      onChange={(e) => updateDose(d.id, e.target.value)}
                      className="focus-ring w-32 rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 text-right font-display text-[15px] font-bold text-mist-100"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 text-[13px] font-semibold text-gold-300">
              🧾 Ingredientes livres
            </div>

            <div className="space-y-4">
              <Field label="Ingrediente">
                <input
                  value={nomeIng}
                  onChange={(e) => setNomeIng(e.target.value)}
                  placeholder="Ex: Aveia, proteína isolada..."
                  className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
                />
              </Field>

              <Field label="Quantidade">
                <input
                  value={qtdIng}
                  onChange={(e) => setQtdIng(e.target.value)}
                  placeholder="Ex: 250g"
                  className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
                />
              </Field>

              <Field label="Observação">
                <input
                  value={obsIng}
                  onChange={(e) => setObsIng(e.target.value)}
                  placeholder="Ex: ajuda na recuperação..."
                  className="focus-ring w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-mist-100"
                />
              </Field>

              <button
                onClick={addIngrediente}
                className="rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 hover:bg-gold-300"
              >
                + Adicionar ingrediente
              </button>
            </div>
          </Card>

          <div className="space-y-3">
            {ingredientes.map((i) => (
              <Card key={i.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-[16px] font-semibold text-mist-100">
                      {i.nome}
                    </div>
                    <div className="mt-1 text-[12px] text-gold-300">{i.qtd}</div>
                    <div className="mt-2 text-[12px] text-mist-400">{i.obs}</div>
                  </div>

                  <button
                    onClick={() => removeIngrediente(i.id)}
                    className="rounded-md bg-bad/10 px-2 py-1 text-[12px] text-bad hover:bg-bad/20"
                  >
                    ×
                  </button>
                </div>
              </Card>
            ))}
          </div>

          <Card className="p-4">
            <div className="text-[12px] text-mist-400">
              💡 O criador mantém controle total da composição sem divulgar a receita real.
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-ink-700 bg-ink-850 ${className}`}>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] uppercase tracking-wider text-mist-500">
        {label}
      </span>
      {children}
    </label>
  );
}
