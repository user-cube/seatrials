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
  /** One part of a topic at a time, so a topic never fills the screen: what helps in the exam, or the base concepts. */
  let part = $state<'exam' | 'concepts'>('exam');
  const notes = $derived(app.notes as Notes), found = $derived(finder(words)), searching = $derived(!!words.trim());
  const order = $derived(app.current.domains.flatMap(d => d.topics.map(topic => ({ topic, domain: d.id }))));
  const open = $derived(chosen || order[0].topic);

  // A topic stays whole when the words are in its name or summary. Otherwise only the concepts and points with the words are kept.
  const shape = (topic: string, domain: string) => {
    const n = notes[topic], name = topicName(topic);
    // An exam at an early stage has topics without notes. They show only their official pages.
    if (!n) return { topic, domain, name, summary: app.t.nonotes, concepts: [], exam: [], shown: !searching || found(name) };
    const all = !searching || found(name, app.say(n.summary));
    const concepts = n.concepts.map((c, i) => ({ key: `c${i}`, term: app.say(c.term), text: app.say(c.text) })).filter(c => all || found(c.term, c.text));
    const exam = n.exam.map(p => app.say(p)).filter(p => all || found(p));
    return { topic, domain, name, summary: app.say(n.summary), concepts, exam, shown: all || concepts.length + exam.length > 0 };
  };
  const shown = $derived(searching ? order.map(o => shape(o.topic, o.domain)).filter(x => x.shown) : [shape(open, order.find(o => o.topic === open)!.domain)]);
  const next = $derived(order[order.findIndex(o => o.topic === open) + 1]?.topic);

  let top: HTMLElement, index: HTMLElement;
  function choose(topic: string) { chosen = topic; words = ''; part = 'exam'; show(); }
  // On phones the index is one row that scrolls sideways: keep the open topic in view.
  $effect(() => { open; searching; tick().then(() => index?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' })); });
  // The quick search can ask for a part and an item: show it, scroll to it and make it blink once.
  $effect(() => { const w = app.want; if (w?.page !== 'notes') return; untrack(() => { chosen = w.part ?? chosen; words = ''; part = w.item ? 'concepts' : 'exam'; app.want = null; }); show(w.item); });
  async function show(item?: string) {
    await tick();
    const el = item ? top.querySelector<HTMLElement>(`[data-key="${item}"]`) : null;
    if (!el) { if (top.getBoundingClientRect().top < 0) top.scrollIntoView(); top.focus({ preventScroll: true }); return; }
    el.tabIndex = -1; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
</script>

<div id="notes"><Banner title={app.t.notesh} text={app.t.notesp} />
  <div class="wrap sheet">
    <aside id="index">
      <label id="find">{app.t.reffind}<input type="search" placeholder={app.t.noteshint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words}></label>
      <p id="found" role="status">{searching ? (shown.length ? app.t.notescount(shown.length) : app.t.refnone) : ''}</p>
      <nav id="picker" aria-label={app.t.notespick} bind:this={index}>
        {#each app.current.domains as d (d.id)}
          <div style:--c={app.colourOf(d.id)}><h2>{d.name} <small>{d.weight}%</small></h2>
            <ul>{#each d.topics as topic (topic)}<li><button data-go={topic} aria-pressed={!searching && topic === open} onclick={() => choose(topic)}>{topicName(topic)}</button></li>{/each}</ul>
          </div>
        {/each}
      </nav>
    </aside>

    <div id="shown" tabindex="-1" bind:this={top}>
      {#each shown as { topic, domain, name, summary, concepts, exam } (topic)}
        <article class="note" style:--c={app.colourOf(domain)}>
          <header><small class="domain">{app.current.domains.find(d => d.id === domain)?.name}</small><h2 id="note-{topic}">{name}</h2></header>
          <p class="lead">{summary}</p>
          {#if !searching && notes[topic]}
            <div class="seg" role="group" aria-label={name}>
              <button data-part="exam" aria-pressed={part === 'exam'} onclick={() => (part = 'exam')}>{app.t.noteexam} <small>{exam.length}</small></button>
              <button data-part="concepts" aria-pressed={part === 'concepts'} onclick={() => (part = 'concepts')}>{app.t.noteconcepts} <small>{concepts.length}</small></button>
            </div>
          {/if}
          {#if exam.length && (searching || part === 'exam')}
            <div class="forexam">{#if searching}<h3>{app.t.noteexam}</h3>{/if}<ul>{#each exam as point}<li>{point}</li>{/each}</ul></div>
          {/if}
          {#if concepts.length && (searching || part === 'concepts')}
            {#if searching}<h3>{app.t.noteconcepts}</h3>{/if}
            <div class="points">{#each concepts as c (c.key)}<div class="point" data-key={c.key}><h3>{c.term}</h3><p>{c.text}</p></div>{/each}</div>
          {/if}
          <div class="foot">
            <p class="soft sources-line"><Sources {topic} /></p>
            <div class="row">
              {#if app.current.tasks}
                {#each app.tasksOf(topic) as t (t.id)}<button class="go" data-go={t.id} onclick={() => app.open({ page: 'tasks', part: t.id })}>{app.t.taskfor(t.title)}</button>{/each}
              {:else}<button class="go" aria-label="{app.t.practice}: {name}" onclick={() => app.begin(topic)}>{app.t.practice}</button>{/if}
              {#if !searching && next}<button data-next={next} onclick={() => choose(next)}>{app.t.notesnext(topicName(next))}</button>{/if}
            </div>
          </div>
        </article>
      {/each}
      <p class="soft base">{app.t.refbase}</p>
    </div>
  </div>
</div>
