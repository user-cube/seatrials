<script lang="ts">
  // The parts of a cluster and how they work together: follow a path step by step, and stop a part to see what changes.
  import { tick } from 'svelte';
  import Banner from '../components/Banner.svelte';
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

  function follow(to: string) { id = to; at = 0; if (stopped && own(stopped)) stopped = null; }
  function stop(part: Part | null) { stopped = part; at = 0; }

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
  <button class={['part', { off: isOff(place), busy: busy.includes(place) }]} data-place={place} aria-pressed={chosen === kind} onclick={() => (chosen = chosen === kind ? null : kind)}><span lang="en">{PARTS[kind].name}</span>{#if isOff(place)}<small>{app.t.mapoff}</small>{/if}</button>
{/snippet}
{#snippet pod(name: string, state: Pod, place?: Place)}
  <li class={['pod', state, { busy: place && busy.includes(place) }]} data-place={place}><span lang="en">{name}</span><small>{app.t.mappod[state]}</small></li>
{/snippet}

<div id="cluster"><Banner title={app.t.maph} text={app.t.mapp} />
  <div class="wrap page">
    <div class="seg" role="group" aria-label={app.t.mappaths}>{#each PATHS as p (p.id)}<button data-path={p.id} aria-pressed={p.id === id} onclick={() => follow(p.id)}>{app.say(p.name)}</button>{/each}</div>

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
      </div>
      <div class="node" role="group" aria-label={app.t.mapnode(2)}><h2>{app.t.mapnode(2)}</h2>
        {@render part('proxy2')}{@render part('kubelet2')}{@render part('dns')}{@render part('runtime2')}
        <ul class="pods" aria-label="Pods">{#each scene.web2 ?? [] as state, i (i)}{@render pod('web', state, i ? undefined : 'web2')}{/each}</ul>
      </div>
      <svg class={['arrows', { broken: now.blocked || now.stop }]} aria-hidden="true">
        <defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" /></marker></defs>
        {#key `${id}${at}${stopped}`}{#each arrows as { d } (d)}<path {d} marker-end="url(#tip)" />{#if !now.stop}<circle r="6" style:offset-path="path('{d}')" />{/if}{/each}{/key}
      </svg>
    </div>

    <div class="under">
      <section id="step" class={{ stuck: now.stop }}>
        <div class="row"><button id="back" disabled={!at} onclick={() => at--}>{app.t.mapback}</button>
          {#if ended}<button id="again" class="go" onclick={() => (at = 0)}>{app.t.mapagain}</button>
          {:else}<button id="forward" class="go" disabled={now.blocked} onclick={() => at++}>{at ? app.t.mapnext : app.t.mapgo}</button>{/if}
          <small>{at && !ended ? app.t.mapstep(at, path.steps.length) : ''}</small></div>
        <p id="said" aria-live="polite">{#if now.stop}<b>{app.t.mapwithout(PARTS[stopped!].name)}</b>{' '}{/if}{@render said(text)}{#if ended && stopped && unused(path, stopped)}{' '}<b>{app.t.mapunused(PARTS[stopped].name)}</b>{/if}</p>
        {#if ended}<p class="soft"><a href={path.docs[1]} target="_blank" rel="noopener" lang="en">{path.docs[0]}</a></p>{/if}
      </section>
      <section id="partinfo">
        {#if chosen}
          <h2 lang="en">{PARTS[chosen].name}</h2><p>{app.say(PARTS[chosen].text)}</p>
          {#if own(chosen)}<p class="soft">{app.t.mapown}</p>
          {:else if stopped === chosen}<button id="restart" onclick={() => stop(null)}>{app.t.maprestart}</button>
          {:else}<button id="stop" class="danger" onclick={() => stop(chosen)}>{app.t.mapstop}</button>{/if}
        {:else}<h2>{app.t.maptryh}</h2><p>{app.t.maptry}</p>{/if}
      </section>
    </div>
  </div>
</div>
