<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import Format from '../components/Format.svelte';
  import Helmet from '../components/Helmet.svelte';
  import { app, colour } from '../lib/app.svelte';
  import { lastNew } from '../lib/engine';
  import { loadProgress } from '../lib/storage';
  import { REQUIRED } from '../lib/titles';
  import type { ExamEntry } from '../lib/types';
  import { pct } from '../lib/util';

  const cards = app.exams.map((exam, i) => {
    const { answers, tries, steps } = loadProgress(exam.id), list = Object.values(answers);
    return { exam, colour: colour(i), answered: list.length, right: pct(list.filter(Boolean).length, list.length), last: lastNew(tries), solved: Object.entries(steps).filter(([step, done]) => done && step !== 'last').length };
  });
  const names = (fits: (exam: ExamEntry) => boolean | undefined) => app.exams.filter(exam => !exam.soon && fits(exam)).map(exam => exam.name).join(', ');
  const ready = names(exam => !exam.maturity), reviewing = names(exam => exam.review);
  // One group for each title of the CNCF. The headings only show when there is more than one group.
  const groups = [
    { id: 'kubestronaut', title: 'Kubestronaut', cards: cards.filter(({ exam }) => REQUIRED.includes(exam.id)) },
    { id: 'golden', title: 'Golden Kubestronaut', cards: cards.filter(({ exam }) => !REQUIRED.includes(exam.id)) },
  ].filter(group => group.cards.length);
</script>

<div id="exams"><Banner title={app.t.exams} text={app.t.examsp}>
    <a class="topath" href={app.address('kubestronaut')}><Helmet /> {app.t.kubeh}</a>
  </Banner>
  <div class="wrap page">
    {#if ready && app.exams.some(exam => exam.maturity === 'alpha')}<p id="ready">{app.t.ready(ready, reviewing)}</p>{/if}
    {#each groups as { id, title, cards } (id)}
      <section>
        {#if groups.length > 1}<h2 class="group" class:gold={id === 'golden'}><Helmet /> {title}</h2>{/if}
        <div class="examlist">
          {#each cards as { exam, colour, answered, right, last, solved } (exam.id)}
            {#if exam.soon}
              <div class="examcard soon" style:--c={colour}><span class="lid">{exam.name}</span><b>{exam.title}</b><span class="tag">{app.t.soon}</span></div>
            {:else}
              <a class="examcard" href={app.address('home', exam.id)} style:--c={colour}>
                <span class="lid">{exam.name}</span><b>{exam.title}</b>
                <span class="tags"><Format lab={exam.lab} />{#if exam.maturity}<span class="maturity">{app.t[exam.maturity]}</span>{/if}{#if exam.review}<span class="inreview">{app.t.inreview}</span>{/if}</span>
                <span>{!exam.lab ? app.t.examcard(exam.bank ?? 0, exam.mocks ?? 0) : exam.tasks ? app.t.labcard(exam.tasks) : app.t.labearly}</span>
                {#if solved || answered}<span class="mine">{exam.lab ? app.t.labline(solved) : app.t.examline(answered, right)}{#if last}<br>{app.t.lastmock(pct(last.right, last.of))}{/if}</span>{/if}
                <span class="act">{app.t.openexam}</span>
              </a>
            {/if}
          {/each}
        </div>
      </section>
    {/each}
  </div>
</div>
