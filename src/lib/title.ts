import type { InterfaceText } from './text';
import type { Page } from './types';

export function titleOf(page: Page, t: InterfaceText, exam = ''): string {
  const titles = { exams: t.tabsite, kubestronaut: t.kubeh, map: t.maph, labs: t.olh, news: t.newsh, about: t.whyh, home: t.tabexam(exam), mocks: `${exam}: ${t.mockh}`, topics: `${exam}: ${t.topich}`, notes: `${exam}: ${t.notesh}`, reference: `${exam}: ${t.refh}`, exam: `${exam}: ${t.examh}`, tasks: `${exam}: ${t.handsh}` };
  return `${titles[page]} · Sea Trials`;
}
