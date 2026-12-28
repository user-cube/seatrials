<script lang="ts">
  // The parts of a cluster and how they work together: follow a path step by step, and stop a part to see what changes.
  import { tick } from 'svelte';
  import Banner from '../components/SiteBanner.svelte';
  import { app } from '../lib/app.svelte';
  import { look, partOf, PARTS, PATHS, unused, type Part, type Place, type Pod } from '../lib/map';

  let id = $state(PATHS[0].id), at = $state(0), chosen = $state<Part | null>(null), stopped = $state<Part | null>(null);
  const path = $derived(PATHS.find(p => p.id === id)!), now = $derived(look(path, at, stopped)), scene = $derived(now.scene);
  const ended = $derived(at > path.steps.length);
  /** The path itself stops etcd, so there the person can not. */
  const own = (part: Part) => part === 'etcd' && path.id === 'etcd';
  const busy = $derived(now.step ? [...(now.step.from ? [now.step.from] : []), ...now.step.to] : []);
  const isOff = (place: Place) => partOf(place) === stopped || (place.endsWith('1') && !!scene.off?.includes('node1')) || (place === 'etcd' && !!scene.off?.includes('etcd'));
  const text = $derived(ended ? app.say(path.end) : app.say(now.stop?.text ?? now.step?.text ?? { en: app.t.mapstart, pt: app.t.mapstart }));
  const copy = {
    en: {
      choose: '1. Choose a scenario', watch: '2. Follow what happens', explore: '3. Explore a component',
      hint: 'Start the scenario, then move one step at a time. The highlighted components take part in the current step.',
      diagram: 'Inside the cluster', diagramHint: 'Select any component to read about it or simulate a failure.',
      active: 'Active in this step', selected: 'Selected component', off: 'Stopped', ready: 'Ready to start', done: 'Scenario complete',
      failure: 'Failure simulation', reset: 'Restore component', empty: 'No Pods on this node yet',
      parts: 'Cluster components', step: 'Current step',
    },
    pt: {
      choose: '1. Escolhe um cenário', watch: '2. Segue o que acontece', explore: '3. Explora um componente',
      hint: 'Começa o cenário e avança um passo de cada vez. Os componentes destacados participam no passo atual.',
      diagram: 'Dentro do cluster', diagramHint: 'Seleciona um componente para saberes o que faz ou simulares uma falha.',
      active: 'Ativo neste passo', selected: 'Componente selecionado', off: 'Desligado', ready: 'Pronto para começar', done: 'Cenário concluído',
      failure: 'Simulação de falha', reset: 'Repor componente', empty: 'Ainda não há Pods neste nó',
      parts: 'Componentes do cluster', step: 'Passo atual',
    },
  };
  const ui = $derived(copy[app.settings.lang]);

  function follow(to: string) { id = to; at = 0; if (stopped && own(stopped)) stopped = null; }
  function stop(part: Part | null) { stopped = part; at = 0; }
  /** Goes to a step. On small screens the panel stays on top, and the page moves until the parts of the step are under it. */
  async function step(to: number) {
    at = to;
    if (!to || !matchMedia('(max-width: 959px)').matches) return;
    await tick();
    const panel = document.getElementById('step')!, sticky = getComputedStyle(panel).position === 'sticky';
    const boxes = [...map.querySelectorAll('.busy')].map(el => el.getBoundingClientRect());
    if (!boxes.length) return;
    const top = Math.min(...boxes.map(b => b.top)), bottom = Math.max(...boxes.map(b => b.bottom)), over = (sticky ? panel.offsetHeight : 0) + 24;
    if (top >= over && bottom <= innerHeight - 12) return;
    // In the middle of the free space, or from the first part when they do not all fit.
    const free = innerHeight - over, away = Math.max(12, (free - (bottom - top)) / 2);
    scrollBy({ top: top - over - away, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  async function select(kind: Part) {
    chosen = chosen === kind ? null : kind;
    if (chosen && matchMedia('(max-width: 959px)').matches) {
      await tick();
      document.getElementById('partinfo')?.scrollIntoView({ block: 'nearest' });
    }
  }

  // The arrows go between the real boxes, so they are right on any screen.
  let map: HTMLElement, arrows = $state<{ d: string }[]>([]);
  function box(place: Place) {
    const el = map.querySelector(`[data-place=${place}]`); if (!el) return null;
    const a = el.getBoundingClientRect(), b = map.getBoundingClientRect();
    return { l: a.left - b.left, r: a.right - b.left, t: a.top - b.top, b: a.bottom - b.top };
  }
  type Box = NonNullable<ReturnType<typeof box>>;
  /** From one box to the other: up or down when there is space between them, or across when they are side by side. */
  function line(a: Box, b: Box): string {
    const middle = (a1: number, a2: number, b1: number, b2: number) => { const lo = Math.max(a1, b1), hi = Math.min(a2, b2); return hi - lo > 16 ? [(lo + hi) / 2, (lo + hi) / 2] : [(a1 + a2) / 2, (b1 + b2) / 2]; };
    const [x1, x2] = middle(a.l, a.r, b.l, b.r), [y1, y2] = middle(a.t, a.b, b.t, b.b);
    const space = 20;
    if (b.t - a.b > space) return `M${x1} ${a.b}L${x2} ${b.t}`;
    if (a.t - b.b > space) return `M${x1} ${a.t}L${x2} ${b.b}`;
    return b.l >= a.r ? `M${a.r} ${y1}L${b.l} ${y2}` : `M${a.l} ${y1}L${b.r} ${y2}`;
  }
  function draw() {
    const from = now.step?.from && box(now.step.from);
    arrows = from ? now.step!.to.flatMap(to => { const b = box(to); return b ? [{ d: line(from, b) }] : []; }) : [];
  }
  $effect(() => { now; app.settings.lang; tick().then(() => map && draw()); });
  $effect(() => { const seen = new ResizeObserver(draw); seen.observe(map); return () => seen.disconnect(); });
</script>

{#snippet said(what: string)}{#each what.split('`') as bit, i (i)}{#if i % 2}<code>{bit}</code>{:else}{bit}{/if}{/each}{/snippet}
{#snippet part(place: Place)}
  {@const kind = partOf(place) as Part}
  <button class={['part', { off: isOff(place), busy: busy.includes(place) }]} data-place={place} aria-pressed={chosen === kind} aria-controls="partinfo" onclick={() => select(kind)}><span lang="en">{PARTS[kind].name}</span>{#if isOff(place)}<small>{app.t.mapoff}</small>{/if}</button>
{/snippet}
{#snippet pod(name: string, state: Pod, place?: Place)}
  <li class={['pod', state, { busy: place && busy.includes(place) }]} data-place={place}><span lang="en">{name}</span><small>{app.t.mappod[state]}</small></li>
{/snippet}

<div id="cluster"><Banner title={app.t.maph} text={app.t.mapp} scene="map" />
  <div class="wrap page">
    <section class="map-scenarios" aria-labelledby="scenario-title">
      <h2 id="scenario-title">{ui.choose}</h2><p>{ui.hint}</p>
      <div class="seg" role="group" aria-label={app.t.mappaths}>{#each PATHS as p (p.id)}<button data-path={p.id} aria-pressed={p.id === id} onclick={() => follow(p.id)}>{app.say(p.name)}</button>{/each}</div>
    </section>

    <div class="map-workspace">
    <div class="map-diagram">
    <div class="map-diagram-heading"><h2>{ui.diagram}</h2><p>{ui.diagramHint}</p></div>
    <div class="cluster" bind:this={map}>
      <div class={['you', { busy: busy.includes('you') }]} data-place="you"><b lang="en">kubectl</b><small>{app.t.mapyou}</small></div>
      <div class="plane" role="group" aria-label="control plane"><h2 lang="en">control plane</h2>
        {@render part('etcd')}{@render part('sched')}{@render part('ctrl')}
        <div class="api">{@render part('api')}
          {#if scene.waiting}<ul class="pods" aria-label={app.t.mapwaiting}>{#each { length: scene.waiting } as _, i (i)}{@render pod('web', 'new')}{/each}</ul>{/if}
        </div>
      </div>
      <div class={['node', { dead: scene.off?.includes('node1'), busy: busy.includes('node1') }]} data-place="node1" role="group" aria-label={app.t.mapnode(1)}><h2>{app.t.mapnode(1)}{#if scene.off?.includes('node1')}{' '}<small>{app.t.mapoff}</small>{/if}</h2>
        {@render part('kubelet1')}{@render part('proxy1')}{@render part('runtime1')}
        <ul class="pods" aria-label="Pods">{#if scene.web1}{@render pod('web', scene.web1, 'web1')}{/if}{#if scene.client}{@render pod('client', 'run', 'client')}{/if}</ul>
        {#if !scene.web1 && !scene.client}<p class="map-no-pods">{ui.empty}</p>{/if}
      </div>
      <div class="node" role="group" aria-label={app.t.mapnode(2)}><h2>{app.t.mapnode(2)}</h2>
        {@render part('kubelet2')}{@render part('proxy2')}{@render part('runtime2')}{@render part('dns')}
        <ul class="pods" aria-label="Pods">{#each scene.web2 ?? [] as state, i (i)}{@render pod('web', state, i ? undefined : 'web2')}{/each}</ul>
        {#if !scene.web2?.length}<p class="map-no-pods">{ui.empty}</p>{/if}
      </div>
      <svg class={['arrows', { broken: now.blocked || now.stop }]} aria-hidden="true">
        <defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" /></marker></defs>
        {#key `${id}${at}${stopped}`}{#each arrows as { d } (d)}<path {d} marker-end="url(#tip)" />{#if !now.stop}<circle r="6" style:offset-path="path('{d}')" />{/if}{/each}{/key}
      </svg>
    </div>
    <ul class="map-legend" aria-label={ui.parts}><li><i class="legend-active"></i>{ui.active}</li><li><i class="legend-selected"></i>{ui.selected}</li><li><i class="legend-off"></i>{ui.off}</li></ul>
    </div>

    <div class="under">
      <section id="step" class={{ stuck: now.stop }} aria-labelledby="map-follow-title">
        <h2 id="map-follow-title">{ui.watch}</h2>
        <p class="map-scenario-name">{app.say(path.name)}</p>
        <p class="map-step-status">{at && !ended ? app.t.mapstep(at, path.steps.length) : ended ? ui.done : ui.ready}</p>
        <div class="map-step-track" aria-hidden="true">{#each path.steps as _, i}<span class:complete={at > i} class:current={at === i + 1}></span>{/each}</div>
        <p id="said" aria-live="polite">{#if now.stop}<b>{app.t.mapwithout(PARTS[stopped!].name)}</b>{' '}{/if}{@render said(text)}{#if ended && stopped && unused(path, stopped)}{' '}<b>{app.t.mapunused(PARTS[stopped].name)}</b>{/if}</p>
        <div class="row map-step-actions"><button id="back" disabled={!at} onclick={() => step(at - 1)}>{app.t.mapback}</button>
          {#if ended}<button id="again" class="go" onclick={() => (at = 0)}>{app.t.mapagain}</button>
          {:else}<button id="forward" class="go" disabled={now.blocked} onclick={() => step(at + 1)}>{at ? app.t.mapnext : app.t.mapgo}</button>{/if}
        </div>
        {#if stopped}<div class="map-failure"><span>{ui.failure}: <b lang="en">{PARTS[stopped].name}</b></span><button onclick={() => stop(null)}>{ui.reset}</button></div>{/if}
        {#if ended}<p class="soft"><a href={path.docs[1]} target="_blank" rel="noopener" lang="en">{path.docs[0]}</a></p>{/if}
      </section>
      <section id="partinfo" aria-labelledby="map-explore-title">
        <h2 id="map-explore-title">{ui.explore}</h2>
        {#if chosen}
          <h3 lang="en">{PARTS[chosen].name}</h3><p>{app.say(PARTS[chosen].text)}</p>
          {#if own(chosen)}<p class="soft">{app.t.mapown}</p>
          {:else if stopped === chosen}<button id="restart" onclick={() => stop(null)}>{app.t.maprestart}</button>
          {:else}<button id="stop" class="danger" onclick={() => stop(chosen)}>{app.t.mapstop}</button>{/if}
        {:else}<p class="map-inspector-empty">{app.t.maptry}</p>{/if}
      </section>
    </div>
    </div>
  </div>
</div>
