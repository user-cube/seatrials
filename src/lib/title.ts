import type { InterfaceText } from './text';
import type { Page } from './types';
import { topicName } from './util';

export function titleOf(page: Page, t: InterfaceText, exam = '', topic = ''): string {
  if (page === 'notes' && topic) return `${t.tabtopic(exam, topicName(topic))} · Sea Trials`;
  const titles = { exams: t.tabsite, path: t.pathh, kubestronaut: t.kubeh, map: t.maph, labs: t.olh, news: t.newsh, about: t.whyh, home: t.tabexam(exam), mocks: `${exam}: ${t.mockh}`, topics: `${exam}: ${t.topich}`, notes: `${exam}: ${t.notesh}`, reference: `${exam}: ${t.refh}`, exam: `${exam}: ${t.examh}`, tasks: `${exam}: ${t.handsh}` };
  return `${titles[page]} · Sea Trials`;
}
