<script lang="ts">
  import Explanation from '../components/Explanation.svelte';
  import Track from '../components/Track.svelte';
  import WeakTopics from '../components/WeakTopics.svelte';
  import { app } from '../lib/app.svelte';
  import { isNew, weakTopics, withFresh } from '../lib/engine';
  import type { Run } from '../lib/types';
  import { clock, pct, sum, topicName } from '../lib/util';

  let { run }: { run: Run } = $props();
  let all = $state(false);
  const exam = $derived(app.current);
  // In practice only the answered questions count.
  const items = $derived(run.ids.map((id, i) => ({ q: app.bank[id], picked: run.picked[i], ms: run.spent?.[i] })).filter(x => run.exam || x.picked !== null));
  const right = $derived(items.filter(x => x.picked === 0).length), share = $derived(right / items.length);
  // The score of this mock, as saved. When most questions were not new, it is not a measure.
  const saved = $derived(run.exam ? withFresh(app.progress.tries).at(-1) : undefined);
  const repeat = $derived(!!saved && !isNew(saved));
  const verdict = $derived(!run.exam ? app.t.vp : repeat ? app.t.seenbefore(saved!.of - saved!.fresh!, saved!.of) : share >= 0.85 ? app.t.v85 : share * 100 >= exam.pass ? app.t.v75 : share < 0.6 ? app.t.vlow : app.t.v0(Math.ceil((items.length * exam.pass) / 100) - right));
  const weak = $derived(weakTopics(exam, app.bank, items.map(x => [x.q, x.picked === 0])));
  const list = $derived(items.filter(x => all || x.picked !== 0));

  const domains = $derived(exam.domains.map(d => { const l = items.filter(x => x.q.domain === d.id); return { ...d, total: l.length, right: l.filter(x => x.picked === 0).length }; }).filter(d => d.total));
  const fair = $derived((exam.minutes * 6e4) / exam.questions!);
  const slow = $derived(items.map(x => ({ ...x, ms: x.ms ?? 0 })).filter(x => x.ms >= 1000).sort((a, b) => b.ms - a.ms).slice(0, 5));
</script>

<section id="res" class="wrap narrow">
  <button id="back" onclick={() => app.go(run.exam ? 'mocks' : 'topics')}>{app.t.back}</button>
  <h1 id="score">{pct(right, items.length)}%</h1><p id="verd">{app.t.sum(right, items.length)}{verdict}</p>
  {#if run.exam}<p class="soft">{app.t.vnote}</p>{/if}
  {#if run.exam}
    <div id="resfocus"><h2>{app.t.focush}</h2><p>{weak.length ? app.t.focusmock : app.t.focusnone}</p><div id="resweak"><WeakTopics topics={weak} /></div></div>
  {/if}
  <h2>{app.t.bydom}</h2>
  <div id="bydom">
    {#each domains as d (d.id)}<div class="dbar" style:--c={app.colourOf(d.id)}>{d.name}: {app.t.pos(d.right, d.total)}<div><i style:width="{pct(d.right, d.total)}%"></i><u></u></div></div>{/each}
    <small>{app.t.line}</small>
  </div>
  {#if run.exam && run.spent}
    <div id="pace"><h2>{app.t.paceh}</h2>
      <div id="pacestats">
        <div><b>{clock(sum(run.spent))}</b><span>{app.t.pace.used}</span></div>
        <div><b>{clock(sum(run.spent) / items.length)}</b><span>{app.t.pace.avg}</span></div>
        <div><b>{run.spent.filter(ms => ms > fair).length}</b><span>{app.t.pace.over(clock(fair))}</span></div>
      </div>
      {#if slow.length}
        <h3>{app.t.slowh}</h3>
        <div id="slow">{#each slow as { q, picked, ms } (q.id)}<div class="slow"><span lang="en">{q.question}</span><small>{picked === null ? app.t.isnone : picked === 0 ? app.t.isok : app.t.isno}</small><b>{clock(ms)}</b><Track value={ms} of={slow[0].ms} colour={app.colourOf(q.domain)} mark={false} /></div>{/each}</div>
      {/if}
    </div>
  {/if}
  <h2 id="revt">{all ? app.t.allq : app.t.rev(list.length)}</h2>
  <button id="rall" onclick={() => (all = !all)}>{all ? app.t.onlyw : app.t.all}</button>
  <div id="rev">
    {#each list as { q, picked, ms } (q.id)}
      <article><small>{topicName(q.topic)}{ms !== undefined ? ` · ${app.t.spent(clock(ms))}` : ''}</small><h3 lang="en">{q.question}</h3>
        {#if picked !== 0}<p class="soft">{app.t.yours}: {picked === null ? app.t.none : q.options[picked]}</p>{/if}
        <p><b>{app.t.right}: {q.correct}</b></p><div><Explanation question={q} {picked} /></div>
      </article>
    {/each}
  </div>
</section>
