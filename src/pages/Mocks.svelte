<script lang="ts">
  import Banner from '../components/ExamBanner.svelte';
  import Paper from '../components/Paper.svelte';
  import ResetDialog from '../components/ResetDialog.svelte';
  import Track from '../components/Track.svelte';
  import { app } from '../lib/app.svelte';
  import { isNew, mockWork, withFresh } from '../lib/engine';
  import { stepsOf } from '../lib/plan';
  import { locale, pct } from '../lib/util';

  const tries = $derived(withFresh(app.progress.tries));
  const mocks = $derived(Object.entries(app.t.mocks).map(([kind, [name, text]]) => {
    const mine = tries.filter(t => t.kind === kind), first = mine.find(isNew), again = mine.filter(t => !isNew(t)).at(-1), [title, purpose] = name.split(': ');
    return { kind, title, purpose, text, first, again, done: mine.length > 0, running: app.run?.kind === kind };
  }));
  // The mock to do next: the one in progress, or the first in the plan not done yet.
  const next = $derived(app.run && app.run.kind in app.t.mocks ? app.run.kind : stepsOf(app.current).find(s => s in app.t.mocks && !app.progress.steps[s] && !tries.some(t => t.kind === s)));
  // The mocks with something to delete.
  const used = $derived(Object.keys(app.t.mocks).filter(kind => { const work = mockWork(app.current, app.bank, app.progress, kind); return work.tries || work.answers.length || app.run?.kind === kind; }));
  let resetting = $state(false);
  const recent = $derived([...tries].reverse().slice(0, 12));
</script>

<div id="mocks"><Banner title={app.t.mockh} text={app.t.mockp} />
  <div class="wrap page">
    <section id="mocklist">
      {#each mocks as { kind, title, purpose, text, first, again, done, running } (kind)}
        <div class="card" class:next={kind === next} class:done>
          {#if kind === next}<span class="badge">{app.t.mocknext}</span>{/if}
          <h2>{title}</h2><p><b>{purpose}</b><br>{text}</p>
          <p class="best">
            {#if running && app.run}<span class="state now">{app.t.stopped(app.run.at + 1, app.run.ids.length)}</span>
            {:else if !done}<span class="state">{app.t.notyet}</span>{/if}
            {#if first}<span class="state">{app.t.firsttime(pct(first.right, first.of))}</span>{/if}
            {#if again}<span class="state">{app.t.repeat(pct(again.right, again.of))}</span>{/if}
          </p>
          <button class="go" data-go={running ? 'resume' : kind} onclick={() => (running ? app.resume() : app.begin(kind))}>{running ? app.t.cont : done ? app.t.again : app.t.start}</button>
        </div>
      {/each}
    </section>
    <section><div class="heads"><h2>{app.t.histh}</h2>{#if used.length}<button id="reset" class="danger" aria-haspopup="dialog" onclick={() => (resetting = true)}>{app.t.resetb}</button>{/if}</div><div id="hist">
      {#each recent as t (t.at)}
        <div class="try"><b>{app.nameOf(t.kind)}</b><small>{new Date(t.at).toLocaleDateString(locale(app.settings.lang), { day: 'numeric', month: 'short' })}{isNew(t) ? '' : `, ${app.t.isrepeat}`}</small><Track value={t.right} of={t.of} colour="var(--act)" /><b>{pct(t.right, t.of)}%</b></div>
      {:else}<p class="soft">{app.t.hist0}</p>{/each}
      {#if recent.length}<small class="line">{app.t.line}</small>{/if}
    </div></section>
    <Paper />
  </div>
  {#if resetting}<ResetDialog kinds={used} onclose={() => (resetting = false)} />{/if}
</div>
