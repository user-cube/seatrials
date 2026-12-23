<script lang="ts">
  // The progress in a hands-on exam: the tasks solved and the topics studied, as the person marked them.
  import { app } from '../lib/app.svelte';
  import { sum } from '../lib/util';
  import Track from './Track.svelte';

  const topics = $derived(app.current.domains.flatMap(d => d.topics)), studied = $derived(topics.filter(t => app.progress.studied[t]));
  const solved = $derived(app.tasks.filter(t => app.progress.steps[t.id]));
</script>

<section><h2>{app.t.progh}</h2>
  {#if !studied.length && !solved.length}
    <div id="prog0" class="empty"><svg viewBox="0 0 30 24" aria-hidden="true"><path class="c0" d="M0 13h14v11H0z" opacity=".35" /><path class="c1" d="M16 13h14v11H16z" opacity=".35" /><path class="c2" d="M8 0h14v11H8z" opacity=".35" /></svg><div><p>{app.taskless ? app.t.prog0early : app.t.prog0(app.tasks.length)}</p>{#if !app.taskless}<button class="go" onclick={() => app.go('tasks')}>{app.t.prog0btn}</button>{/if}</div></div>
  {:else}
    <div id="stats">
      {#if !app.taskless}
      <div><b>{solved.length}<small>/{app.tasks.length}</small></b><span>{app.t.labstats.tasks}</span></div>
      <div><b>{sum(solved.map(t => t.points))}<small>/{sum(app.tasks.map(t => t.points))}</small></b><span>{app.t.labstats.points}</span></div>
      {/if}
      <div><b>{studied.length}<small>/{topics.length}</small></b><span>{app.t.labstats.topics}</span></div>
    </div>
    <div id="bars">
      {#each app.current.domains as d (d.id)}
        {@const n = d.topics.filter(t => app.progress.studied[t]).length}
        <a href={app.address(app.menu.includes('notes') ? 'notes' : 'exam')}><b>{d.name}</b><small>{app.t.studied(n, d.topics.length)}</small><Track value={n} of={d.topics.length} colour={app.colourOf(d.id)} mark={false} /></a>
      {/each}
    </div>
  {/if}
</section>
