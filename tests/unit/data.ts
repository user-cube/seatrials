import { readFileSync } from 'node:fs';
import { emptyProgress } from '../../src/lib/storage';
import type { Bank, Exam, QuestionFile } from '../../src/lib/types';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../../public/exams/kcna/${file}.json`, import.meta.url), 'utf8'));
export const exam: Exam = read('exam');
export const bank: Bank = {};
for (const d of exam.domains) for (const q of read(d.file!) as QuestionFile[]) bank[q.id] = { ...q, domain: d.id, options: [q.correct, ...q.wrong] };
export { emptyProgress };
