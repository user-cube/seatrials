import type { InterfaceText, TEXT } from './text';

export type Lang = keyof typeof TEXT;
/** The pages of the site itself, outside any exam. */
export type SitePage = 'exams' | 'path' | 'kubestronaut' | 'map' | 'labs' | 'news' | 'about';
export type Page = SitePage | 'home' | 'mocks' | 'topics' | 'notes' | 'reference' | 'exam' | 'tasks';

export type Maturity = 'alpha' | 'beta';

/** One line of public/exams/index.json. "soon" exams only show a card. The ones with
 * a "maturity" work, but are not complete: an "alpha" exam is at an early stage, and can contain several mistakes.
 * "review" shows a second label: somebody is checking the content now.
 * "lab" exams are hands-on: they have tasks (lab.json) in place of questions, and the build counts them in "tasks".
 * For the others it counts every question in "bank", and the "mocks". "questions", "minutes" and "pass" are the rules of the real exam. */
export interface ExamEntry { id: string; name: string; title: string; soon?: boolean; maturity?: Maturity; review?: boolean; lab?: boolean; tasks?: number; bank?: number; mocks?: number; questions?: number; minutes: number; pass: number; price: number }

/** public/exams/<id>/lab.json, written by "seatrials export" in the lab repository. The statement and the solution are HTML. */
export interface Lab { domains: { name: string; weight: number }[]; tasks: Task[] }
export interface Task { id: string; title: string; /** The name of the domain. */ domain: string; minutes: number; points: number; checks: { name: string; points: number }[]; statement: string; solution: string }

/** The best result of a task in the seatrials tool. */
export interface TaskResult { points: number; total: number; seconds: number }

/** Hands-on exams have no questions, so their domains have no "perMock" or "file". */
export interface Domain { id: string; name: string; weight: number; perMock?: number; file?: string; topics: string[] }

/** Text about one exam, in one language. */
export interface ExamText {
  intro: string; mockp: string; topicp: string; checked: string;
  courses: [name: string, url: string, text: string][];
  mocks: Record<string, [name: string, text: string]>;
  conf: [string, string][]; facts: [string, string][]; links: [name: string, url: string][];
  rules: [title: string, items: string[]][];
  labs: string[];
  /** Examples in the search boxes, when the ones of the site do not suit the exam. */
  refhint?: string; noteshint?: string;
  /** For an exam without Kubernetes: the text of the tasks, and the exercises of the reference. */
  handsp?: string; refp?: string; labh?: string; labp?: string;
}
export type Text = InterfaceText & ExamText;

/** public/exams/<id>/exam.json. Hands-on exams have no "questions", "perMock" or "file". */
export interface Exam {
  id: string; name: string; title: string; questions?: number; minutes: number; pass: number;
  domains: Domain[]; labs: string[];
  /** Official pages to study each topic from. */
  study: Record<string, [title: string, url: string][]>;
  /** The complete notes of the author, on another site. */
  fullNotes?: string;
  /** Hands-on exams only: the sites that the browser of the real exam can open. */
  docs?: [name: string, url: string][];
  /** The exam has no browser, only the manual pages and the documents of the machine. */
  offline?: boolean;
  /** Hands-on exams only: the tasks, from lab.json, and the ones that practice each topic. */
  tasks?: Task[]; practice?: Record<string, string[]>;
  text: { en: ExamText } & Record<string, ExamText>;
}

export type ByLang = { en: string } & Record<string, string>;
/** public/exams/<id>/notes.json: topic -> a short summary, the base concepts and what helps most in the exam. */
export type Notes = Record<string, { summary: ByLang; concepts: { term: ByLang; text: ByLang }[]; exam: ByLang[] }>;
/** public/exams/<id>/reference.json: the short version of the subject, to look things up while reviewing. */
export interface Reference {
  failures: { sign: string; run: string; text: ByLang }[];
  commands: { title: ByLang; items: { run: string; text: ByLang }[] }[];
  numbers: { value: string; text: ByLang }[];
  sources: Record<'failures' | 'commands' | 'numbers', [title: string, url: string][]>;
}

/** A question as written in the JSON files. */
export interface QuestionFile { id: string; set: string; topic: string; question: string; correct: string; wrong: string[]; explanation: { en: string } & Record<string, string>;
  /** Wrong options that are easy to confuse -> why they are wrong, in each language. */
  whyNot?: Record<string, { en: string } & Record<string, string>>;
  /** Official page that supports the answer, and the people who checked the question against it. */
  source: string; reviewedBy: string[];
  /** AI models that checked the question. It does not count as verified: only people do that. */
  aiReviewedBy?: string[] }
/** The same, ready to use. options[0] is always the correct one. */
export interface Question extends QuestionFile { domain: string; options: string[] }
export type Bank = Record<string, Question>;

export type Stage = 'study' | 'test';
/** "fresh" counts the questions the person had never seen, and "freshRight" how many of those were right. Missing in older progress. */
export interface Try { kind: string; right: number; of: number; at: number; fresh?: number; freshRight?: number }
export interface Progress {
  /** question id -> was the last answer correct? */
  answers: Record<string, boolean>;
  /** Where the person is: still studying, or ready to test. Empty until they say. */
  stage: Stage | '';
  /** topics they have checked (true) or unchecked (false) by hand. A topic with neither follows its practice questions. */
  studied: Record<string, boolean>;
  /** Questions to fix -> '' until answered right, then the day (YYYY-MM-DD) of the first right answer. A second one on another day clears it. */
  mistakes: Record<string, string>;
  /** review step, or task of a hands-on exam -> done */
  steps: Record<string, boolean>;
  /** task of a hands-on exam -> its best result, when the person imported the results of the tool */
  lab?: Record<string, TaskResult>;
  /** finished mocks, oldest first */
  tries: Try[];
  /** exam date as YYYY-MM-DD, or empty */
  date: string;
}

/** The certifications that a person wants, in their order, and the ones they passed. The ids are the ones of the exams. The names are also the saved format. */
export interface Path { exams: string[]; passed: string[] }

/** A mock or a practice in progress. All the lists have one item per question. The names are also the saved format. */
export interface Run {
  kind: string; exam: boolean; ids: string[];
  /** shuffled positions of the options */
  order: number[][];
  picked: (number | null)[]; flags: boolean[]; at: number;
  /** time left, and time spent per question, in milliseconds */
  ms: number; spent?: number[];
  /** Practice only: what was saved about each question before it was answered here, to put it back when the person quits. */
  before?: Record<string, Before>;
}
/** The last answer and the mistake of a question, when it had them. */
export interface Before { answer?: boolean; mistake?: string }
