<script lang="ts">
  // The quick reference: one part at a time, so the page stays easy to read. A search shows every part with a match.
  import { tick, untrack } from 'svelte';
  import Banner from '../components/Banner.svelte';
  import { app } from '../lib/app.svelte';
  import { finder } from '../lib/find';
  import type { Reference } from '../lib/types';

  let words = $state(''), chosen = $state('');
  const data = $derived(app.reference as Reference), found = $derived(finder(words)), searching = $derived(!!words.trim());

  // Everything on the page goes through the search. A word in a title keeps all that is under it.
  // Each item keeps a key from its place in the file, so the quick search can point at it.
  const conf = $derived(app.t.conf.map(([terms, text], i) => ({ key: `${i}`, terms, text })).filter(c => found(c.terms, c.text)));
  const failures = $derived(data.failures.map((f, i) => ({ ...f, key: `${i}` })).filter(f => found(f.sign, app.say(f.text), f.run)));
  const commands = $derived(data.commands.map((g, gi) => ({ title: app.say(g.title), items: g.items.map((c, i) => ({ ...c, key: `${gi}-${i}` })).filter(c => found(app.say(g.title), c.run, app.say(c.text))) })).filter(g => g.items.length));
  const numbers = $derived(data.numbers.map((n, i) => ({ ...n, key: `${i}` })).filter(n => found(n.value, app.say(n.text))));
  const labs = $derived(app.t.labs.map((text, i) => ({ text, run: app.current.labs[i], n: i + 1, key: `${i}` })).filter(l => found(l.text, l.run)));

  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const all = $derived(([
    ['mixed', app.t.confh, conf.length], ['failures', app.t.failh, failures.length],
    ['commands', app.t.cmdh, sum(commands.map(g => g.items.length))], ['numbers', app.t.numh, numbers.length], ['labs', app.t.labh, labs.length],
  ] as [id: string, title: string, count: number][]));
  const parts = $derived(all.filter(([, , count]) => count));
  const open = $derived(chosen || 'mixed');
  const shown = $derived(searching ? parts.map(([id]) => id) : [open]);
  const nextOf = (id: string) => all[all.findIndex(p => p[0] === id) + 1];

  let top: HTMLElement;
  function choose(id: string) { chosen = id; words = ''; show(); }
  // The quick search can ask for a part and an item: show it, scroll to it and make it blink once.
  $effect(() => { const w = app.want; if (w?.page !== 'reference') return; untrack(() => { chosen = w.part ?? chosen; words = ''; app.want = null; }); show(w.item); });
  async function show(item?: string) {
    await tick();
    const el = item ? top.querySelector<HTMLElement>(`[data-key="${item}"]`) : null;
    if (!el) { top.scrollIntoView(); top.focus({ preventScroll: true }); return; }
    el.tabIndex = -1; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
</script>

{#snippet links(list: [string, string][])}<p class="sources soft">{app.t.read}: {#each list as [title, url], i}{i ? ', ' : ''}<a href={url} target="_blank" rel="noopener">{title}</a>{/each}</p>{/snippet}
{#snippet next(id: string)}{@const n = nextOf(id)}{#if !searching && n}<button data-next={n[0]} onclick={() => choose(n[0])}>{app.t.notesnext(n[1])}</button>{/if}{/snippet}

<div id="reference"><Banner title={app.t.refh} text={app.t.refp} />
  <div class="wrap page">
    <section>
      <label id="find">{app.t.reffind}<input type="search" placeholder={app.t.refhint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words}></label>
      <p id="found" role="status">{searching ? (parts.length ? app.t.refcount(sum(parts.map(p => p[2]))) : app.t.refnone) : ''}</p>
      <nav class="picker row" aria-label={app.t.refgo}>{#each (searching ? parts : all) as [id, title, count] (id)}<button data-go={id} aria-pressed={!searching && id === open} onclick={() => choose(id)}>{title}{searching ? ` (${count})` : ''}</button>{/each}</nav>
    </section>

    <div id="shown" tabindex="-1" bind:this={top}>
      {#if shown.includes('mixed') && conf.length}
        <section id="mixed" class="panel"><h2>{app.t.confh}</h2>
          <div class="tiles">{#each conf as { key, terms, text } (key)}<div data-key={key}><b>{terms}</b><p>{text}</p></div>{/each}</div>
          <div class="row">{@render next('mixed')}</div></section>
      {/if}
      {#if shown.includes('failures') && failures.length}
        <section id="failures" class="panel"><h2>{app.t.failh}</h2><p class="lead">{app.t.failp}</p>
          <div class="tiles wide">{#each failures as f (f.key)}<div data-key={f.key}><b lang="en">{f.sign}</b><p>{app.say(f.text)}</p><code lang="en">{f.run}</code></div>{/each}</div>
          {@render links(data.sources.failures)}<div class="row">{@render next('failures')}</div></section>
      {/if}
      {#if shown.includes('commands') && commands.length}
        <section id="commands" class="panel"><h2>{app.t.cmdh}</h2>
          {#each commands as g (g.title)}<h3>{g.title}</h3><div class="tiles wide">{#each g.items as c (c.key)}<div data-key={c.key}><code lang="en">{c.run}</code><p>{app.say(c.text)}</p></div>{/each}</div>{/each}
          {@render links(data.sources.commands)}<div class="row">{@render next('commands')}</div></section>
      {/if}
      {#if shown.includes('numbers') && numbers.length}
        <section id="numbers" class="panel"><h2>{app.t.numh}</h2>
          <div class="tiles">{#each numbers as n (n.key)}<div data-key={n.key}><b class="big">{n.value}</b><p>{app.say(n.text)}</p></div>{/each}</div>
          {@render links(data.sources.numbers)}<div class="row">{@render next('numbers')}</div></section>
      {/if}
      {#if shown.includes('labs') && labs.length}
        <section id="labs" class="panel"><h2>{app.t.labh}</h2><p class="lead">{app.t.labp}</p>
          <ol class="tiles wide">{#each labs as l (l.n)}<li value={l.n} data-key={l.key}><p>{l.text}</p><code lang="en">{l.run}</code></li>{/each}</ol></section>
      {/if}
    </div>
  </div>
</div>
