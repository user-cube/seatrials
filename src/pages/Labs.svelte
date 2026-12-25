<script lang="ts">
  // The open labs of the seatrials tool: choose the machines, see them, and copy the command that makes them.
  import Banner from '../components/Banner.svelte';
  import CodeBlock from '../components/CodeBlock.svelte';
  import { LAB } from '../config';
  import { app } from '../lib/app.svelte';
  import { openLab, SETS, TOOLS, VERSIONS, WORKERS, type Tool } from '../lib/openlab';

  let masters = $state(1), workers = $state(1), empty = $state(false), version = $state(VERSIONS[0]), set = $state(''), own = $state<Tool[]>([]);
  const OWN = 'own', all = Object.keys(TOOLS) as Tool[], choices = ['', ...Object.keys(SETS), OWN];
  const tools = $derived(set === OWN ? all.filter(id => own.includes(id)) : (SETS[set] ?? []));
  const lab = $derived(openLab(masters, workers, empty, set === OWN ? tools.join() : set, version));
  /** The own choice starts with the tools that were on screen. */
  function choose(id: string) { if (id === OWN && set !== OWN) own = [...tools]; set = id; }
  const toggle = (id: Tool) => { own = own.includes(id) ? own.filter(x => x !== id) : [...own, id]; };
</script>

{#snippet box(name: string, kind: string)}
  <li class={['vm', kind, { bare: empty }]}><b>{name}</b><small>{app.t.olkind[kind as 'lb' | 'cp' | 'w']}</small></li>
{/snippet}

<div id="labs"><Banner title={app.t.olh} text={app.t.olp} />
  <div class="wrap page">
    <section id="shape">
      <div class="pick">
        <div><h2 id="l-m">{app.t.olmasters}</h2><div class="seg" role="group" aria-labelledby="l-m">{#each [1, 3, 5] as n (n)}<button aria-pressed={masters === n} onclick={() => (masters = n)}>{n}</button>{/each}</div></div>
        <div><h2 id="l-w">{app.t.olworkers}</h2><div class="seg count" role="group" aria-labelledby="l-w">
          <button aria-label={app.t.olless} disabled={!workers} onclick={() => workers--}>−</button><output>{workers}</output><button aria-label={app.t.olmore} disabled={workers === WORKERS} onclick={() => workers++}>+</button>
        </div></div>
        <div><h2 id="l-c">{app.t.olcluster}</h2><div class="seg" role="group" aria-labelledby="l-c"><button aria-pressed={!empty} onclick={() => (empty = false)}>{app.t.olready}</button><button aria-pressed={empty} onclick={() => (empty = true)}>{app.t.olempty}</button></div></div>
        <div><h2 id="l-v">{app.t.olversion}</h2><div class="seg" role="group" aria-labelledby="l-v">{#each VERSIONS as v (v)}<button aria-pressed={!empty && version === v} disabled={empty} onclick={() => (version = v)}>{v}</button>{/each}</div></div>
        <div><h2 id="l-t">{app.t.oltools}</h2><div class="seg" role="group" aria-labelledby="l-t">{#each choices as id (id)}<button aria-pressed={!empty && set === id} disabled={empty} onclick={() => choose(id)}>{id === OWN ? app.t.olown : id ? id.toUpperCase() : app.t.olnone}</button>{/each}</div></div>
      </div>
      <div class="dock" lang="en">
        {#if lab.balancer}<ul>{@render box('open-lb', 'lb')}</ul>{/if}
        <ul>{#each { length: masters } as _, i (i)}{@render box(`open-cp${i + 1}`, 'cp')}{/each}</ul>
        {#if workers}<ul>{#each { length: workers } as _, i (i)}{@render box(`open-w${i + 1}`, 'w')}{/each}</ul>{/if}
        {#if empty}<!-- The tools need a cluster -->
        {:else if set === OWN}<div class="has" role="group" aria-label={app.t.olown}>{#each all as id (id)}<button aria-pressed={own.includes(id)} onclick={() => toggle(id)}>{TOOLS[id]}</button>{/each}</div>
        {:else if set}<ul class="has" aria-label={app.t.oltools}>{#each tools as id (id)}<li>{TOOLS[id]}</li>{/each}</ul>{/if}
      </div>
      <p class="cost" aria-live="polite">{app.t.olcost(lab.machines, lab.memory)} {empty ? app.t.olnoteempty : workers ? '' : app.t.olnoteone}</p>
      <CodeBlock text={lab.command} />
    </section>

    <section><h2>{app.t.olthen}</h2>
      <div class="lasts">{#each app.t.oldo as [name, command] (command)}<div><h3>{name}</h3><CodeBlock text={command} /></div>{/each}</div>
      <p class="soft">{app.t.olsafe}</p>
    </section>

    <section id="saves"><h2>{app.t.olsaves}</h2>
      <p>{app.t.olsavesp}</p>
      <div class="lasts two">{#each app.t.olsavedo as [name, command] (command)}<div><h3>{name}</h3><CodeBlock text={command} /></div>{/each}</div>
    </section>

    <section id="break"><h2>{app.t.olbreak}</h2>
      <p>{app.t.olbreakp}</p>
      <div class="lasts">{#each app.t.olbreakdo as [name, command] (command)}<div><h3>{name}</h3><CodeBlock text={command} /></div>{/each}</div>
    </section>

    <section><h2>{app.t.labinstall}</h2>
      <p>{app.t.olneed}</p>
      <CodeBlock text="brew install user-cube/tap/seatrials" />
      <p><a href={LAB}>{app.t.labrepo}</a></p>
    </section>
  </div>
</div>
