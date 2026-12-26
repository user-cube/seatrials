// The names of the pages in the addresses: "cka", "cka-notes" and, for one topic of the notes, "cka-notes-network-policies".
// They are flat, without another "/", because the files of the site have relative addresses.
import { isSitePage, pagesOf } from './plan';
import type { ExamEntry, Page } from './types';

export interface Place { page: Page; exam?: string; topic?: string }

/** The name of a page. The one of the first page is empty. */
export function nameOf({ page, exam, topic }: Place): string {
  if (isSitePage(page)) return page === 'exams' ? '' : page;
  return [exam, page !== 'home' && page, page === 'notes' && topic].filter(Boolean).join('-');
}
/** The page that a name leads to. The topic is not checked: its exam may not be loaded yet. */
export function placeOf(name: string, exams: ExamEntry[]): Place {
  if (isSitePage(name)) return { page: name };
  const [id, page = 'home', ...topic] = name.split('-'), exam = exams.find(e => e.id === id && !e.soon);
  if (!exam) return { page: 'exams' };
  if (!pagesOf(!!exam.lab).includes(page as Page)) return { exam: id, page: 'home' };
  return page === 'notes' && topic.length ? { exam: id, page, topic: topic.join('-') } : { exam: id, page: page as Page };
}
