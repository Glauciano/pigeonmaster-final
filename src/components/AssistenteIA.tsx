import { useMemo, useState } from "react";

type AITheme =
  | "provas"
  | "clima"
  | "recuperacao"
  | "protocolo"
  | "suplementos"
  | "plantel"
  | "sanidade"
  | "financeiro"
  | "estrategia"
  | "geral";

type AIMode = "rapido" | "tecnico" | "simples";

type AIAnswer = {
  theme: AITheme;
  title: string;
  summary: string;
  analysis: string;
  action: string;
  warning: string;
};

type Msg =
  | {
      id: string;
      role: "user";
      text: string;
    }
  | {
      id: string;
      role: "assistant";
      text: string;
      payload?: AIAnswer;
    };

type Props = {
  onBack: () => void;
};

const QUICK_QUESTIONS = [
  "Qual a próxima prova?",
  "Quantas provas faltam?",
  "Como recuperar após prova?",
  "Qual protocolo usar no fundo?",
  "Qual protocolo usar no meio fundo?",
  "Qual protocolo usar na velocidade?",
  "Como está o clima ideal para soltura?",
  "Quando usar Aminomix?",
  "Quando usar Bioxan?",
  "Quando usar Hemolitan?",
  "Quando usar Potenfort?",
  "Como organizar o plantel?",
  "O que observar antes do encestamento?",
  "O que fazer na semana da prova?",
  "Qual manejo para prova longa?",
  "Qual manejo para prova curta?",
  "Como controlar os gastos do pombal?",
  "Como ajustar o mix final?",
  "Quais erros mais comuns antes da prova?",
  "Como melhorar o desempenho?",
];

export function AssistenteIA({ onBack }: Props) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<AIMode>("tecnico");
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: crypto.randomUUID(),
      role: "assistant",
      text: "Assistente IA ativo.",
      payload: buildByMode(
        "geral",
        "Assistente IA inicializado",
        "Posso apoiar na leitura técnica do pombal, provas, clima, protocolos, suplementação e manejo.",
        "A IA funciona por regras inteligentes e foi desenhada para responder de forma prática, útil e organizada.",
        "Use os atalhos rápidos ou escreva perguntas objetivas por tema.",
        "As respostas devem ser adaptadas à realidade do seu plantel e não substituem sua leitura de campo.",
        "tecnico",
      ),
    },
  ]);

  const [favorites, setFavorites] = useState<string[]>([
    "Qual a próxima prova?",
    "Como recuperar após prova?",
    "Como está o clima ideal para soltura?",
  ]);

  const suggestions = useMemo(() => QUICK_QUESTIONS, []);

  function toggleFavorite(q: string) {
    setFavorites((prev) =>
      prev.includes(q) ? prev.filter((x) => x !== q) : [...prev, q],
    );
  }

  function ask(question?: string) {
    const text = (question ?? input).trim();
    if (!text) return;

    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: "user",
      text,
    };

    const ai = getAIResponse(text, mode);

    const assistantMsg: Msg = {
      id: crypto.randomUUID(),
      role: "assistant",
      text: ai.summary,
      payload: ai,
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
  }

  function clearChat() {
    setMessages([
      {
        id: crypto.randomUUID(),
        role: "assistant",
        text: "Conversa reiniciada.",
        payload: buildByMode(
          "geral",
          "Chat limpo",
          "Seu histórico local foi reiniciado.",
          "Agora você pode começar uma nova consulta com foco mais claro.",
          "Escolha um atalho ou digite uma pergunta direta.",
          "Quanto mais específica a pergunta, melhor a qualidade da resposta.",
          mode,
        ),
      },
    ]);
  }

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="rounded-md border border-ink-700 bg-ink-850 px-3 py-1.5 text-[12px] text-mist-300"
      >
        ← Voltar
      </button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-bold tracking-tight">
            🤖 Assistente IA
          </h2>
          <div className="text-[13px] text-mist-500">
            Consultoria avançada para competição, manejo e decisão técnica
          </div>
        </div>

        <button
          onClick={clearChat}
          className="rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-[12px] text-mist-300 hover:text-mist-100"
        >
          Limpar conversa
        </button>
      </div>

      <div className="rounded-xl border border-ink-700 bg-ink-850 p-4">
        <div className="mb-2 text-[12px] uppercase tracking-wider text-mist-500">
          Modo de resposta
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <ModeBtn active={mode === "rapido"} onClick={() => setMode("rapido")}>
            ⚡ Rápido
          </ModeBtn>
          <ModeBtn active={mode === "tecnico"} onClick={() => setMode("tecnico")}>
            🧠 Técnico
          </ModeBtn>
          <ModeBtn active={mode === "simples"} onClick={() => setMode("simples")}>
            💬 Simples
          </ModeBtn>
        </div>
      </div>

      <div className="rounded-xl border border-ink-700 bg-ink-850 p-4">
        <div className="mb-3 text-[12px] uppercase tracking-wider text-mist-500">
          Perguntas rápidas
        </div>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((q) => {
            const fav = favorites.includes(q);
            return (
              <div key={q} className="flex items-center gap-1">
                <button
                  onClick={() => ask(q)}
                  className="rounded-full border border-ink-700 bg-ink-900 px-3 py-2 text-[12px] text-mist-300 hover:text-mist-100"
                >
                  {q}
                </button>
                <button
                  onClick={() => toggleFavorite(q)}
                  className={`rounded-full px-2 py-2 text-[11px] ${
                    fav ? "bg-gold-400 text-ink-950" : "border border-ink-700 bg-ink-850 text-mist-400"
                  }`}
                >
                  ★
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-ink-700 bg-ink-850 p-4">
        <div className="mb-3 text-[12px] uppercase tracking-wider text-mist-500">
          Favoritas
        </div>
        <div className="flex flex-wrap gap-2">
          {favorites.length === 0 ? (
            <span className="text-[12px] text-mist-500">Nenhuma pergunta favoritada.</span>
          ) : (
            favorites.map((q) => (
              <button
                key={q}
                onClick={() => ask(q)}
                className="rounded-full bg-gold-400/15 px-3 py-2 text-[12px] text-gold-300"
              >
                {q}
              </button>
            ))
          )}
        </div>
      </div>

      <div className="space-y-3">
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl bg-gold-400 px-4 py-3 text-[13px] leading-relaxed text-ink-950">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="rounded-xl border border-ink-700 bg-ink-850 p-4">
              {m.payload ? (
                <AIResponse payload={m.payload} />
              ) : (
                <div className="text-[13px] text-mist-200">{m.text}</div>
              )}
            </div>
          ),
        )}
      </div>

      <div className="rounded-xl border border-ink-700 bg-ink-850 p-4">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") ask();
            }}
            placeholder="Digite sua pergunta..."
            className="focus-ring flex-1 rounded-lg border border-ink-700 bg-ink-900 px-3 py-3 text-[14px] text-mist-100"
          />
          <button
            onClick={() => ask()}
            className="rounded-lg bg-gold-400 px-4 py-3 text-[14px] font-semibold text-ink-950 hover:bg-gold-300"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}

function ModeBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-3 py-2.5 text-[13px] transition ${
        active
          ? "bg-gold-400 font-semibold text-ink-950"
          : "border border-ink-700 bg-ink-900 text-mist-300"
      }`}
    >
      {children}
    </button>
  );
}

function AIResponse({ payload }: { payload: AIAnswer }) {
  const themeLabel = {
    provas: "🏁 Provas",
    clima: "🌤️ Clima",
    recuperacao: "💧 Recuperação",
    protocolo: "🏆 Protocolos",
    suplementos: "💊 Suplementos",
    plantel: "🐦 Plantel",
    sanidade: "🩺 Sanidade",
    financeiro: "💰 Financeiro",
    estrategia: "🧠 Estratégia",
    geral: "🤖 Assistente",
  }[payload.theme];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-gold-300">{themeLabel}</div>
          <div className="font-display text-[18px] font-semibold text-mist-100">
            {payload.title}
          </div>
        </div>
      </div>

      <ResponseCard title="📌 Resumo" text={payload.summary} tone="gold" />
      <ResponseCard title="📊 Análise" text={payload.analysis} tone="blue" />
      <ResponseCard title="✅ Ação prática" text={payload.action} tone="green" />
      <ResponseCard title="⚠ Atenção" text={payload.warning} tone="red" />
    </div>
  );
}

function ResponseCard({
  title,
  text,
  tone,
}: {
  title: string;
  text: string;
  tone: "gold" | "blue" | "green" | "red";
}) {
  const styles = {
    gold: "border-gold-400/30 bg-gold-400/5",
    blue: "border-info/30 bg-info/5",
    green: "border-ok/30 bg-ok/5",
    red: "border-bad/30 bg-bad/5",
  }[tone];

  const titleColor = {
    gold: "text-gold-300",
    blue: "text-info",
    green: "text-ok",
    red: "text-bad",
  }[tone];

  return (
    <div className={`rounded-xl border p-4 ${styles}`}>
      <div className={`mb-2 font-display text-[14px] font-semibold ${titleColor}`}>
        {title}
      </div>
      <div className="text-[13px] leading-relaxed text-mist-200">{text}</div>
    </div>
  );
}

function structured(
  theme: AITheme,
  title: string,
  summary: string,
  analysis: string,
  action: string,
  warning: string,
): AIAnswer {
  return { theme, title, summary, analysis, action, warning };
}

function buildByMode(
  theme: AITheme,
  title: string,
  summary: string,
  analysis: string,
  action: string,
  warning: string,
  mode: AIMode,
): AIAnswer {
  if (mode === "rapido") {
    return structured(
      theme,
      title,
      summary,
      "Análise resumida para decisão rápida.",
      action,
      warning,
    );
  }

  if (mode === "simples") {
    return structured(
      theme,
      title,
      summary,
      "Em resumo: observe a ave, respeite a recuperação e não exagere no manejo.",
      action,
      warning,
    );
  }

  return structured(theme, title, summary, analysis, action, warning);
}

function getAIResponse(question: string, mode: AIMode): AIAnswer {
  const q = question.toLowerCase();

  if (q.includes("próxima prova") || q.includes("proxima prova")) {
    return buildByMode(
      "provas",
      "Próxima prova identificada",
      "A próxima prova prevista é Araguari — MG, categoria Meio Fundo, com 450 km.",
      "Essa distância pede equilíbrio entre velocidade e resistência. A ave precisa chegar responsiva, com boa digestão e sem sobrecarga final.",
      "Revise clima, hidratação, resposta ao treino médio e recuperação da etapa anterior.",
      "O erro mais comum aqui é aumentar a carga sem avaliar se a ave assimilou bem a semana.",
      mode,
    );
  }

  if (q.includes("quantas provas faltam")) {
    return buildByMode(
      "provas",
      "Leitura da temporada",
      "Ainda restam 5 provas agendadas no calendário atual.",
      "Isso exige visão de bloco, e não só foco na próxima soltura. Prioridade e preservação passam a pesar mais.",
      "Defina quais provas são estratégicas e ajuste o lote principal para elas.",
      "Tentar competir tudo na mesma intensidade reduz consistência no fim da campanha.",
      mode,
    );
  }

  if (q.includes("recuperar após prova") || q.includes("recuperação")) {
    return buildByMode(
      "recuperacao",
      "Recuperação pós-prova",
      "A recuperação começa no retorno da ave, e não no dia seguinte.",
      "O desgaste pós-prova é muscular, digestivo, hídrico e nervoso. Ignorar esse conjunto compromete a qualidade da semana seguinte.",
      "Priorize água limpa, descanso, eletrólitos quando necessário e alimentação gradual.",
      "Voltar da prova não significa estar pronto para nova carga.",
      mode,
    );
  }

  if (q.includes("fundo")) {
    return buildByMode(
      "protocolo",
      "Protocolo para Fundo",
      "No Fundo, a chave é resistência, digestão funcional e carga progressiva.",
      "A ave precisa entrar forte sem entrar pesada. A grande diferença aqui é a qualidade da assimilação, não só a quantidade da carga.",
      "Use recuperação profunda, treino longo bem encaixado e carga final progressiva com controle digestivo.",
      "Excesso de gordura sem leitura correta costuma comprometer a performance no fundo.",
      mode,
    );
  }

  if (q.includes("meio fundo")) {
    return buildByMode(
      "protocolo",
      "Protocolo para Meio Fundo",
      "Meio Fundo exige equilíbrio entre potência e sustentação.",
      "É uma categoria de transição entre explosão e resistência. O manejo precisa equilibrar estímulo e controle.",
      "Mantenha treino médio, recuperação ativa e carga ajustada à resposta da ave.",
      "No meio fundo, desequilíbrio custa regularidade.",
      mode,
    );
  }

  if (q.includes("velocidade")) {
    return buildByMode(
      "protocolo",
      "Protocolo para Velocidade",
      "Velocidade exige leveza, explosão e precisão.",
      "A ave de velocidade precisa resposta rápida. O erro clássico é pesar demais a semana ou o dia anterior.",
      "Use treinos curtos, recuperação limpa e carga precisa, sem excesso.",
      "Na velocidade, muitas vezes o exagero derruba mais do que a falta.",
      mode,
    );
  }

  if (q.includes("clima")) {
    return buildByMode(
      "clima",
      "Leitura do clima para soltura",
      "O clima ideal combina vento controlado, pouca chuva, boa visibilidade e temperatura estável.",
      "Os fatores centrais são intensidade do vento, direção, precipitação e calor. O impacto aumenta se a ave já vem de recuperação incompleta.",
      "Compare direção do vento, intensidade e chuva antes de avaliar expectativa de rendimento.",
      "Clima ruim + ave cansada é combinação de risco alto.",
      mode,
    );
  }

  if (q.includes("aminomix")) {
    return buildByMode(
      "suplementos",
      "Uso do Aminomix",
      "Aminomix se encaixa melhor em recuperação muscular e suporte pós-esforço.",
      "Ele é mais útil quando há necessidade de recomposição funcional após treino ou prova exigente.",
      "Use em janelas estratégicas de recuperação e apoio específico.",
      "Aminomix não substitui descanso, água boa e digestão estável.",
      mode,
    );
  }

  if (q.includes("bioxan")) {
    return buildByMode(
      "suplementos",
      "Uso do Bioxan",
      "Bioxan tende a se encaixar em estratégias digestivas e de suporte via água.",
      "Seu papel faz mais sentido quando o objetivo é reorganizar e estabilizar a condução digestiva do lote.",
      "Use com lógica clara e dentro de um contexto técnico de manejo.",
      "Produto de suporte não corrige sozinho falhas estruturais do sistema.",
      mode,
    );
  }

  if (q.includes("hemolitan")) {
    return buildByMode(
      "suplementos",
      "Uso do Hemolitan",
      "Hemolitan tende a servir melhor como apoio hematínico e recuperação de desgaste.",
      "É mais coerente quando a ave vem de exigência alta ou mostra necessidade de recuperação mais profunda.",
      "Use em momentos pontuais e com observação clara de resposta.",
      "Uso sem critério vira ruído no protocolo.",
      mode,
    );
  }

  if (q.includes("potenfort")) {
    return buildByMode(
      "suplementos",
      "Uso do Potenfort",
      "Potenfort se encaixa como reforço energético/tônico em fases estratégicas.",
      "Seu papel faz mais sentido em momentos de intensificação, quando a ave precisa apoio sem excesso de volume.",
      "Use com lógica de fase e observação do comportamento da ave.",
      "Estímulo demais sem necessidade pode desorganizar o manejo.",
      mode,
    );
  }

  if (q.includes("plantel")) {
    return buildByMode(
      "plantel",
      "Organização do plantel",
      "Plantel organizado reduz erro e melhora precisão.",
      "Separar aves por função, condição e objetivo melhora treino, carga, recuperação e leitura de desempenho.",
      "Crie grupos como competição, recuperação, muda, reprodução e reserva.",
      "Aves tratadas como iguais geram manejo genérico e resultado inconsistente.",
      mode,
    );
  }

  if (q.includes("encestamento")) {
    return buildByMode(
      "estrategia",
      "Leitura antes do encestamento",
      "A ave ideal para encestar é a ave pronta, não apenas disponível.",
      "A leitura correta inclui fezes, hidratação, resposta corporal, motivação e estabilidade digestiva.",
      "Observe a ave individualmente e confirme se a semana construiu condição real.",
      "Encestar ave meia pronta custa muito mais do que parece.",
      mode,
    );
  }

  if (q.includes("semana da prova")) {
    return buildByMode(
      "estrategia",
      "Construção da semana da prova",
      "A semana da prova precisa construir a ave de forma progressiva.",
      "Recuperação, treino, digestão e carga devem conversar entre si. Um bom fim de semana começa numa boa segunda-feira.",
      "Pense a semana como sequência: recuperar → estimular → estabilizar → carregar → encestar.",
      "Improviso no final da semana costuma aparecer no resultado.",
      mode,
    );
  }

  if (q.includes("prova longa")) {
    return buildByMode(
      "provas",
      "Manejo para prova longa",
      "Provas longas exigem regularidade, digestão e reserva funcional.",
      "Aqui a ave precisa suportar desgaste prolongado, o que aumenta a importância da recuperação bem feita e da carga assimilada.",
      "Priorize base física, leitura digestiva e carga progressiva.",
      "Ave pesada demais ou seca demais tende a quebrar no caminho.",
      mode,
    );
  }

  if (q.includes("prova curta")) {
    return buildByMode(
      "provas",
      "Manejo para prova curta",
      "Provas curtas premiam resposta, leveza e timing.",
      "Explosão e reatividade têm peso maior aqui do que volume bruto de carga.",
      "Use treinos objetivos, recuperação limpa e encestamento com ave pronta.",
      "Carga demais perto da prova costuma tirar velocidade de resposta.",
      mode,
    );
  }

  if (q.includes("financeiro") || q.includes("gastos")) {
    return buildByMode(
      "financeiro",
      "Controle financeiro do pombal",
      "Controlar gasto melhora a decisão esportiva.",
      "Sem separar despesas por categoria, o criador perde noção do custo real por temporada e por estratégia.",
      "Separe entradas e saídas por grupo: grãos, medicamentos, inscrições, premiações e manejo.",
      "Sem medida, o desperdício fica invisível.",
      mode,
    );
  }

  if (q.includes("mix final")) {
    return buildByMode(
      "protocolo",
      "Mix Final personalizável",
      "Deixar o mix final livre foi a decisão correta para proteger a fórmula do criador.",
      "A vantagem competitiva não está só nos ingredientes, mas em como, quando e para quem a fórmula é usada.",
      "Registre dose por categoria, ingredientes livres e resposta do lote por prova.",
      "Compartilhar fórmula estratégica reduz sua vantagem sem necessidade.",
      mode,
    );
  }

  if (q.includes("erros") && q.includes("prova")) {
    return buildByMode(
      "estrategia",
      "Erros antes da prova",
      "Os erros mais comuns antes da prova vêm de excesso, improviso e leitura ruim da ave.",
      "Carga exagerada, ave mal recuperada, clima subestimado e mudança de protocolo em cima da hora são clássicos.",
      "Revise a ave individualmente e confirme se a semana foi coerente do início ao fim.",
      "Na prova, improviso vira resultado ruim.",
      mode,
    );
  }

  if (q.includes("sanidade") || q.includes("doença") || q.includes("doenca")) {
    return buildByMode(
      "sanidade",
      "Leitura sanitária",
      "Sanidade boa é observação constante com intervenção inteligente.",
      "Nem toda queda é doença, mas sinais repetidos devem ser lidos com atenção técnica.",
      "Observe padrão de fezes, apetite, vitalidade, respiração e resposta ao voo.",
      "Intervir cedo é diferente de medicar sem lógica.",
      mode,
    );
  }

  if (q.includes("vacina") || q.includes("vacinação") || q.includes("vacinacao")) {
    return buildByMode(
      "sanidade",
      "Calendário de vacinação",
      "Vacinação exige calendário, disciplina e registro.",
      "Sem histórico claro, o criador perde segurança sobre o que foi feito e o que falta.",
      "Registre datas, observações e resposta pós-aplicação.",
      "Falta de registro é um dos erros mais comuns de manejo sanitário.",
      mode,
    );
  }

  if (q.includes("treino")) {
    return buildByMode(
      "estrategia",
      "Estratégia de treino",
      "Treino bom é o que gera adaptação sem destruir recuperação.",
      "Treinar mais não significa treinar melhor. O treino tem que conversar com categoria, fase e condição.",
      "Use treino como ferramenta de leitura, confiança e constância.",
      "Treino mal encaixado compromete a semana toda.",
      mode,
    );
  }

  if (q.includes("muda")) {
    return buildByMode(
      "plantel",
      "Manejo na muda",
      "Na muda, o foco sai da performance e vai para estrutura.",
      "Esse é o momento de consolidar qualidade de pena, digestão, minerais e descanso.",
      "Reduza pressão competitiva e fortaleça suporte nutricional.",
      "Forçar ave em muda costuma cobrar preço mais tarde.",
      mode,
    );
  }

  if (q.includes("reprodução") || q.includes("reproducao")) {
    return buildByMode(
      "plantel",
      "Gestão da reprodução",
      "Reprodução boa depende de critério, histórico e regularidade.",
      "Não basta produzir filhote; é preciso construir continuidade com qualidade sanitária e esportiva.",
      "Registre casais, fertilidade, padrão de filhotes e histórico de desempenho.",
      "Escolher só por fama ou impressão visual gera erro a médio prazo.",
      mode,
    );
  }

  if (q.includes("desempenho")) {
    return buildByMode(
      "estrategia",
      "Melhoria de desempenho",
      "Melhorar desempenho é melhorar consistência.",
      "A performance real nasce da soma entre recuperação, treino, clima, leitura corporal, alimentação e protocolo.",
      "Ajuste um fator por vez e observe a resposta objetiva do lote.",
      "Mudar tudo ao mesmo tempo impede saber o que funcionou de verdade.",
      mode,
    );
  }

  return buildByMode(
    "geral",
    "Pergunta recebida",
    "Posso ajudar com provas, clima, recuperação, suplementação, mix final, protocolos, sanidade, treino, plantel e estratégia.",
    "Quanto mais específica a pergunta, mais técnica e útil será a resposta.",
    "Tente perguntar por tema: prova, clima, recuperação, protocolo, suplementação ou manejo.",
    "A IA é um apoio técnico, não substitui sua leitura prática do plantel.",
    mode,
  );
}