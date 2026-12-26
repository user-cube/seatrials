// The state of the site and everything that changes it. Components read "app" and call its methods.
import { nameOf, placeOf, type Place } from './address';
import * as engine from './engine';
import { menuOf, planOf, stageOf } from './plan';
import { emptyProgress, load, loadProgress, loadSettings, put } from './storage';
import { TEXT } from './text';
import type { Target } from './palette';
import { readRun, type Saved } from './transfer';
import type { Bank, ByLang, Exam, ExamEntry, Lab, Lang, Notes, Page, Progress, Question, QuestionFile, Reference, Run, Stage, Text } from './types';
import { isoDay, topicName } from './util';

/** Each page has its own address. The "hash" mode (vite build --mode hash) is for places that only serve index.html. */
const PATHS = import.meta.env.MODE !== 'hash';
const COLOURS = 6; // --p0 to --p5 in app.css
const json = async <T>(path: string): Promise<T> => {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
};
export const colour = (index: number) => `var(--p${index % COLOURS})`;

class App {
  settings = $state(loadSettings());
  exams = $state.raw<ExamEntry[]>([]);
  /** What is on screen. "loading" until we know which exam to open, "failed" when its files did not arrive. */
  view = $state<Page | 'loading' | 'failed' | 'quiz' | 'result'>('loading');

  /** The topic in the address of the notes, or nothing: /kcna-notes shows the first one. */
  topic = $state('');

  // The open exam, its questions and the progress in it.
  exam = $state.raw<Exam | null>(null);
  bank = $state.raw<Bank>({});
  notes = $state.raw<Notes | null>(null);
  reference = $state.raw<Reference | null>(null);
  progress = $state<Progress>(emptyProgress());
  run = $state<Run | null>(null);
  result = $state.raw<Run | null>(null);
  reporting = $state.raw<Question | null>(null);
  pdfOpen = $state(false);
  importing = $state(false);
  /** The quick search, and the part and item of a page it asked to show. The Notes and Reference pages take it and set it back to null. */
  searching = $state(false);
  want = $state<{ page: Page; part?: string; item?: string } | null>(null);
  /** What the person asked to start while a mock with answers is paused, until they confirm. */
  replacing = $state<string | null>(null);

