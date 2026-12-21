// Programa "Yuri • Intermediário • 30 dias • Força e redução de gordura".
// Transcrito da planilha planilha_yuri.xlsx (dias 1–30, semanas de segunda a domingo).

export type LoadType = "barra" | "halteres" | "maquina" | "corpo" | "tempo";

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  /** Texto de repetições/tempo exatamente como na planilha (ex.: "4–6", "8/lado", "20–40 s"). */
  reps: string;
  /** Pausa entre séries, em segundos (0 = sem pausa definida). */
  rest: number;
  load: LoadType;
  video: string;
  tip: string;
}

export interface Session {
  key: string;
  weekday: number; // 0 = segunda … 6 = domingo
  weekdayLabel: string;
  title: string;
  focus: string;
  duration: string;
  cardio: string | null;
  kind: "strength" | "mobility" | "rest";
  exercises: Exercise[];
}

export const PROGRAM_DAYS = 30;

export const LOAD_LABEL: Record<LoadType, string> = {
  barra: "Barra • peso total",
  halteres: "Halteres • peso por mão",
  maquina: "Máquina • carga da pilha",
  corpo: "Peso do corpo",
  tempo: "Tempo / isometria",
};

const REGISTRO_NOTE =
  "Anote kg e repetições. Barra = peso total. Halteres = peso por mão. Exemplo → 40 kg × 6/6/5/5.";

export const GENERAL_NOTES = [
  "Aqueça por 5 min e faça 2 a 3 séries progressivas do primeiro exercício. As séries da tabela são as de trabalho.",
  REGISTRO_NOTE,
  "Nos exercícios por lado, complete ambos antes da pausa. No cardio, mantenha um ritmo em que consiga conversar.",
  "Interrompa o exercício se sentir dor. Ajuste as cargas e o volume ao histórico de treino e à recuperação.",
];

export const WEEK_NOTES: Record<number, string> = {
  1: "Semana 1 • Comece no limite inferior das faixas com uma carga que permita mais 2 ou 3 repetições ao fim de cada série.",
  2: "Semana 2 • Mantenha a carga e tente somar 1 repetição por série, respeitando a faixa e deixando 2 em reserva.",
  3: "Semana 3 • Ao atingir o máximo de repetições em todas as séries com 2 sobrando, use o menor aumento de carga disponível.",
  4: "Semana 4 • Se houver fadiga acumulada, retire uma série por exercício. Dias 29 e 30 • compare supino e agachamento com a semana 1.",
};

function ex(
  n: number,
  name: string,
  sets: number,
  reps: string,
  rest: number,
  load: LoadType,
  video: string,
  tip: string,
): Exercise {
  return { id: `ex-${n}`, name, sets, reps, rest, load, video, tip };
}

const YT = "https://www.youtube.com/watch?v=";

