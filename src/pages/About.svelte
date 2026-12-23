<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import Helmet from '../components/Helmet.svelte';
  import { REPO } from '../config';
  import { app, colour } from '../lib/app.svelte';

  // The exams in the order that the author takes them, and how many are passed. Update it, and "whypassed" in lib/text.ts, after each exam.
  const path = ['kcna', 'cka', 'ckad', 'kcsa', 'cks', 'ckne'], passed = 1;
  const about = (i: number) => (i < passed ? app.t.whypassed : i === passed ? app.t.whynow : i === passed + 1 ? app.t.whynext : '');
  const colourOf = (id: string) => colour(app.exams.findIndex(e => e.id === id));
</script>

<div id="about"><Banner title={app.t.whyh} text={app.t.whyp} />
  <div class="wrap page">
    <section>
      <div class="title voyage">
        <h2><Helmet /> {app.t.routeh}</h2><p>{app.t.whyshare}</p>
        <ol class="stack">
          {#each path as id, i (id)}
            <li><a class={{ box: true, done: i < passed, now: i === passed, later: i > passed }} href={app.address('home', id)} aria-current={i === passed ? 'step' : undefined} style:--c={colourOf(id)}>
              {#if i < passed}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{/if}<b>{id.toUpperCase()}</b><small>{about(i)}</small>
            </a></li>
          {/each}
        </ol>
      </div>
    </section>

    <section><h2>{app.t.makeh}</h2>
      <div class="lasts">{#each app.t.make as [name, text] (name)}<div><b>{name}</b><p>{text}</p></div>{/each}</div>
    </section>

    <section>
      <div class="gains">
        <div class="more"><h2>{app.t.helph}</h2><p>{app.t.helpp}</p>
          {#if REPO}<ul class="links">
            <li><a href="{REPO}/blob/HEAD/CONTRIBUTING.md#review-a-question">{app.t.helpreview}</a></li>
            <li><a href="{REPO}/issues/new/choose">{app.t.helpissue}</a></li>
            <li><a href={REPO}>{app.t.helpcode}</a></li>
          </ul>{/if}
        </div>
        <div id="legal"><h2>{app.t.legalh}</h2><p>{app.t.priv}</p><p>{app.t.disc}</p></div>
      </div>
    </section>
  </div>
</div>