  /** Interface text plus the text of the open exam, in the chosen language. */
  t = $derived(this.#texts(this.settings.lang));
  /** Mock exams are fully in English, like the real one. Practice keeps the chosen language around the English questions. */
  quizText = $derived(this.run?.exam ? this.#texts('en') : this.t);
  ids = $derived(Object.keys(this.bank));
  stage = $derived(stageOf(this.progress));
  /** Today, read again whenever a page opens. */
  day = $state(isoDay(new Date()));
  mistakes = $derived(engine.mistakes(this.bank, this.progress, this.day));
  /** The last mock with new questions: the only kind of score we give advice on. */
  lastNew = $derived(engine.lastNew(this.progress.tries));

  #texts(lang: Lang): Text {
    const own = this.exam?.text, all = TEXT[lang] ?? TEXT.en;
    return { ...all, ...(this.exam?.tasks && all.lab), ...(own?.[lang] ?? own?.en) } as Text;
  }

  /** The open exam, for components that are only shown when there is one. */
  get current(): Exam { if (!this.exam) throw new Error('No exam is open'); return this.exam; }
  /** The tasks of a hands-on exam, and the same as a plan. */
  tasks = $derived(this.exam?.tasks ?? []);
  plan = $derived(this.exam ? planOf(this.exam) : []);
  /** The pages of the open exam that have something to show. */
  menu = $derived(this.exam && this.notes && this.reference ? menuOf(this.exam, this.notes, this.reference) : []);
  /** The first task not solved yet, or the first one when all are. */
  nextTask = $derived(this.plan.find(t => !this.progress.steps[t.id]) ?? this.plan[0]);
  /** True in a hands-on exam that has no tasks yet. There is then nothing to solve, only topics to study. */
  get taskless() { return !!this.exam?.tasks && !this.tasks.length; }
  tasksOf(topic: string) { return this.tasks.filter(t => this.exam?.practice?.[topic]?.includes(t.id)); }
  topicsOf(task: string) { return Object.entries(this.exam?.practice ?? {}).filter(([, ids]) => ids.includes(task)).map(([topic]) => topic); }
  /** Set while the open exam is not complete. */
  get maturity() { return this.exams.find(e => e.id === this.exam?.id)?.maturity; }
  /** The content of the open exam is being checked. */
  get review() { return !!this.exams.find(e => e.id === this.exam?.id)?.review; }
  colourOf(domain: string) { return colour(this.current.domains.findIndex(d => d.id === domain)); }
  say(text: ByLang) { return text[this.settings.lang] ?? text.en; }
  explain(q: Question) { return this.say(q.explanation); }

  /** Why a wrong option is wrong, when we have something to say about it. */
  whyNot(q: Question, option: number | null) { const note = option ? q.whyNot?.[q.options[option]] : undefined; return note && this.say(note); }

  /** The name of a mock, domain or topic. */
  nameOf(kind: string): string {
    if (kind === 'err') return this.t.err;
    if (this.t.mocks[kind]) return this.t.mocks[kind][0].split(':')[0];
    return this.current.domains.find(d => d.id === kind)?.name ?? topicName(kind);
  }

  /** Opens what the quick search found. */
  open(to: Target) {
    this.searching = false;
    if ('begin' in to) { if (this.run?.kind === to.begin) this.resume(); else this.begin(to.begin); return; }
    this.want = to.part ? to : null;
    this.go(to.page, to.page === 'notes' ? to.part : undefined);
  }

  // --- Saving
  saveProgress() { put('cm.state.' + this.current.id, this.progress); }
  saveRun() { put('cm.run.' + this.current.id, this.run); }
  setLang(lang: Lang) { this.settings.lang = lang; put('cm.settings', this.settings); }
  setDate(date: string) { this.progress.date = date; this.saveProgress(); }
  setStage(stage: Stage) { this.progress.stage = stage; this.saveProgress(); }
  setStudied(topic: string, done: boolean) { this.progress.studied[topic] = done; this.saveProgress(); }
  setStep(step: string, done: boolean) { this.progress.steps[step] = done; this.saveProgress(); }

  // --- Addresses: ./ to choose an exam, /kubestronaut, /map, /labs, /news and /about, then /kcna, /kcna-mocks, /kcna-topics, /kcna-notes, /kcna-reference and /kcna-exam. Each topic of the notes has one too, such as /kcna-notes-storage. Hands-on exams have /cka-tasks in place of mocks and topics
  /** The address of a page, of the open exam unless you name another, or of one topic of the notes. */
  address(page: Page, exam = this.exam?.id, topic?: string) {
    const name = nameOf({ page, exam, topic });
    return PATHS ? name || './' : '#' + name;
  }
  #where(): Place {
    return placeOf(PATHS ? location.pathname.split('/').pop()!.replace(/\.html$/, '') : location.hash.slice(1), this.exams);
  }
  /** Links inside the site change the page without loading it again. */
  #follow(e: MouseEvent) {
    const link = (e.target as Element).closest?.('a');
    if (!link || link.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const here = new URL('./', location.href), to = link.href;
    if (!to.startsWith(here.href) || !/^[a-z0-9-]*$/.test(to.slice(here.href.length))) return;
    e.preventDefault(); this.#visit(to);
  }
  #visit(address: string) { if (new URL(address, location.href).href !== location.href) history.pushState(null, '', address); this.route(); }
  async start() {
    try { this.exams = await json<ExamEntry[]>('exams/index.json'); } catch { this.#show('failed'); return; }
    addEventListener(PATHS ? 'popstate' : 'hashchange', () => this.route());
    if (PATHS) document.addEventListener('click', e => this.#follow(e));
    await this.route();
  }
  #visits = 0;
  async route() {
    this.#pause();
    const to = this.#where(), visit = ++this.#visits, left = () => visit !== this.#visits;
    if (to.exam && to.exam !== this.exam?.id) {
      try { await this.#open(to.exam, left); } catch { if (!left()) this.#show('failed'); return; }
      if (left()) return; // to another page, while this exam was loading
    }
    const topic = this.exam?.domains.some(d => d.topics.includes(to.topic!)) ? to.topic! : '';
    // From one topic to another the page stays where it is, and the notes show the start of the topic.
    const stay = this.view === 'notes' && to.page === 'notes' && topic !== this.topic;
    this.topic = topic; this.#show(to.page, stay);
  }
  go(page: Page, topic?: string) {
    const address = this.address(page, undefined, topic);
    if (PATHS) this.#visit(address); else if (location.hash === address) this.route(); else location.hash = address;
  }
  #show(view: typeof this.view, stay = false) { this.day = isoDay(new Date()); this.replacing = null; this.view = view; if (!stay) scrollTo(0, 0); }
  async #open(id: string, left: () => boolean) {
    const exam = await json<Exam>(`exams/${id}/exam.json`);
    const handsOn = this.exams.find(e => e.id === id)?.lab;
    if (handsOn) exam.tasks = (await json<Lab>(`exams/${id}/lab.json`)).tasks;
    const [notes, reference, ...lists] = await Promise.all([json<Notes>(`exams/${id}/notes.json`), json<Reference>(`exams/${id}/reference.json`), ...(handsOn ? [] : exam.domains).map(d => json<QuestionFile[]>(`exams/${id}/${d.file}.json`))]);
    if (left()) return;
    const bank: Bank = {};
    exam.domains.forEach((d, i) => { for (const q of lists[i] ?? []) bank[q.id] = { ...q, domain: d.id, options: [q.correct, ...q.wrong] }; });
    this.topic = ''; this.exam = exam; this.bank = bank; this.notes = notes; this.reference = reference; this.result = null; this.importing = false;
    this.progress = loadProgress(id); this.run = readRun(exam, bank, load('cm.run.' + id));
  }

  // --- Mocks and practice
  #last = 0; // when the clock was last read
  /** Starts a mock or practice. It takes the place of the saved one, so a mock with answers needs a confirmation first. */
  begin(kind: string, confirmed = false) {
    if (!confirmed && this.run?.exam && this.run.picked.some(p => p !== null)) { this.replacing = kind; return; }
    this.run = engine.newRun(this.current, this.bank, this.progress, kind, this.day); this.resume();
  }
  resume() { this.#last = Date.now(); this.saveRun(); this.#show('quiz'); }
  /** Takes the time since the last call from the clock and adds it to the question on screen. Returns false when time is up. */
  elapse(): boolean {
    const run = this.run, now = Date.now(), d = now - this.#last;
    this.#last = now;
    if (!run?.exam) return true;
    if (run.spent) run.spent[run.at] += d;
    if (!engine.isTimed(this.current, run.kind)) return true;
    run.ms -= d;
    if (run.ms > 0) return true;
    this.finish(); return false;
  }
  /** Leaving a running mock, by a button, a link or the browser's Back button, stops its clock. */
  #pause() { if (this.view === 'quiz' && this.run && this.elapse()) this.saveRun(); }
  moveTo(i: number) {
    if (!this.elapse() || !this.run) return;
    this.run.at = Math.max(0, Math.min(this.run.ids.length - 1, i)); this.saveRun(); scrollTo(0, 0);
  }
  answer(option: number) {
    const run = this.run; if (!run) return;
    run.picked[run.at] = option;
    if (!run.exam) { engine.record(this.progress, run.ids[run.at], option === 0, isoDay(new Date())); this.saveProgress(); }
    this.saveRun();
  }
  flag() { const run = this.run; if (run) { run.flags[run.at] = !run.flags[run.at]; this.saveRun(); } }
  finish() {
    if (!this.run) return;
    const timed = engine.isTimed(this.current, this.run.kind);
    if (this.run.exam && (this.run.ms > 0 || !timed)) { const d = Date.now() - this.#last; if (timed) this.run.ms -= d; if (this.run.spent) this.run.spent[this.run.at] += d; }
    const run = $state.snapshot(this.run);
    this.run = null; this.saveRun();
    this.progress = engine.applyResult($state.snapshot(this.progress), run, Date.now(), isoDay(new Date())); this.saveProgress();
    this.result = run; this.#show('result');
  }

  // --- Moving and deleting progress
  get saved(): Saved { return { progress: $state.snapshot(this.progress), run: $state.snapshot(this.run) }; }
  restore({ progress, run }: Saved) { this.progress = progress; this.run = run; this.saveProgress(); this.saveRun(); }
  wipe() { this.restore({ progress: emptyProgress(), run: null }); }
}

export const app = new App();
