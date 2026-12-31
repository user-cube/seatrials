// The state of the site and everything that changes it. Components read "app" and call its methods.
import { nameOf, placeOf, type Place } from './address';
import * as engine from './engine';
import { emptyPath, markPassed, nextOn, readPath } from './path';
import { menuOf, planOf, stageOf } from './plan';
import { emptyProgress, load, loadProgress, loadSettings, put } from './storage';
import { TEXT } from './text';
import type { Target } from './palette';
import { readRun, type Saved } from './transfer';
import type { Bank, ByLang, Exam, ExamEntry, Lab, Lang, Notes, Page, Path, Progress, Question, QuestionFile, Reference, Run, Stage, Text } from './types';
import { isoDay, pct, topicName } from './util';

/** Each page has its own address. The "hash" mode (vite build --mode hash) is for places that only serve index.html. */
const PATHS = import.meta.env.MODE !== 'hash';
const COLOURS = 6; // --p0 to --p5 in app.css
const json = async <T>(path: string): Promise<T> => {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
};
export const colour = (index: number) => `var(--p${index % COLOURS})`;

export interface Notice { text: string; kind: 'ok' | 'gone' | 'bad'; /** Puts back what there was, and says so. */ undo?: () => string; exam?: string }

class App {
  settings = $state(loadSettings());
  exams = $state.raw<ExamEntry[]>([]);
  /** The certifications that the person wants. */
  path = $state.raw<Path>(emptyPath());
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
  /** The list of all the questions of a mock is open, to check it before finishing. */
  checking = $state(false);
  reporting = $state.raw<Question | null>(null);
  pdfOpen = $state(false);
  importing = $state(false);
  /** The quick search, and the part and item of a page it asked to show. The Notes and Reference pages take it and set it back to null. */
  searching = $state(false);
  /** The exam switcher opens the catalogue, rather than the home-page introduction. */
  choosingExam = false;
  /** The group of exams that is open in the catalogue. */
  examGroup = 'kubestronaut';
  want = $state<{ page: Page; part?: string; item?: string } | null>(null);
  /** What just happened, shown at the bottom of the screen, with a way back when there is one. */
  notice = $state.raw<Notice | null>(null);
  /** What the person asked to start while a mock with answers is paused, until they confirm. */
  replacing = $state<string | null>(null);

