// Everything is saved in this browser. Keys: cm.settings, cm.theme, cm.path, and cm.state.<exam> and cm.run.<exam> for each exam.
import type { Lang, Progress } from './types';

export function load<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null; } catch { return null; }
}
export function put(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: the site works without saving */ }
}

export interface Settings { lang: Lang }
export function loadSettings(): Settings {
  // Before the site had several exams, everything was in cm.state and cm.run.
  const old = load<Progress & { lang?: Lang }>('cm.state');
  if (old && !load('cm.state.kcna')) {
    const { lang: _, ...progress } = old;
    put('cm.state.kcna', progress); put('cm.run.kcna', load('cm.run'));
  }
  const lang = old?.lang ?? ((navigator.language || 'en').startsWith('pt') ? 'pt' : 'en');
  try { localStorage.removeItem('cm.state'); localStorage.removeItem('cm.run'); } catch { /* no storage */ }
  return { lang, ...load<Partial<Settings>>('cm.settings') };
}

export const emptyProgress = (): Progress => ({ stage: '', studied: {}, answers: {}, mistakes: {}, steps: {}, tries: [], date: '' });
export const loadProgress = (exam: string): Progress => complete(load<Partial<Progress>>('cm.state.' + exam) ?? {});

/** Fills in what older versions did not save. Back then a mistake was any question whose last answer was wrong. */
export const complete = (saved: Partial<Progress>): Progress => ({
  ...emptyProgress(), ...saved,
  mistakes: saved.mistakes ?? Object.fromEntries(Object.entries(saved.answers ?? {}).filter(([, right]) => !right).map(([id]) => [id, ''])),
});
