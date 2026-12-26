// What every question must have. Used by "npm run questions" and "npm run review".
export const LANGS = ['en', 'pt'];
export const text = s => typeof s === 'string' && s.trim() === s && s.length > 0;
export const isUser = s => /^[a-z\d](-?[a-z\d]){0,38}$/i.test(s);

export function questionProblems(q) {
  const out = [];
  if (!text(q.question)) out.push('missing question');
  if (!Array.isArray(q.wrong) || q.wrong.length !== 3) out.push('needs exactly 3 wrong answers');
  else {
    const options = [q.correct, ...q.wrong];
    if (!options.every(text) || new Set(options).size !== 4) out.push('the 4 answers must be non-empty and different');
    for (const [option, note] of Object.entries(q.whyNot ?? {})) {
      if (!q.wrong.includes(option)) out.push(`"whyNot" explains "${option}", which is not one of the wrong answers`);
      for (const l of LANGS) if (!text(note?.[l])) out.push(`"whyNot" for "${option}" is missing in "${l}"`);
    }
  }
  for (const l of LANGS) if (!text(q.explanation?.[l])) out.push(`missing explanation in "${l}"`);
  if (!/^https:\/\/\S+$/.test(q.source ?? '')) out.push('needs a "source": the https address of an official page');
  if (!Array.isArray(q.reviewedBy) || !q.reviewedBy.every(isUser)) out.push('"reviewedBy" must be a list of GitHub user names, or []');
  if ('aiReviewedBy' in q && (!Array.isArray(q.aiReviewedBy) || !q.aiReviewedBy.length || !q.aiReviewedBy.every(text) || new Set(q.aiReviewedBy).size !== q.aiReviewedBy.length)) out.push('"aiReviewedBy" must be a list of different AI models, such as Claude Opus 5.6, or left out');
  return out;
}
