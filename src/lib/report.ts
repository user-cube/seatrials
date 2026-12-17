import { REPO } from '../config';
import { TEXT } from './text';
import type { Lang, Question } from './types';
import { topicName } from './util';

export type Problem = keyof typeof TEXT.en.repkinds;

/** A problem report, in English so that every maintainer can read it. */
export function reportText(examId: string, q: Question, problem: Problem, details: string, lang: Lang) {
  const what = TEXT.en.repkinds[problem], id = `${examId}/${q.id}`;
  return {
    title: `[${id}] ${what}`,
    body: `**Problem:** ${what}\n\n**Details:**\n${details.trim() || '_No details given_'}\n\n---\n**Question** \`${id}\` (${topicName(q.topic)})\n${q.question}\n\n- ${q.correct} **(marked as correct)**\n${q.wrong.map(w => `- ${w}${q.whyNot?.[w] ? ` (why not: ${q.whyNot[w].en})` : ''}`).join('\n')}\n\n**Explanation (${lang}):** ${q.explanation[lang] ?? q.explanation.en}\n**Source:** ${q.source}\n`,
  };
}

export const issueUrl = ({ title, body }: { title: string; body: string }) =>
  `${REPO.replace(/\/+$/, '')}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
