<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import { REPO } from '../config';
  import { app, colour } from '../lib/app.svelte';
  import { lastNew } from '../lib/engine';
  import { loadProgress } from '../lib/storage';
  import { pct } from '../lib/util';

  const cards = app.exams.map((exam, i) => {
    const { answers, tries } = loadProgress(exam.id), list = Object.values(answers);
    return { exam, colour: colour(i), answered: list.length, right: pct(list.filter(Boolean).length, list.length), last: lastNew(tries) };
  });
</script>

<div id="exams"><Banner title={app.t.exams} text={app.t.examsp} />
  <div class="wrap page">
    <section>
      {#if app.failed}<p id="load" role="status">{app.t.fail}</p>{/if}
      <div id="examlist">
        {#each cards as { exam, colour, answered, right, last } (exam.id)}
          {#if exam.soon}
            <div class="examcard soon" style:--c={colour}><span class="lid">{exam.name}</span><b>{exam.title}</b><span class="tag">{app.t.soon}</span></div>
          {:else}
            <a class="examcard" href={app.address('home', exam.id)} style:--c={colour}>
              <span class="lid">{exam.name}</span><b>{exam.title}</b>
              <span>{answered ? app.t.examline(answered, right) : app.t.notyet}{#if last}<br>{app.t.lastmock(pct(last.right, last.of))}{/if}</span>
              <span class="act">{app.t.openexam}</span>
            </a>
          {/if}
        {/each}
      </div>
    </section>
    <section><h2>{app.t.more}</h2><p>{app.t.morep}</p>{#if REPO}<p><a href="{REPO}/blob/HEAD/CONTRIBUTING.md">{app.t.morelink}</a></p>{/if}</section>
  </div>
</div>