  /** Interface text plus the text of the open exam, in the chosen language. */
  t = $derived(this.#texts(this.settings.lang));
  /** Mock exams are fully in English, like the real one. Practice keeps the chosen language around the English questions. */
  quizText = $derived(this.run?.exam ? this.#texts('en') : this.t);
  ids = $derived(Object.keys(this.bank));
  /** The exams that have pages here. */
  openIds = $derived(this.exams.filter(e => !e.soon).map(e => e.id));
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
  // Anything new that is saved takes away an older "Undo", which would delete it.
  #saved() { if (this.notice?.undo) this.notice = null; }
  saveProgress() { this.#saved(); put('cm.state.' + this.current.id, this.progress); }
  saveRun() { this.#saved(); put('cm.run.' + this.current.id, this.run); }
  savePath(path: Path) { this.#saved(); this.path = path; put('cm.path', path); }
  setLang(lang: Lang) { this.settings.lang = lang; put('cm.settings', this.settings); }
  setDate(date: string) { this.progress.date = date; this.saveProgress(); }
  setStage(stage: Stage) { this.progress.stage = stage; this.saveProgress(); }
  setStudied(topic: string, done: boolean) { this.progress.studied[topic] = done; this.saveProgress(); }
  setStep(step: string, done: boolean) { this.progress.steps[step] = done; this.saveProgress(); }

  // --- Addresses: ./ to choose an exam, /path, /kubestronaut, /map, /labs, /news and /about, then /kcna, /kcna-mocks, /kcna-topics, /kcna-notes, /kcna-reference and /kcna-exam. Each topic of the notes has one too, such as /kcna-notes-storage. Hands-on exams have /cka-tasks in place of mocks and topics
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
    this.path = readPath(load('cm.path'), this.openIds);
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
  #show(view: typeof this.view, stay = false) { this.day = isoDay(new Date()); this.replacing = null; this.checking = false; this.view = view; if (!stay) scrollTo(0, 0); }
  async #open(id: string, left: () => boolean) {
    const exam = await json<Exam>(`exams/${id}/exam.json`);
    const handsOn = this.exams.find(e => e.id === id)?.lab;
    if (handsOn) exam.tasks = (await json<Lab>(`exams/${id}/lab.json`)).tasks;
    const [notes, reference, ...lists] = await Promise.all([json<Notes>(`exams/${id}/notes.json`), json<Reference>(`exams/${id}/reference.json`), ...(handsOn ? [] : exam.domains).map(d => json<QuestionFile[]>(`exams/${id}/${d.file}.json`))]);
    if (left()) return;
    const bank: Bank = {};
    exam.domains.forEach((d, i) => { for (const q of lists[i] ?? []) bank[q.id] = { ...q, domain: d.id, options: [q.correct, ...q.wrong] }; });
    this.topic = ''; if (this.notice?.exam !== id) this.notice = null; this.exam = exam; this.bank = bank; this.notes = notes; this.reference = reference; this.result = null; this.importing = false;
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
    if (run.spent && !this.checking) run.spent[run.at] += d;
    if (!engine.isTimed(this.current, run.kind)) return true;
    run.ms -= d;
    if (run.ms > 0) return true;
    this.finish(); return false;
  }
  /** Leaving a running mock, by a button, a link or the browser's Back button, stops its clock. */
  #pause() { if (this.view === 'quiz' && this.run && this.elapse()) this.saveRun(); }
  moveTo(i: number) {
    if (!this.elapse() || !this.run) return;
    this.checking = false; this.run.at = Math.max(0, Math.min(this.run.ids.length - 1, i)); this.saveRun(); scrollTo(0, 0);
  }
  answer(option: number) {
    const run = this.run; if (!run) return;
    run.picked[run.at] = option;
    if (!run.exam) { const id = run.ids[run.at]; (run.before ??= {})[id] ??= engine.remember(this.progress, id); engine.record(this.progress, run.ids[run.at], option === 0, isoDay(new Date())); this.saveProgress(); }
    this.saveRun();
  }
  flag() { const run = this.run; if (run) { run.flags[run.at] = !run.flags[run.at]; this.saveRun(); } }
  /** Opens or closes the list of all the questions. The clock keeps running, but no question gets that time. */
  check(on: boolean) { if (!this.elapse()) return; this.checking = on; this.saveRun(); scrollTo(0, 0); }
  /** Leaves a mock or practice as if it had never started: nothing of it stays. */
  quit() {
    const run = this.run; if (!run) return;
    const old = this.saved, name = this.nameOf(run.kind), lost = run.picked.some(p => p !== null);
    engine.forget(this.progress, run.before); this.saveProgress();
    this.run = null; this.saveRun(); this.go(run.exam ? 'mocks' : 'topics');
    if (lost) this.tell(this.t.quitdone(name), 'gone', old);
  }
  finish() {
    if (!this.run) return;
    const timed = engine.isTimed(this.current, this.run.kind);
    if (this.run.exam && (this.run.ms > 0 || !timed)) { const d = Date.now() - this.#last; if (timed) this.run.ms -= d; if (this.run.spent && !this.checking) this.run.spent[this.run.at] += d; }
    const run = $state.snapshot(this.run);
    this.run = null; this.saveRun();
    this.progress = engine.applyResult($state.snapshot(this.progress), run, Date.now(), isoDay(new Date())); this.saveProgress();
    this.result = run; this.#show('result');
  }

  // --- Moving and deleting progress
  get saved(): Saved { return { progress: $state.snapshot(this.progress), run: $state.snapshot(this.run), path: this.path }; }
  restore({ progress, run, path }: Saved) { this.progress = progress; this.run = run; this.saveProgress(); this.saveRun(); if (path) this.savePath(path); }
  /** Deletes the progress in the open exam. */
  wipe() { const old = this.saved; this.restore({ progress: emptyProgress(), run: null }); this.tell(this.t.wiped(this.current.name), 'gone', old); }
  /** Makes one mock new again, or all of them, with a way back. */
  resetMocks(kind = '') {
    const old = this.saved, run = old.run?.exam && (!kind || old.run.kind === kind) ? null : old.run;
    this.restore({ progress: engine.resetMocks(this.current, this.bank, old.progress, kind), run });
    this.tell(this.t.resetdone(kind && this.nameOf(kind)), 'gone', old);
  }
  /** The progress in a few words, such as "120 answered, 80% correct, 2 mocks finished". */
  summary({ answers, tries, steps }: Progress) {
    if (this.current.tasks) return this.t.labline(this.tasks.filter(t => steps[t.id]).length);
    const all = Object.values(answers); return this.t.impline(all.length, pct(all.filter(Boolean).length, all.length), tries.length);
  }

  // --- The path
  namesOf(ids: string[]) { return ids.map(id => this.exams.find(e => e.id === id)?.name ?? id).join(', '); }
  /** Changes the path and says what changed, with a way back. */
  changePath(path: Path, text: string, kind: Notice['kind'] = 'ok') {
    const old = this.path;
    this.savePath(path); this.notice = { text, kind, undo: () => { this.savePath(old); return this.t.pathundone; }, exam: this.exam?.id };
  }
  pass(id: string, done: boolean) {
    const path = markPassed(this.path, id, done), next = nextOn(path);
    this.changePath(path, done ? this.t.pathpassed(this.namesOf([id]), next ? this.namesOf([next]) : '') : this.t.pathunpassed(this.namesOf([id])));
  }

  // --- Messages
  /** Says what just happened. "undo" is what was saved before, when the person can go back to it. */
  tell(text: string, kind: Notice['kind'] = 'ok', undo?: Saved) { this.notice = { text, kind, undo: undo && (() => { this.restore(undo); return this.t.undone; }), exam: this.exam?.id }; }
  undo() { const back = this.notice?.undo; if (back) this.tell(back()); }
}

export const app = new App();
