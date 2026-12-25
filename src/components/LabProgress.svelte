<script lang="ts">
  // The progress in a hands-on exam: the tasks solved and the topics studied, as the person marked them or from the results of the tool.
  import { app } from '../lib/app.svelte';
  import { practiceNext, pointsOf } from '../lib/lab';
  import { sum } from '../lib/util';
  import type { Task } from '../lib/types';
  import Track from './Track.svelte';

  const topics = $derived(app.current.domains.flatMap(d => d.topics)), studied = $derived(topics.filter(t => app.progress.studied[t]));
  const solved = $derived(app.tasks.filter(t => app.progress.steps[t.id]));
  const tried = $derived(solved.length > 0 || !!Object.keys(app.progress.lab ?? {}).length);
  /** Only with the results of the tool: without them, the button at the top already opens the next task. */
  const next = $derived(Object.keys(app.progress.lab ?? {}).length ? practiceNext(app.current, app.progress) : []);
  const minutes = (seconds: number) => Math.ceil(seconds / 60);
  const points = (tasks: Task[]) => sum(tasks.map(t => pointsOf(app.progress, t)));
</script>

<section><h2>{app.t.progh}</h2>
  {#if !studied.length && !tried}
    <div id="prog0" class="empty"><svg viewBox="0 0 30 24" aria-hidden="true"><path class="c0" d="M0 13h14v11H0z" opacity=".35" /><path class="c1" d="M16 13h14v11H16z" opacity=".35" /><path class="c2" d="M8 0h14v11H8z" opacity=".35" /></svg><div><p>{app.taskless ? app.t.prog0early : app.t.prog0(app.tasks.length)}</p>{#if !app.taskless}<button class="go" onclick={() => app.go('tasks')}>{app.t.prog0btn}</button> <button data-import onclick={() => (app.importing = true)}>{app.t.labimport}</button>{/if}</div></div>
  {:else}
    <div id="stats">
      {#if !app.taskless}
      <div><b>{solved.length}<small>/{app.tasks.length}</small></b><span>{app.t.labstats.tasks}</span></div>
      <div><b>{points(app.tasks)}<small>/{sum(app.tasks.map(t => t.points))}</small></b><span>{app.t.labstats.points}</span></div>
      {/if}
      <div><b>{studied.length}<small>/{topics.length}</small></b><span>{app.t.labstats.topics}</span></div>
    </div>
    <div id="bars">
      {#each app.current.domains as d (d.id)}
        {@const n = d.topics.filter(t => app.progress.studied[t]).length}
        {@const mine = app.tasks.filter(t => t.domain === d.name)}
        {#if tried && mine.length}
          <a href={app.address('tasks')}><b>{d.name}</b><small>{app.t.labbar(points(mine), sum(mine.map(t => t.points)))}</small><Track value={points(mine)} of={sum(mine.map(t => t.points))} colour={app.colourOf(d.id)} /></a>
        {:else}
          <a href={app.address(app.menu.includes('notes') ? 'notes' : 'exam')}><b>{d.name}</b><small>{app.t.studied(n, d.topics.length)}</small><Track value={n} of={d.topics.length} colour={app.colourOf(d.id)} mark={false} /></a>
        {/if}
      {/each}
      {#if tried}<small class="line">{app.t.line}</small>{/if}
    </div>
    {#if !app.taskless}<div class="row"><button data-import onclick={() => (app.importing = true)}>{app.t.labimport}</button></div>{/if}
  {/if}
</section>
{#if next.length}
  <section id="focus"><h2>{app.t.labfocush}</h2><p>{app.t.labfocusp}</p>
    {#each next as { task, why, result } (task.id)}
      <div class="item weak" style:--c={app.colourOf(app.current.domains.find(d => d.name === task.domain)!.id)}>
        <div><b>{task.title}</b><small>{why === 'new' ? app.t.labwhy.new : why === 'slow' ? app.t.labwhy.slow(minutes(result!.seconds), task.minutes) : app.t.labwhy.points(result!.points, result!.total)}</small></div>
        <button data-go={task.id} onclick={() => app.open({ page: 'tasks', part: task.id })}>{app.t.openexam}</button>
      </div>
    {/each}
  </section>
{/if}
