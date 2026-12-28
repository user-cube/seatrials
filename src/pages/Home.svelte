<script lang="ts">
  import Format from '../components/Format.svelte';
  import LabProgress from '../components/LabProgress.svelte';
  import Ship from '../components/Ship.svelte';
  import ShipWaves from '../components/ShipWaves.svelte';
  import Stage from '../components/Stage.svelte';
  import Titles from '../components/Titles.svelte';
  import Track from '../components/Track.svelte';
  import Transfer from '../components/Transfer.svelte';
  import WeakTopics from '../components/WeakTopics.svelte';
  import { app } from '../lib/app.svelte';
  import { weakTopics } from '../lib/engine';
  import { isReview, stepsOf } from '../lib/plan';
  import { pct } from '../lib/util';

  const exam = $derived(app.current), answers = $derived(app.progress.answers);
  const seen = $derived(app.ids.filter(id => id in answers)), right = $derived(seen.filter(id => answers[id]));
  const last = $derived(app.lastNew);
  const weak = $derived(weakTopics(exam, app.bank, seen.map(id => [app.bank[id], answers[id]])));

  const next = $derived(stepsOf(exam).find(step => !app.progress.steps[step] && step !== 'last' && !(isReview(step) && !app.mistakes.due.length)) ?? 'mix');
  const task = $derived(app.nextTask);
  const toStage = () => document.getElementById('stage')?.scrollIntoView();
  const readConfusions = () => app.open({ page: 'reference', part: 'mixed' });
</script>

<div id="home" class="header-preview ship-framed">
  <div class="hero">
    <div class="wrap exam-intro">
    <div class="pitch"><div class="exam-identity"><span class="exam-container">{exam.name}</span><div class="exam-identity-text"><span>{exam.title}</span><Format lab={!!exam.tasks} /></div></div><h1 id="ttl">{app.t.ttl(exam.name)}</h1><p>{app.t.intro}</p>
      <div class="row" id="cta">
        {#if app.run}
          <button class="go" data-go="resume" onclick={() => app.resume()}>{app.t.cont} {app.nameOf(app.run.kind)}</button><span>{app.t.stopped(app.run.at + 1, app.run.ids.length)}</span>
        {:else if app.taskless}
          <button class="go" onclick={toStage}>{app.t.tostudy}</button>
        {:else if app.stage === 'test' && task}
          <button class="go" data-go={task.id} onclick={() => app.open({ page: 'tasks', part: task.id })}>{app.t.start}: {task.title}</button>
        {:else if app.stage === 'test'}
          <button class="go" data-go={isReview(next) ? 'err' : next} onclick={() => app.begin(isReview(next) ? 'err' : next)}>{isReview(next) ? app.t.err : `${app.t.start} ${app.nameOf(next)}`}</button>
        {:else if app.stage === 'study'}
          <button class="go" onclick={toStage}>{app.t.tostudy}</button>
        {:else}
          <button class="go" onclick={toStage}>{app.settings.lang === 'pt' ? 'Escolher como preparar-me' : 'Choose how to prepare'}</button>
        {/if}
      </div>
      <div class="exam-path-labels"><Titles /></div>
    </div>
    <figure class="exam-voyage"><div class="scene"><i class="orb"></i><Ship /><ShipWaves /></div><figcaption>{app.t.shipnote}</figcaption></figure>
    </div>
    <svg class="exam-header-wave" viewBox="0 0 1440 32" preserveAspectRatio="none" aria-hidden="true"><path d="M0 13C180 40 320-10 540 13S900 36 1100 14s250-6 340 0v18H0Z"/></svg>
  </div>

  <div class="wrap page">
    {#if app.maturity}<p id="maturitynote"><span class="maturity">{app.t[app.maturity]}</span>{#if app.review}<span class="inreview">{app.t.inreview}</span>{/if} {app.maturity === 'alpha' && app.tasks.length ? (Object.keys(app.notes ?? {}).length ? app.t.alphalab : app.t.alphatasks) : app.t[`${app.maturity}p`]}</p>{/if}
    <Stage onlast={readConfusions} />
    {#if exam.tasks}<LabProgress />{:else}
    <section><h2>{app.t.progh}</h2>
      {#if !seen.length}
        <div id="prog0" class="empty"><svg viewBox="0 0 30 24" aria-hidden="true"><path class="c0" d="M0 13h14v11H0z" opacity=".35" /><path class="c1" d="M16 13h14v11H16z" opacity=".35" /><path class="c2" d="M8 0h14v11H8z" opacity=".35" /></svg><div><p>{app.t.prog0(app.ids.length)}</p><button class="go" onclick={() => app.go('topics')}>{app.t.prog0btn}</button></div></div>
      {:else}
      <div id="stats">
        <div><b>{seen.length}<small>/{app.ids.length}</small></b><span>{app.t.stats.seen}</span></div>
        <div><b>{seen.length ? `${pct(right.length, seen.length)}%` : '–'}</b><span>{app.t.stats.right}</span></div>
        <div><b>{last ? `${pct(last.right, last.of)}%` : '–'}</b><span>{app.t.stats.mock}</span></div>
        <div><b>{app.mistakes.due.length + app.mistakes.waiting.length}</b><span>{app.t.stats.err}</span></div>
      </div>
      <div id="bars">
        {#each exam.domains as d (d.id)}
          {@const n = seen.filter(id => app.bank[id].domain === d.id).length}
          {@const r = right.filter(id => app.bank[id].domain === d.id).length}
          <a href={app.address('topics')}><b>{d.name}</b><small>{app.t.bar(r, n)}</small><Track value={r} of={n} colour={app.colourOf(d.id)} /></a>
        {/each}
        <small class="line">{app.t.line}</small>
      </div>
      {/if}
    </section>
    {/if}

    {#if weak.length}<section id="focus"><h2>{app.t.focush}</h2><p>{app.t.focusp}</p><div id="weak"><WeakTopics topics={weak} /></div></section>{/if}

    <Transfer />
  </div>
</div>
