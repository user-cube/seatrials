<script lang="ts">
  // The quick reference, in the same shape as the notes: an index of the parts, then one part at a time.
  // Each point has its own subheading and the information under it. A search shows every point that matches.
  import { tick, untrack } from 'svelte';
  import Banner from '../components/ExamBanner.svelte';
  import CodeBlock from '../components/CodeBlock.svelte';
  import IndexToggle from '../components/IndexToggle.svelte';
  import { app } from '../lib/app.svelte';
  import { finder } from '../lib/find';
  import type { Reference } from '../lib/types';

  /** One thing to look up. The chip is the number of a step; the group splits the commands. */
  type Item = { key: string; title: string; text: string; run?: string; group?: string; chip?: string; code?: boolean };

  let words = $state(''), chosen = $state('');
  /** On phones the index opens to choose a part, and closes when there is one. */
  let listOpen = $state(false);
  const data = $derived(app.reference as Reference), found = $derived(finder(words)), searching = $derived(!!words.trim());

  // Each item keeps a key from its place in the file, so the quick search can point at it.
  const lists = $derived<Record<string, Item[]>>({
    mixed: app.t.conf.map(([terms, text], i) => ({ key: `${i}`, title: terms, text })),
    failures: data.failures.map((f, i) => ({ key: `${i}`, title: f.sign, text: app.say(f.text), run: f.run, code: true })),
    commands: data.commands.flatMap((g, gi) => g.items.map((c, i) => ({ key: `${gi}-${i}`, title: '', text: app.say(c.text), run: c.run, group: app.say(g.title) }))),
    numbers: data.numbers.map((n, i) => ({ key: `${i}`, title: n.value, text: app.say(n.text) })),
    labs: app.t.labs.map((text, i) => ({ key: `${i}`, title: text, text: '', run: app.current.labs[i], chip: `${i + 1}` })),
  });
  const all = $derived(([['mixed', app.t.confh, ''], ['failures', app.t.failh, app.t.failp], ['commands', app.t.cmdh, ''], ['numbers', app.t.numh, ''], ['labs', app.t.labh, app.t.labp]] as [string, string, string][])
    .map(([id, title, lead]) => ({ id, title, lead, items: lists[id].filter(x => found(x.group ?? '', x.title, x.text, x.run ?? '')) })));
  const parts = $derived(all.filter(p => p.items.length));
  const open = $derived(chosen || 'mixed');
  const shown = $derived(searching ? parts : all.filter(p => p.id === open));
  const next = $derived(all.slice(all.findIndex(p => p.id === open) + 1).find(p => p.items.length));
  const sources: Record<string, [string, string][] | undefined> = $derived({ failures: data.sources.failures, commands: data.sources.commands, numbers: data.sources.numbers });

  /** An exam at an early stage has no quick reference yet. */
  const nothing = $derived(all.length > 0 && !Object.values(lists).some(l => l.length));

  let top = $state<HTMLElement>();
  function choose(id: string) { chosen = id; words = ''; listOpen = false; show(); }
  // The quick search can ask for a part and an item: show it and make it blink once.
  $effect(() => { const w = app.want; if (w?.page !== 'reference') return; untrack(() => { chosen = w.part ?? chosen; words = ''; listOpen = false; app.want = null; }); show(w.item); });
  async function show(key?: string) {
    await tick();
    if (!top) return;
    const el = key ? top.querySelector<HTMLElement>(`[data-key="${key}"]`) : null;
    if (!el) { if (top.getBoundingClientRect().top < 0) top.scrollIntoView(); top.focus({ preventScroll: true }); return; }
    el.tabIndex = -1; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
</script>

{#snippet title(x: Item)}{#if x.code}<code lang="en">{x.title}</code>{:else}{x.title}{/if}{/snippet}

<div id="reference"><Banner title={app.t.refh} text={app.t.refp} />
  {#if nothing}
  <div class="wrap page"><section id="noreference"><h2>{app.t.norefh}</h2><p>{app.t.norefp}</p><button class="go" onclick={() => app.go('notes')}>{app.t.seetopics}</button></section></div>
  {:else}
  <div class="wrap sheet reading-sheet">
    <aside id="index">
      <p class="reading-index-title">{app.t.refgo}</p>
      <label id="find">{app.t.reffind}<input type="search" placeholder={app.t.refhint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words}></label>
      <p id="found" role="status">{searching ? (parts.length ? app.t.refcount(parts.reduce((n, p) => n + p.items.length, 0)) : app.t.refnone) : ''}</p>
      {#if searching}<button class="reading-clear" onclick={() => words = ''}>{app.settings.lang === 'pt' ? 'Limpar pesquisa' : 'Clear search'}</button>{/if}
      {#if !searching}<IndexToggle bind:open={listOpen} controls="picker" label={app.t.refgo} current={all.find(p => p.id === open)?.title ?? ''} />{/if}
      <nav id="picker" class="picker" class:searching class:expanded={listOpen} aria-label={app.t.refgo}>
        <div style:--c="var(--act)"><ul>
          {#each (searching ? parts : all.filter(p => lists[p.id].length)) as p (p.id)}<li><button data-go={p.id} aria-pressed={!searching && p.id === open} onclick={() => choose(p.id)}><span>{p.title}{searching ? ` (${p.items.length})` : ''}</span><small class="reading-count" aria-hidden="true">{p.items.length}</small></button></li>{/each}
        </ul></div>
      </nav>
    </aside>

    <div id="shown" tabindex="-1" bind:this={top}>
      {#if searching && !parts.length}<div class="reading-empty"><h2>{app.t.refnone}</h2><p>{app.settings.lang === 'pt' ? 'Experimenta outro termo ou limpa a pesquisa para voltar à secção.' : 'Try another term or clear the search to return to your section.'}</p><button onclick={() => words = ''}>{app.settings.lang === 'pt' ? 'Limpar pesquisa' : 'Clear search'}</button></div>{/if}
      {#each shown as p (p.id)}
        <section id={p.id} class="note refpart" style:--c="var(--act)">
          <header><h2>{p.title}</h2></header>
          {#if p.lead}<p class="lead">{p.lead}</p>{/if}
          <div class="points">
            {#each p.items as x, i (x.key)}
              {#if x.group && x.group !== p.items[i - 1]?.group}<h3 class="group">{x.group}</h3>{/if}
              <div class="point" data-key={x.key}>
                {#if x.title}<h3>{#if x.chip}<span class="n">{x.chip}</span>{/if}{@render title(x)}</h3>{/if}
                {#if x.text}<p>{x.text}</p>{/if}
                {#if x.run}<CodeBlock text={x.run} />{/if}
              </div>
            {/each}
          </div>
          {#if !searching}
            <div class="foot">
              {#if sources[p.id]}<p class="sources soft sources-line">{app.t.read}: {#each sources[p.id] ?? [] as [name, url], i}{i ? ', ' : ''}<a href={url} target="_blank" rel="noopener">{name}</a>{/each}</p>{:else}<span></span>{/if}
              {#if next}<div class="row"><button data-next={next.id} onclick={() => choose(next.id)}>{app.t.notesnext(next.title)}</button></div>{/if}
            </div>
          {/if}
        </section>
      {/each}
    </div>
  </div>
  {/if}
</div>
