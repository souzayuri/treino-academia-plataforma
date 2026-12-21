# Arquitetura — Treino Yuri

## Stack
- Expo (SDK 58) + Expo Router + React Native + TypeScript + NativeWind 4.
- Dados 100% locais: `lib/workout-store.tsx` (Context + AsyncStorage, chave `treino-yuri:v1`).
  Não usa o servidor/banco do starter (não há login).
- Fonte Manrope (`@expo-google-fonts/manrope`) carregada em `app/_layout.tsx`; textos usam
  o componente `components/ui/txt.tsx` (`Txt` com prop `w` de peso).
- Ícones `@expo/vector-icons` (MaterialCommunityIcons). Háptica `expo-haptics`, tela acordada
  `expo-keep-awake` durante o treino.

## Estrutura
- `data/program.ts` — sessões (7 modelos semanais) com exercícios, vídeos e dicas; helpers
  `weekdayOfDay`, `sessionForDay`, `weekOfDay`, `daysForSession`, `targetReps`, `restLabel`,
  `WEEK_NOTES`, `GENERAL_NOTES`, `LOAD_LABEL`.
- `lib/summary.ts` — tipos `SetLog/ExerciseLog/DayLog`, `summarizeDay`, `previousRecord`,
  formatadores (`formatDuration`, `formatClock`, `formatKg`, `setText`).
- `lib/workout-store.tsx` — estado persistido (`startDate`, `cursor`, `days`, `measurements`) e ações
  (startDay, updateSet, toggleSetDone, finishDay, reopenDay, resetDay, setCursor, medidas mensais, resetAll).
  `ensureSets` cria as séries de cada exercício e copia kg da última sessão que registrou.
- `lib/body-measurements.ts` — modelo `BodyMeasurement`, campos de medição, meses, chaves
  `AAAA-MM`, conversão decimal e cálculo de diferenças.
- Rotas: `app/(tabs)/index.tsx` (Hoje), `app/(tabs)/programa.tsx`, `app/(tabs)/historico.tsx`,
  `app/(tabs)/medidas.tsx` (uma ficha por mês + comparação anual), `app/treino/[day].tsx`
  (sessão + `components/rest-timer.tsx`), `app/resumo/[day].tsx`.
- Componentes: `exercise-card.tsx` (exercício, séries, campos numéricos), `set-dots.tsx`
  (indicador de séries), `wordmark.tsx`, `ui/{txt,press,confirm-modal}.tsx`.
- Testes: `tests/workout.test.ts` (programa, resumo/volume, registros anteriores, formatos) e
  `tests/body-measurements.test.ts` (meses, preenchimento, decimais e diferenças).

## Design — Ritmo Mineral (escolhido pelo usuário)
Estética clara e tátil em tons minerais, com formas robustas, bastante respiro e indicadores
de progresso discretos; transmite calma e consistência para uma rotina de 30 dias.

- **Movimento**: minimalismo mineral/mostruário (wabi-sabi de academia) — superfícies como
  papel pedra, blocos verdes profundos, detalhes em argila.
- **Princípios**: 1) um número grande por tela (o dia); 2) progresso visível mas discreto
  (barras de séries); 3) toque fácil com o polegar, alvos ≥ 44 px; 4) contraste alto para uso
  sob luz de academia.
- **Cores**: fundo pedra claro `#EFE9DF`, superfície `#F9F6F0`, tinta `#1E2622`, verde
  mineral `#315C4C` (cor assinatura), argila `#C2653F` (tempo e pausa), pedra `#E3DACB`.
- **Layout**: cartões largos empilhados, numeral do dia gigante com anéis concêntricos finos
  no canto; nada de grade centralizada.
- **Elementos-assinatura**: anéis minerais no cartão hero; barras `SetDots` por exercício;
  folha flutuante do cronômetro com progresso em argila.
- **Interação**: toque escala 0,985 + opacidade; háptica leve em concluir série; cronômetro
  surge com mola.
- **Tipografia**: Manrope 400/500/600/700/800; numerais tabulares em métricas; caixa alta
  espaçada (tracking 1,5–3) em rótulos.
- **Essência**: o caderno de treino do Yuri em forma de app — direto, disciplinado, sereno.
- **Voz**: frases curtas, imperativas, sem clichê ("Constância vence intensidade.").
- **Marca**: placa verde com halter + "TREINO / YURI" em caixa alta; ícone = halter de placas
  creme e argila.
