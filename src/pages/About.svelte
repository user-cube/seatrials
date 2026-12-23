<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import { REPO } from '../config';
  import { app } from '../lib/app.svelte';

  // The exams in the order that the author takes them, and how many are passed. Update it, and "whypassed" in lib/text.ts, after each exam.
  const path = ['kcna', 'cka', 'ckad', 'kcsa', 'cks', 'ckne'], passed = 1;
  const about = (i: number) => (i < passed ? app.t.whypassed : i === passed ? app.t.whynow : i === passed + 1 ? app.t.whynext : '');
</script>

<div id="about"><Banner title={app.t.whyh} text={app.t.whyp} />
  <div class="wrap page">
    <section><h2>{app.t.routeh}</h2><p>{app.t.whyshare}</p>
      <ol class="route path">
        {#each path as id, i (id)}<li class={{ done: i < passed, now: i === passed }}><b><a href={app.address('home', id)}>{id.toUpperCase()}</a></b><span>{about(i)}</span></li>{/each}
      </ol>
    </section>
    <section><h2>{app.t.more}</h2><p>{app.t.morep}</p>{#if REPO}<p><a href="{REPO}/blob/HEAD/CONTRIBUTING.md">{app.t.morelink}</a></p>{/if}</section>
  </div>
</div>
