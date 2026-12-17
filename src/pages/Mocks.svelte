<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import Paper from '../components/Paper.svelte';
  import Track from '../components/Track.svelte';
  import { app } from '../lib/app.svelte';
  import { isNew, withFresh } from '../lib/engine';
  import { locale, pct } from '../lib/util';

  const tries = $derived(withFresh(app.progress.tries));
  const mocks = $derived(Object.entries(app.t.mocks).map(([kind, [name, text]]) => {
    const mine = tries.filter(t => t.kind === kind), first = mine.find(isNew), again = mine.filter(t => !isNew(t)).at(-1), [title, purpose] = name.split(': ');
    return { kind, title, purpose, text, first, again, done: mine.length > 0, running: app.run?.kind === kind };
  }));
  const recent = $derived([...tries].reverse().slice(0, 12));
</script>

<div id="mocks"><Banner title={app.t.mockh} text={app.t.mockp} />
  <div class="wrap page">
    <section id="mocklist">
      {#each mocks as { kind, title, purpose, text, first, again, done, running } (kind)}
        <div class="card"><h2>{title}</h2><p><b>{purpose}</b><br>{text}</p>
          <p class="best">{first ? app.t.firsttime(pct(first.right, first.of)) : ''}{#if first && again}<br>{/if}{again ? app.t.repeat(pct(again.right, again.of)) : ''}</p>
          <button class="go" data-go={running ? 'resume' : kind} onclick={() => (running ? app.resume() : app.begin(kind))}>{running ? app.t.cont : done ? app.t.again : app.t.start}</button>
        </div>
      {/each}
    </section>
    <section><h2>{app.t.histh}</h2><div id="hist">
      {#each recent as t (t.at)}
        <div class="try"><b>{app.nameOf(t.kind)}</b><small>{new Date(t.at).toLocaleDateString(locale(app.settings.lang), { day: 'numeric', month: 'short' })}{isNew(t) ? '' : `, ${app.t.isrepeat}`}</small><Track value={t.right} of={t.of} colour="var(--act)" /><b>{pct(t.right, t.of)}%</b></div>
      {:else}<p class="soft">{app.t.hist0}</p>{/each}
      {#if recent.length}<small class="line">{app.t.line}</small>{/if}
    </div></section>
    <Paper />
  </div>
</div>
