<script lang="ts">
  // Asks where the person is. Those still studying get the sources and a list of topics; those ready to test get the review steps.
  import { app } from '../lib/app.svelte';
  import { isStudied, topicScore } from '../lib/engine';
  import { adviceFor, daysLeft, isReview, stepsOf } from '../lib/plan';
  import type { Stage } from '../lib/types';
  import { pct, topicName } from '../lib/util';
  import Sources from './Sources.svelte';

  let { onlast }: { onlast: () => void } = $props();
  const stages: Stage[] = ['study', 'test'];
  /** With no tasks yet, there is only one answer: to study. */
  const now = $derived(app.taskless ? 'study' : app.stage);
  const topics = $derived(app.current.domains.flatMap(d => d.topics));
  const done = $derived(Object.fromEntries(topics.map(t => [t, isStudied(app.bank, app.progress, t)])));
  const score = $derived(Object.fromEntries(topics.map(t => [t, topicScore(app.bank, app.progress, t)])));
  const studied = $derived(topics.filter(t => done[t]).length);
  const days = $derived(daysLeft(app.progress.date));
  const lastTry = $derived(app.lastNew), last = $derived(lastTry && pct(lastTry.right, lastTry.of));
  const advice = $derived(now ? adviceFor(now, days, last) : null);
  const task = (step: string) => app.tasks.find(t => t.id === step);
  const steps = $derived(stepsOf(app.current));
  const next = $derived(steps.find(s => !app.progress.steps[s]));
  /** Mocks after the second and the reviews after them share the text of Mock 2 and its review. */
  const label = (step: string): string[] => { const t = task(step); return t ? [t.title, `${t.domain}. ${app.t.labmeta(t.minutes, t.points)}.`] : app.t.plan[step as keyof typeof app.t.plan] ?? (isReview(step) ? app.t.plan.review2 : [app.nameOf(step), app.t.plan.mock2[1]]); };
  const running = $derived(app.run?.kind);
  const start = (step: string) => (step === 'last' ? onlast() : task(step) ? app.open({ page: 'tasks', part: step }) : isReview(step) ? app.begin('err') : running === step ? app.resume() : app.begin(step));
</script>

<section id="stage">
  <h2>{app.taskless ? app.t.studyh : app.t.stageh}</h2>
  {#if !app.taskless}
  <div id="stages">
    {#each stages as stage (stage)}
      <label class:on={app.stage === stage}><input type="radio" name="stage" value={stage} checked={app.stage === stage} onchange={() => app.setStage(stage)}><span><b>{app.t.stages[stage][0]}</b>{app.t.stages[stage][1]}</span></label>
    {/each}
  </div>
  {/if}
  <p class="soft">{app.t.honest}</p>

  {#if now}
    <div class="row when"><label for="date">{app.t.datel}</label><input type="date" id="date" value={app.progress.date} onchange={e => app.setDate(e.currentTarget.value)}></div>
    {#if advice}<p id="advice" role="status">{app.t.advice[advice](days, last ?? 0)}</p>{/if}
  {/if}

  {#if now === 'study'}
    <div id="study">
      <h3>{app.t.sources}</h3>
      {#each app.t.courses as [name, url, text]}<p><a href={url} target="_blank" rel="noopener">{name}</a><br>{text}</p>{/each}
      <div class="groups">{#each app.current.domains as d (d.id)}
        <div class="group" style:--c={app.colourOf(d.id)}><h3>{d.name} <small>{d.weight}%</small></h3>
          {#each d.topics as topic (topic)}
            <div class="item" class:done={done[topic]}>
              <div><label><input type="checkbox" id="studied-{topic}" checked={done[topic]} onchange={e => app.setStudied(topic, e.currentTarget.checked)}><b>{topicName(topic)}</b></label>{#if app.current.tasks}{#each app.tasksOf(topic) as t (t.id)}<span class="score">{app.t.taskfor(t.title)}</span>{/each}{:else}<span class="score">{app.t.topicq(score[topic].answered, score[topic].total, score[topic].right)}</span>{/if}<Sources {topic} /></div>
              {#if app.current.tasks}{#if app.notes?.[topic]}<button data-go={topic} aria-label="{app.t.nnotes}: {topicName(topic)}" onclick={() => app.open({ page: 'notes', part: topic })}>{app.t.nnotes}</button>{/if}
              {:else}<button data-go={topic} onclick={() => app.begin(topic)}>{app.t.practice}</button>{/if}
            </div>
          {/each}
        </div>
      {/each}</div>
      <div class="row end"><b>{app.t.studied(studied, topics.length)}</b>{#if studied === topics.length && !app.taskless}<button class="go" onclick={() => app.setStage('test')}>{app.t.alldone}</button>{/if}</div>
    </div>
  {:else if now === 'test'}
    <h3>{app.t.planh}</h3>
    <div id="plan">
      {#each steps as step (step)}
        <div class="item" class:now={step === next} class:done={app.progress.steps[step]}>
          <label><input type="checkbox" id="step-{step}" checked={!!app.progress.steps[step]} onchange={e => app.setStep(step, e.currentTarget.checked)}><span><b>{label(step)[0]}</b>{label(step)[1]}</span></label>
          <button class:go={step === next} data-go={isReview(step) ? 'err' : step} disabled={isReview(step) && !app.mistakes.due.length} onclick={() => start(step)}>{step === 'last' ? app.t.read : task(step) ? app.t.openexam : isReview(step) ? app.t.review : running === step ? app.t.cont : app.progress.tries.some(t => t.kind === step) ? app.t.again : app.t.start}</button>
        </div>
      {/each}
    </div>
  {/if}
</section>
