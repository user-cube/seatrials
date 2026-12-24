<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import Format from '../components/Format.svelte';
  import Helmet from '../components/Helmet.svelte';
  import { app, colour } from '../lib/app.svelte';
  import { lastNew } from '../lib/engine';
  import { loadProgress } from '../lib/storage';
  import { pct } from '../lib/util';

  const cards = app.exams.map((exam, i) => {
    const { answers, tries, steps } = loadProgress(exam.id), list = Object.values(answers);
    return { exam, colour: colour(i), answered: list.length, right: pct(list.filter(Boolean).length, list.length), last: lastNew(tries), solved: Object.entries(steps).filter(([step, done]) => done && step !== 'last').length };
  });
</script>

<div id="exams"><Banner title={app.t.exams} text={app.t.examsp}>
    <a class="topath" href={app.address('kubestronaut')}><Helmet /> {app.t.kubeh}</a>
  </Banner>
  <div class="wrap page">
    <section>
      <div id="examlist">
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
  </div>
</div>
