<script lang="ts">
  // Study notes by topic: a short summary, the base concepts and what helps most in the exam.
  // One topic at a time, so the page stays easy to read. A search shows every topic that matches.
  import { tick, untrack } from 'svelte';
  import Banner from '../components/Banner.svelte';
  import Sources from '../components/Sources.svelte';
  import { app } from '../lib/app.svelte';
  import { finder } from '../lib/find';
  import type { Notes } from '../lib/types';
  import { topicName } from '../lib/util';

  let words = $state(''), chosen = $state('');
  const notes = $derived(app.notes as Notes), found = $derived(finder(words)), searching = $derived(!!words.trim());
  const order = $derived(app.current.domains.flatMap(d => d.topics.map(topic => ({ topic, domain: d.id }))));
  const open = $derived(chosen || order[0].topic);

  // A topic stays whole when the words are in its name or summary. Otherwise only the concepts and points with the words are kept.
  const shape = (topic: string, domain: string) => {
    const n = notes[topic], name = topicName(topic), all = !searching || found(name, app.say(n.summary));
    const concepts = n.concepts.map((c, i) => ({ key: `c${i}`, term: app.say(c.term), text: app.say(c.text) })).filter(c => all || found(c.term, c.text));
    const exam = n.exam.map(p => app.say(p)).filter(p => all || found(p));
    return { topic, domain, name, summary: app.say(n.summary), concepts, exam, shown: all || concepts.length + exam.length > 0 };
  };
  const shown = $derived(searching ? order.map(o => shape(o.topic, o.domain)).filter(x => x.shown) : [shape(open, order.find(o => o.topic === open)!.domain)]);
  const next = $derived(order[order.findIndex(o => o.topic === open) + 1]?.topic);

  let top: HTMLElement;
  function choose(topic: string) { chosen = topic; words = ''; show(); }
  // The quick search can ask for a part and an item: show it, scroll to it and make it blink once.
  $effect(() => { const w = app.want; if (w?.page !== 'notes') return; untrack(() => { chosen = w.part ?? chosen; words = ''; app.want = null; }); show(w.item); });
  async function show(item?: string) {
    await tick();
    const el = item ? top.querySelector<HTMLElement>(`[data-key="${item}"]`) : null;
    if (!el) { top.scrollIntoView(); top.focus({ preventScroll: true }); return; }
    el.tabIndex = -1; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
</script>

<div id="notes"><Banner title={app.t.notesh} text={app.t.notesp} />
  <div class="wrap page">
    <section>
      <label id="find">{app.t.reffind}<input type="search" placeholder={app.t.noteshint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words}></label>
      <p id="found" role="status">{searching ? (shown.length ? app.t.notescount(shown.length) : app.t.refnone) : ''}</p>
      <nav id="picker" aria-label={app.t.notespick}>
        {#each app.current.domains as d (d.id)}
          <div style:--c={app.colourOf(d.id)}><h2>{d.name} <small>{d.weight}%</small></h2>
            <div class="row">{#each d.topics as topic (topic)}<button data-go={topic} aria-pressed={!searching && topic === open} onclick={() => choose(topic)}>{topicName(topic)}</button>{/each}</div>
          </div>
        {/each}
      </nav>
    </section>

    <div id="shown" tabindex="-1" bind:this={top}>
      {#each shown as { topic, domain, name, summary, concepts, exam } (topic)}
        <article class="note panel" style:--c={app.colourOf(domain)}>
          <small class="domain">{app.current.domains.find(d => d.id === domain)?.name}</small>
          <h2 id="note-{topic}">{name}</h2>
          <p class="lead">{summary}</p>
          {#if concepts.length}
            <h3>{app.t.noteconcepts}</h3>
            <dl class="tiles">{#each concepts as c (c.key)}<div data-key={c.key}><dt>{c.term}</dt><dd>{c.text}</dd></div>{/each}</dl>
          {/if}
          {#if exam.length}
            <div class="forexam"><h3>{app.t.noteexam}</h3><ul>{#each exam as point}<li>{point}</li>{/each}</ul></div>
          {/if}
          <p class="soft sources-line"><Sources {topic} /></p>
          <div class="row">
            <button class="go" aria-label="{app.t.practice}: {name}" onclick={() => app.begin(topic)}>{app.t.practice}</button>
            {#if !searching && next}<button data-next={next} onclick={() => choose(next)}>{app.t.notesnext(topicName(next))}</button>{/if}
          </div>
        </article>
      {/each}
    </div>
    <p class="soft">{app.t.refbase}</p>
  </div>
</div>
