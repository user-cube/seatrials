import type { Lang, Page } from './types';

/** One entry of the News page. "exam" gives it a label and a colour, and "page" is what its title opens. */
export interface NewsEntry { date: string; exam?: string; page: Page; text: Record<Lang, [title: string, text: string]> }

// The newest first. Only what matters to people who study here, in one sentence: every other change is in the releases on GitHub.
export const NEWS: NewsEntry[] = [
  { date: '2026-12-31', exam: 'kcna', page: 'notes', text: {
    en: ['The full KCNA notes are online', 'The notes page now opens the complete notes of the author of this site, with more detail and examples for every domain.'],
    pt: ['As notas completas do KCNA estão online', 'A página das notas abre agora as notas completas do autor deste site, em inglês, com mais detalhe e exemplos para todos os domínios.'] } },
  { date: '2026-12-30', page: 'path', text: {
    en: ['Build your own path', 'Choose the certifications you want, put them in order and mark the ones you passed. The site shows which one is next, with your progress in each.'],
    pt: ['Constrói o teu caminho', 'Escolhe as certificações que queres fazer, põe-nas por ordem e marca as que já fizeste. O site mostra qual é a próxima, com o teu progresso em cada uma.'] } },
  { date: '2026-12-28', exam: 'cka', page: 'tasks', text: {
    en: ['The seatrials tool has a new look', 'Choose one of 9 colour themes, and watch a ship reach the port while your machines start. You can also open the solution before your first check, and the menu says when there is a new version. All the videos show the new look. Update the tool with "brew upgrade seatrials".'],
    pt: ['A ferramenta seatrials tem um visual novo', 'Escolhe um de 9 temas de cores, e vê um navio chegar ao porto enquanto as tuas máquinas arrancam. Também podes abrir a solução antes da primeira verificação, e o menu avisa quando há uma versão nova. Todos os vídeos mostram o visual novo. Atualiza a ferramenta com "brew upgrade seatrials".'] } },
  { date: '2026-12-28', page: 'exams', text: {
    en: ['Website design improvements', 'A refreshed design with more consistent navigation, clearer content and improvements for mobile.'],
    pt: ['Melhorias no design do website', 'Um visual renovado, com navegação mais consistente, conteúdo mais claro e melhorias para mobile.'] } },
  { date: '2026-12-27', exam: 'cka', page: 'tasks', text: {
    en: ['Learn the seatrials tool with a tutorial', 'A small task on real machines, with a note that says what to do next. It does not count in your results. Update the tool with "brew upgrade seatrials", and run "seatrials tutorial".'],
    pt: ['Aprende a usar a ferramenta seatrials com um tutorial', 'Uma tarefa pequena em máquinas reais, com uma nota que diz o que fazer a seguir. Não conta para os teus resultados. Atualiza a ferramenta com "brew upgrade seatrials" e corre "seatrials tutorial".'] } },
  { date: '2026-12-27', exam: 'cka', page: 'tasks', text: {
    en: ['See the seatrials tool in action', 'A video of one minute shows how the tool works. All 33 CKA tasks also have a video of their solution, step by step. Every video has captions.'],
    pt: ['Vê a ferramenta seatrials em ação', 'Um vídeo de um minuto mostra como funciona a ferramenta. As 33 tarefas do CKA também têm um vídeo da solução, passo a passo. Todos os vídeos têm legendas.'] } },
  { date: '2026-12-27', exam: 'cka', page: 'tasks', text: {
    en: ['The seatrials tool has a menu, and you can do a whole task in one window', 'Run seatrials to choose a task, and press the O key to open a shell in a node. If you need help, the solution opens one step at a time. When you finish, "seatrials leave" deletes the machines and keeps your results. For all of this, update the tool with "brew upgrade seatrials".'],
    pt: ['A ferramenta seatrials tem um menu, e podes fazer uma tarefa inteira numa só janela', 'Corre seatrials para escolher uma tarefa, e usa a tecla O para abrir uma shell num nó. Se precisares de ajuda, a solução abre um passo de cada vez. Quando acabares, "seatrials leave" apaga as máquinas e guarda os teus resultados. Para teres tudo isto, atualiza a ferramenta com "brew upgrade seatrials".'] } },
  { date: '2026-12-27', exam: 'cka', page: 'tasks', text: {
    en: ['See what went wrong in a hands-on mock exam', 'When the mock exam of the tool ends, open each task to see your checks, what it asked for and the solution.'],
    pt: ['Vê o que falhou num mock prático', 'Quando o mock da ferramenta termina, abre cada tarefa para veres as tuas verificações, o que era pedido e a solução.'] } },
  { date: '2026-12-26', exam: 'kcna', page: 'mocks', text: {
    en: ['Every KCNA question is verified', 'A person checked all 410 questions, after a review by two AI models. The practice questions now explain every wrong answer too.'],
    pt: ['Todas as perguntas do KCNA estão verificadas', 'Uma pessoa confirmou as 410 perguntas, depois de uma revisão por dois modelos de IA. A prática também explica agora todas as respostas erradas.'] } },
  { date: '2026-12-26', page: 'exams', text: {
    en: ['Mocks and practice have a new look, and a review before you finish', 'A ship crosses the sea as you answer. Before you finish a mock, see every question, with the ones you left blank or flagged. You can also quit without saving anything, or reset your mocks and start again.'],
    pt: ['Os mocks e a prática têm um visual novo, e uma revisão antes de terminares', 'Um navio atravessa o mar à medida que respondes. Antes de terminares um mock, vês todas as perguntas, com as que deixaste em branco ou marcaste. Também podes abandonar sem guardar nada, ou repor os mocks e começar de novo.'] } },
  { date: '2026-12-26', exam: 'kcna', page: 'mocks', text: {
    en: ['The KCNA mocks explain every wrong answer, and say who reviewed each question', 'When you miss a question, you see why your answer was wrong. Below it, one label shows if a person verified the question, and another shows which AI models reviewed it.'],
    pt: ['Os mocks do KCNA explicam todas as respostas erradas e dizem quem reviu cada pergunta', 'Quando falhas uma pergunta, vês porque é que a tua resposta estava errada. Por baixo, uma etiqueta mostra se uma pessoa verificou a pergunta, e outra mostra que modelos de IA a reviram.'] } },
  { date: '2026-12-26', page: 'labs', text: {
    en: ['The tools of the Golden Kubestronaut, in your open lab', 'Start a cluster with Argo, Flux, Kyverno, Prometheus, OpenTelemetry, Backstage and more. Choose an exam, or only the tools you want.'],
    pt: ['As ferramentas do Golden Kubestronaut, no teu lab livre', 'Começa um cluster com Argo, Flux, Kyverno, Prometheus, OpenTelemetry, Backstage e mais. Escolhe um exame, ou só as ferramentas que queres.'] } },
  { date: '2026-12-26', page: 'exams', text: {
    en: ['The KCNA is ready, the CKA is in review, and the other exams are at an early stage', 'The exams at an early stage are now marked as Alpha. You can use them, but they can contain several mistakes, so check what looks wrong in the official pages. The seatrials tool marks them as experimental.'],
    pt: ['O KCNA está pronto, o CKA está em revisão, e os outros exames estão numa fase inicial', 'Os exames numa fase inicial têm agora a marca Alpha. Já os podes usar, mas podem conter vários erros, por isso confirma nas páginas oficiais o que te parecer errado. A ferramenta seatrials marca-os como experimentais.'] } },
  { date: '2026-12-26', exam: 'lfcs', page: 'tasks', text: {
    en: ['The LFCS opens, and all the Golden Kubestronaut exams are here', '28 hands-on tasks with Linux, notes on each of the 32 topics, and a quick reference.'],
    pt: ['O LFCS abre, e já cá estão todos os exames do Golden Kubestronaut', '28 tarefas práticas com Linux, notas sobre cada um dos 32 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'cnpe', page: 'tasks', text: {
    en: ['The CNPE opens, with a platform to repair and to build', '27 hands-on tasks, notes on each of the 18 topics, and a quick reference.'],
    pt: ['O CNPE abre, com uma plataforma para reparar e construir', '27 tarefas práticas, notas sobre cada um dos 18 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'cnpa', page: 'mocks', text: {
    en: ['The CNPA opens, with platform engineering', '161 questions, two mocks, notes on each of the 27 topics, and a quick reference.'],
    pt: ['O CNPA abre, com platform engineering', '161 perguntas, dois mocks, notas sobre cada um dos 27 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'cba', page: 'mocks', text: {
    en: ['The CBA opens, with Backstage', '160 questions, two mocks, notes on each of the 19 topics, and a quick reference.'],
    pt: ['O CBA abre, com o Backstage', '160 perguntas, dois mocks, notas sobre cada um dos 19 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'otca', page: 'mocks', text: {
    en: ['The OTCA opens, with OpenTelemetry', '157 questions, two mocks, notes on each of the 20 topics, and a quick reference.'],
    pt: ['O OTCA abre, com o OpenTelemetry', '157 perguntas, dois mocks, notas sobre cada um dos 20 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'kca', page: 'mocks', text: {
    en: ['The KCA opens, with Kyverno', '163 questions, two mocks, notes on each of the 30 topics, and a quick reference.'],
    pt: ['O KCA abre, com o Kyverno', '163 perguntas, dois mocks, notas sobre cada um dos 30 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'capa', page: 'mocks', text: {
    en: ['The CAPA opens, with Argo', '168 questions, two mocks, notes on each of the 16 topics, and a quick reference.'],
    pt: ['O CAPA abre, com o Argo', '168 perguntas, dois mocks, notas sobre cada um dos 16 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'cgoa', page: 'mocks', text: {
    en: ['The CGOA opens, with GitOps', '168 questions, two mocks, notes on each of the 22 topics, and a quick reference.'],
    pt: ['O CGOA abre, com GitOps', '168 perguntas, dois mocks, notas sobre cada um dos 22 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'cca', page: 'mocks', text: {
    en: ['The CCA opens, with Cilium', '167 questions, two mocks, notes on each of the 23 topics, and a quick reference.'],
    pt: ['O CCA abre, com o Cilium', '167 perguntas, dois mocks, notas sobre cada um dos 23 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'pca', page: 'mocks', text: {
    en: ['The PCA opens, with Prometheus', '172 questions, two mocks, notes on each of the 26 topics, and a quick reference.'],
    pt: ['O PCA abre, com o Prometheus', '172 perguntas, dois mocks, notas sobre cada um dos 26 temas e uma referência rápida.'] } },
  { date: '2026-12-26', exam: 'ica', page: 'tasks', text: {
    en: ['The first exam of the Golden Kubestronaut', '20 hands-on tasks with Istio, notes on each of the 19 topics, and a quick reference.'],
    pt: ['O primeiro exame do Golden Kubestronaut', '20 tarefas práticas com o Istio, notas sobre cada um dos 19 temas e uma referência rápida.'] } },
  { date: '2026-12-25', exam: 'cka', page: 'tasks', text: {
    en: ['8 new tasks', 'Half of them are about troubleshooting. Every topic of the exam now has at least one task.'],
    pt: ['8 tarefas novas', 'Metade é sobre resolução de problemas. Cada tema do exame já tem pelo menos uma tarefa.'] } },
  { date: '2026-12-25', page: 'map', text: {
    en: ['A map of the cluster', 'Follow a Deployment, a Service or a node that fails, step by step. Then stop a part, and see what no longer works.'],
    pt: ['Um mapa do cluster', 'Segue um Deployment, um Service ou um nó que falha, passo a passo. Depois desliga uma peça, e vê o que deixa de funcionar.'] } },
  { date: '2026-12-25', exam: 'cka', page: 'home', text: {
    en: ['Your lab results on the site', 'Import the results of the tool in any hands-on exam, and see your points in each domain and what to practice next.'],
    pt: ['Os resultados do lab no site', 'Importa os resultados da ferramenta em qualquer exame prático, e vê os teus pontos em cada domínio e o que praticar a seguir.'] } },
  { date: '2026-12-25', page: 'labs', text: {
    en: ['Find what is broken', 'The tool breaks something in your open lab, and you find it and repair it. It has 12 different problems, with hints and solutions.'],
    pt: ['Descobre a avaria', 'A ferramenta estraga algo no teu lab livre, e tu descobres o quê e reparas. Tem 12 avarias diferentes, com pistas e soluções.'] } },
  { date: '2026-12-25', page: 'labs', text: {
    en: ['Choose the version of Kubernetes', 'Start an open lab with Kubernetes 1.36 or 1.35, and practice the upgrade to the next version.'],
    pt: ['Escolhe a versão do Kubernetes', 'Começa um lab livre com o Kubernetes 1.36 ou 1.35, e treina a atualização para a versão seguinte.'] } },
  { date: '2026-12-25', page: 'labs', text: {
    en: ['Go back in your open lab', 'Keep a copy of your cluster before an upgrade or an etcd restore, and go back to it as many times as you want.'],
    pt: ['Volta atrás no teu lab livre', 'Guarda uma cópia do cluster antes de um upgrade ou de um restauro do etcd, e volta a ela as vezes que quiseres.'] } },
  { date: '2026-12-25', page: 'labs', text: {
    en: ['Open labs', 'Machines without a task: choose the number of masters and workers, with a cluster or without one, and with the tools that you want.'],
    pt: ['Labs livres', 'Máquinas sem tarefa: escolhe o número de masters e workers, com cluster ou sem ele, e com as ferramentas que quiseres.'] } },
  { date: '2026-12-24', exam: 'ckne', page: 'notes', text: {
    en: ['Notes and a quick reference', 'A short summary of each of the 22 topics, with the commands and the errors to know. The CKNE is now in beta.'],
    pt: ['Notas e referência rápida', 'Um resumo curto de cada um dos 22 temas, com os comandos e os erros a conhecer. O CKNE está agora em beta.'] } },
  { date: '2026-12-24', exam: 'cks', page: 'notes', text: {
    en: ['Notes and a quick reference', 'A short summary of each of the 26 topics, with the commands and the errors to know. The CKS is now in beta.'],
    pt: ['Notas e referência rápida', 'Um resumo curto de cada um dos 26 temas, com os comandos e os erros a conhecer. O CKS está agora em beta.'] } },
  { date: '2026-12-24', exam: 'kcsa', page: 'mocks', text: {
    en: ['A third mock and more practice', '60 new questions in the mock, and 64 to practice by topic. The KCSA now has 290.'],
    pt: ['Um terceiro mock e mais treino', '60 perguntas novas no mock e 64 para treinar por tema. O KCSA tem agora 290.'] } },
  { date: '2026-12-24', exam: 'ckne', page: 'tasks', text: {
    en: ['22 hands-on tasks', 'They cover every topic, such as Cilium, BGP, two connected clusters and traffic for language models.'],
    pt: ['22 tarefas práticas', 'Cobrem todos os temas, como o Cilium, o BGP, dois clusters ligados e o tráfego para modelos de linguagem.'] } },
  { date: '2026-12-24', exam: 'cks', page: 'tasks', text: {
    en: ['29 hands-on tasks', 'They cover every topic, such as Falco, seccomp, audit logs and images with a known vulnerability.'],
    pt: ['29 tarefas práticas', 'Cobrem todos os temas, como o Falco, o seccomp, os registos de auditoria e as imagens com uma vulnerabilidade conhecida.'] } },
  { date: '2026-12-23', exam: 'ckad', page: 'notes', text: {
    en: ['Notes and a quick reference', 'A short summary of each of the 23 topics, with the commands and the errors to know. The CKAD is now in beta.'],
    pt: ['Notas e referência rápida', 'Um resumo curto de cada um dos 23 temas, com os comandos e os erros a conhecer. O CKAD está agora em beta.'] } },
  { date: '2026-12-23', exam: 'ckad', page: 'tasks', text: {
    en: ['17 new hands-on tasks', 'There are now 30, such as a CronJob, a sidecar, a blue/green release and a quota.'],
    pt: ['17 tarefas práticas novas', 'São agora 30, como um CronJob, um sidecar, uma versão blue/green e uma quota.'] } },
  { date: '2026-12-23', page: 'kubestronaut', text: {
    en: ['The path to Kubestronaut', 'Which exams each title asks for, how long it lasts and what you receive.'],
    pt: ['O caminho para Kubestronaut', 'Que exames pede cada título, quanto tempo dura e o que recebes.'] } },
  { date: '2026-12-23', exam: 'ckad', page: 'tasks', text: {
    en: ['The first 13 hands-on tasks', 'They cover all 5 domains, and are shared with the CKA.'],
    pt: ['As primeiras 13 tarefas práticas', 'Cobrem os 5 domínios e são partilhadas com o CKA.'] } },
  { date: '2026-12-22', exam: 'cka', page: 'tasks', text: {
    en: ['25 tasks and a mock exam', 'There are tasks for all 5 domains. "seatrials cka --exam" picks some of them and starts the clock.'],
    pt: ['25 tarefas e um mock exam', 'Há tarefas para os 5 domínios. "seatrials cka --exam" escolhe algumas e começa a contar o tempo.'] } },
  { date: '2026-12-22', page: 'exams', text: {
    en: ['CKAD, CKS and CKNE open in alpha', 'They start with every topic of the curriculum and where to study it.'],
    pt: ['CKAD, CKS e CKNE abrem em alpha', 'Começam com todos os temas do currículo e onde os estudar.'] } },
  { date: '2026-12-21', exam: 'cka', page: 'home', text: {
    en: ['Tasks on a real cluster', 'The seatrials tool prepares a problem in virtual machines on your computer, and checks your result.'],
    pt: ['Tarefas num cluster real', 'A ferramenta seatrials prepara um problema em máquinas virtuais no teu computador e valida o resultado.'] } },
  { date: '2026-12-21', exam: 'kcsa', page: 'home', text: {
    en: ['The KCSA opens', 'With its first questions, two mocks and notes.'],
    pt: ['O KCSA abre', 'Com as primeiras perguntas, dois mocks e notas.'] } },
  { date: '2026-12-18', exam: 'kcna', page: 'notes', text: {
    en: ['Notes and quick search', 'A short summary of each topic, and a search that opens anything with ⌘K or Ctrl+K.'],
    pt: ['Notas e pesquisa rápida', 'Um resumo curto de cada tema e uma pesquisa que abre tudo com ⌘K ou Ctrl+K.'] } },
  { date: '2026-12-17', exam: 'kcna', page: 'mocks', text: {
    en: ['Sea Trials opens with the KCNA', 'Questions by topic, and timed mocks like the real exam.'],
    pt: ['O Sea Trials abre com o KCNA', 'Perguntas por tema e mocks com tempo, como no exame real.'] } },
];
