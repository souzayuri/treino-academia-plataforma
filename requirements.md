# Treino Yuri — Requisitos

Aplicativo pessoal (um usuário, o Yuri) para executar no celular, na academia, o programa
intermediário de 30 dias "Força e redução de gordura" transcrito de `planilha_yuri.xlsx`.
Funciona offline; os dados ficam no aparelho (AsyncStorage). Sem login.

## Programa
- 30 dias, começando numa segunda-feira. Ciclo semanal: Segunda (peito, ombros, tríceps),
  Terça (quadríceps, glúteos, panturrilhas), Quarta (costas, bíceps, abdômen),
  Quinta (posteriores, glúteos, panturrilhas), Sexta (corpo inteiro, volume reduzido),
  Sábado (mobilidade), Domingo (descanso). 5 semanas: Semana 5 tem apenas os dias 29 e 30.
- Cada exercício tem séries, repetições/tempo, pausa, tipo de carga (barra = peso total,
  halteres = peso por mão, máquina, peso do corpo, tempo), dica de execução e link de vídeo
  (YouTube, os mesmos links da planilha).
- Textos de orientação por semana (semanas 1–4) e orientações gerais da planilha
  (aquecimento, registro, execução por lado, dor).

## Fluxo
- **Hoje**: mostra o dia ativo (cursor), sessão, foco, séries concluídas, semana atual com
  os 7 dias, nota da semana e cardio. Descanso é marcado e avança o dia. Concluir um treino
  avança o cursor para o próximo dia (até 30).
- **Treino do dia**: lista de exercícios (primeiro incompleto aberto). Cada série tem campo
  de kg e de reps (ou tempo), botão de concluir e o timer de descanso inicia sozinho com a
  pausa do exercício (pode somar/subtrair 15 s ou pular). Pode iniciar a pausa manualmente.
  Campos de carga já vêm preenchidos com a última sessão que registrou o exercício, e cada
  exercício mostra o último registro ("dia X • 40 kg × 6/5"). Vídeo, nota por exercício,
  minutos de cardio e observações do treino. Tela acordada durante o treino.
- **Resumo**: cartão de encerramento com tempo, volume (kg), séries, exercícios, cardio,
  cargas registradas e observações. Conclui e vai ao próximo dia, ou reabre para editar.
- **Programa**: os 30 dias por semana com status (feito/em andamento/atual), abre qualquer dia.
- **Histórico**: sessões abertas e concluídas com tempo, volume, séries, cardio; abre o resumo
  (concluídas) ou o treino (abertas). Apagar todos os dados com confirmação.
- **Medidas**: aba com 12 meses do ano, uma ficha por mês, registrando peso, cintura, peito,
  quadril, braço, coxa e observação. Permite editar, salvar e apagar a ficha do mês, mostra
  quantos meses já foram registrados e compara a ficha atual com o mês anterior preenchido.
  O ano pode ser navegado para consultar e registrar outros anos.

## Cálculos
- Volume = kg × reps das séries concluídas, apenas em exercícios com carga (não em tempo).
- Tempo do treino = início (ao abrir a tela do dia) até o encerramento.
- Exercício concluído = todas as séries da tabela marcadas como feitas.
- Medida mensal = uma ficha consolidada por `AAAA-MM`; valores são armazenados como texto para
  preservar a entrada com vírgula decimal e convertidos apenas para calcular diferenças.