export const SESSIONS: Session[] = [
  {
    key: "peito",
    weekday: 0,
    weekdayLabel: "Segunda",
    title: "Peito, ombros e tríceps",
    focus: "Empurrar • força",
    duration: "60 min de musculação, incluindo aquecimento",
    cardio: "Corrida ou bike • 20–30 min",
    kind: "strength",
    exercises: [
      ex(1, "Supino reto com barra", 4, "4–6", 180, "barra", YT + "jquULgHfNh8",
        "Escápulas encaixadas, pés firmes, barra descendo ao esterno."),
      ex(2, "Desenvolvimento sentado com halteres", 3, "6–8", 120, "halteres", YT + "Y32Y_NgzkIc",
        "Costas apoiadas, abdômen firme, não trave a respiração."),
      ex(3, "Supino inclinado com halteres", 3, "8–10", 90, "halteres", YT + "b9yWOPLO_CQ",
        "Banco a 30–45°, cotovelos a cerca de 45° do tronco."),
      ex(4, "Elevação lateral com halteres", 3, "10–15", 60, "halteres", YT + "jannLx4RxKo",
        "Levante até a altura dos ombros, sem balançar o tronco."),
      ex(5, "Tríceps francês com halter", 3, "10–12", 60, "halteres", YT + "eA-YBEH4c8M",
        "Cotovelos apontados ao teto e parados; estenda devagar."),
    ],
  },
  {
    key: "quadriceps",
    weekday: 1,
    weekdayLabel: "Terça",
    title: "Quadríceps, glúteos e panturrilhas",
    focus: "Pernas • força",
    duration: "60 min de musculação, incluindo aquecimento",
    cardio: "Bike leve • 20 min",
    kind: "strength",
    exercises: [
      ex(6, "Agachamento livre com barra", 4, "4–6", 180, "barra", YT + "kOgcM3NCYA0",
        "Desça até onde o tronco ficar firme, joelhos alinhados aos pés."),
      ex(7, "Afundo reverso com halteres", 3, "8/lado", 90, "halteres", YT + "fFvezpTaT2o",
        "Passo para trás controlado, joelho da frente estável."),
      ex(8, "Agachamento frontal com halteres", 2, "10–12", 90, "halteres", YT + "dcsjFgQCfEk",
        "Halter no peito, tronco ereto, calcanhares no chão."),
      ex(9, "Prancha com toque no ombro", 3, "10/lado", 90, "corpo", YT + "0RSE7QZjlI8",
        "Quadril parado, sem girar o tronco ao tocar o ombro."),
      ex(10, "Panturrilha em pé com halteres", 3, "12–15", 60, "halteres", YT + "aq98qV4E-WY",
        "Pausa de 1 s no alto, alongue embaixo."),
    ],
  },
  {
    key: "costas",
    weekday: 2,
    weekdayLabel: "Quarta",
    title: "Costas, bíceps e abdômen",
    focus: "Puxar • força",
    duration: "60 min de musculação, incluindo aquecimento",
    cardio: "Corrida ou bike • 20–30 min",
    kind: "strength",
    exercises: [
      ex(11, "Remada curvada com barra", 4, "5–7", 150, "barra", YT + "qgUBiFO4Rlg",
        "Tronco a 45°, coluna neutra, barra ao abdômen."),
      ex(12, "Pullover com halter no banco", 3, "10–12", 90, "halteres", YT + "jtPQhhGB3ug",
        "Cotovelos levemente flexionados, alongue sem forçar o ombro."),
      ex(13, "Remada unilateral apoiada com halter", 3, "8/lado", 90, "halteres", YT + "_JTI6Yk7QvM",
        "Puxe o cotovelo para o quadril, sem girar o tronco."),
      ex(14, "Rosca direta com halteres", 3, "8–12", 60, "halteres", YT + "Jqo9MBeVpok",
        "Cotovelos junto ao corpo; sem embalo."),
      ex(15, "Prancha frontal", 3, "20–40 s", 45, "tempo", YT + "jh0z3gbljUM",
        "Glúteos e abdômen contraídos, respire normalmente."),
      ex(16, "Prancha lateral", 2, "20 s/lado", 45, "tempo", YT + "RPr51FgCYbA",
        "Corpo em linha reta; complete os dois lados antes da pausa."),
    ],
  },
  {
    key: "posteriores",
    weekday: 3,
    weekdayLabel: "Quinta",
    title: "Posteriores, glúteos e panturrilhas",
    focus: "Cadeia posterior • força",
    duration: "60 min de musculação, incluindo aquecimento",
    cardio: "Bike leve • 20 min",
    kind: "strength",
    exercises: [
      ex(17, "Levantamento romeno com barra", 4, "6–8", 180, "barra", YT + "GavvpBiTZnE",
        "Quadril para trás, joelhos levemente flexionados, coluna neutra."),
      ex(18, "Elevação pélvica com barra", 3, "6–8", 120, "barra", YT + "BLhC6-TUeno",
        "Contraia o glúteo no alto por 1 s; queixo levemente recolhido."),
      ex(19, "Mesa flexora", 3, "10–12", 90, "maquina", YT + "fp2Iq_-295Q",
        "Sem tirar o quadril do banco; desça devagar."),
      ex(20, "Afundo búlgaro com halteres", 2, "8/lado", 60, "halteres", YT + "ySdikOaGjjg",
        "Pé de trás apoiado; desça em linha reta."),
      ex(21, "Panturrilha unilateral em pé", 3, "12/lado", 60, "corpo", YT + "5dh56OHzDNA",
        "Use um halter se precisar; amplitude completa."),
    ],
  },
  {
    key: "corpo",
    weekday: 4,
    weekdayLabel: "Sexta",
    title: "Corpo inteiro • volume reduzido",
    focus: "Full body • técnica",
    duration: "60 min de musculação, incluindo aquecimento",
    cardio: "Corrida ou bike • 20 min",
    kind: "strength",
    exercises: [
      ex(22, "Supino reto com halteres", 3, "5–7", 150, "halteres", YT + "ORO9-Sh7hIA",
        "Controle a descida, pausa breve no peito."),
      ex(23, "Remada com halteres e peito apoiado", 3, "6–8", 120, "halteres", YT + "3eDGGszO63c",
        "Peito no banco, puxe os cotovelos para trás."),
      ex(24, "Agachamento goblet leve", 2, "8–10", 90, "halteres", YT + "uLYM3X-B2SA",
        "Carga leve: foco em profundidade e postura."),
      ex(25, "Desenvolvimento em pé com halteres", 2, "8–10", 75, "halteres", YT + "aAR39YWPurg",
        "Abdômen firme, sem arquear a lombar."),
      ex(26, "Rosca martelo com halteres", 3, "10–12", 90, "halteres", YT + "ixc7BH5zFf8",
        "Punhos neutros, cotovelos fixos."),
      ex(27, "Dead bug alternado", 2, "8/lado", 45, "corpo", YT + "XhUpDkFBM0Y",
        "Lombar colada no chão durante todo o movimento."),
    ],
  },
  {
    key: "mobilidade",
    weekday: 5,
    weekdayLabel: "Sábado",
    title: "Mobilidade",
    focus: "Amplitude • recuperação",
    duration: "30–40 min • comece com 5 min de caminhada",
    cardio: null,
    kind: "mobility",
    exercises: [
      ex(28, "Tornozelo • joelho em direção à parede", 2, "10/lado", 20, "tempo", YT + "Ub3ppiLrNfs",
        "Calcanhar no chão; mova só o joelho."),
      ex(29, "Transição de quadril 90/90", 2, "8/lado", 20, "tempo", YT + "fmc0mIj6Ewc",
        "Movimentos lentos em amplitude confortável."),
      ex(30, "Agachamento profundo com apoio", 2, "30 s", 30, "tempo", YT + "nK87zl52I-c",
        "Segure num apoio e respire fundo."),
      ex(31, "Rotação torácica deitado de lado", 2, "8/lado", 20, "tempo", YT + "KLeUbNxMrrI",
        "Joelhos juntos; gire só a parte de cima."),
      ex(32, "Elevação dos braços com bastão", 2, "10", 20, "tempo", YT + "JcgnbcFKITA",
        "Braços retos, sem arquear a lombar."),
      ex(33, "Alongamento dinâmico dos posteriores", 2, "8/lado", 20, "tempo", YT + "R-qnfT6jOyg",
        "Joelho estendido, quadril para trás."),
      ex(34, "Mobilidade de quadril em meio-ajoelhado", 2, "8/lado", 20, "tempo", YT + "QC-RD9zvUEE",
        "Avance o quadril para a frente, tronco ereto."),
      ex(35, "Gato e camelo", 2, "10", 20, "tempo", YT + "6JY6eogIWug",
        "Respire fundo em cada posição."),
      ex(36, "Respiração diafragmática", 1, "3 min", 0, "tempo", YT + "2cufeBFlkq8",
        "Inspire pelo nariz e solte devagar pela boca."),
    ],
  },
  {
    key: "descanso",
    weekday: 6,
    weekdayLabel: "Domingo",
    title: "Descanso",
    focus: "Recuperação",
    duration: "Sem treino programado",
    cardio: null,
    kind: "rest",
    exercises: [],
  },
];

export function weekdayOfDay(day: number): number {
  return (((day - 1) % 7) + 7) % 7;
}

export function sessionForDay(day: number): Session {
  return SESSIONS[weekdayOfDay(day)];
}

export function weekOfDay(day: number): number {
  return Math.min(4, Math.ceil(day / 7));
}

export function daysForSession(weekday: number): number[] {
  const days: number[] = [];
  for (let d = weekday + 1; d <= PROGRAM_DAYS; d += 7) days.push(d);
  return days;
}

/** Primeiro número da faixa de repetições ("4–6" → 4, "8/lado" → 8, "20–40 s" → 20). */
export function targetReps(reps: string): number {
  const m = reps.match(/\d+/);
  return m ? parseInt(m[0], 10) : 0;
}

export function isPerSide(reps: string): boolean {
  return /\/lado/i.test(reps);
}

export function restLabel(rest: number): string {
  if (rest <= 0) return "—";
  if (rest < 60) return `${rest} s`;
  const m = Math.floor(rest / 60);
  const s = rest % 60;
  return s === 0 ? `${m} min` : `${m}:${String(s).padStart(2, "0")}`;
}
