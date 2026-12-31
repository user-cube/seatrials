<script lang="ts">
  // Study notes by topic: a short summary, the base concepts and what helps most in the exam.
  // One topic at a time, so the page stays easy to read, each with its own address. A search shows every topic that matches.
  import { tick, untrack } from 'svelte';
  import Banner from '../components/ExamBanner.svelte';
  import IndexToggle from '../components/IndexToggle.svelte';
  import Sources from '../components/Sources.svelte';
  import { app } from '../lib/app.svelte';
  import { finder } from '../lib/find';
  import type { Notes } from '../lib/types';
  import { topicName } from '../lib/util';

  let words = $state('');
  /** On phones the index opens to choose a topic, and closes when there is one. */
  let listOpen = $state(false);
  /** One part of a topic at a time, so a topic never fills the screen: what helps in the exam, or the base concepts. */
  let part = $state<'exam' | 'concepts'>('exam');
  const notes = $derived(app.notes as Notes), found = $derived(finder(words)), searching = $derived(!!words.trim());
  const order = $derived(app.current.domains.flatMap(d => d.topics.map(topic => ({ topic, domain: d.id }))));
  const open = $derived(order.find(o => o.topic === app.topic)?.topic ?? order[0].topic);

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
  // Keep the open topic in view in the index.
  $effect(() => { open; searching; tick().then(() => index?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })); });
  // A new topic in the address starts at its first part. The quick search can also ask for an item: show it, scroll to it and make it blink once.
  let last = app.topic;
  $effect(() => {
    const topic = app.topic, w = app.want?.page === 'notes' ? app.want : null;
    if (w ? w.part !== topic : topic === last) return; // nothing new, or the address has not changed yet
    last = topic;
    untrack(() => { words = ''; listOpen = false; part = w?.item ? 'concepts' : 'exam'; app.want = null; });
    show(w?.item);
  });
  /** The link of the open topic does not change the address, but it still ends a search and closes the index. */
  function choose(e: MouseEvent, topic: string) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    words = ''; listOpen = false;
    if (topic === open) show();
  }
  async function show(item?: string) {
    await tick();
    const el = item ? top.querySelector<HTMLElement>(`[data-key="${item}"]`) : null;
    if (!el) { if (top.getBoundingClientRect().top < 0) top.scrollIntoView(); top.focus({ preventScroll: true }); return; }
    el.tabIndex = -1; el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }
</script>

<div id="notes"><Banner title={app.t.notesh} text={app.t.notesp}>
    {#if app.current.fullNotes}<p class="full-notes"><a class="btn" href={app.current.fullNotes} target="_blank" rel="noopener">{app.t.notesfull(app.current.name)} ↗</a><span>{app.t.notesfullp}</span></p>{/if}
  </Banner>
  <div class="wrap sheet reading-sheet">
    <aside id="index">
      <p class="reading-index-title">{app.t.notespick}</p>
      <label id="find">{app.t.reffind}<input type="search" placeholder={app.t.noteshint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words}></label>
      <p id="found" role="status">{searching ? (shown.length ? app.t.notescount(shown.length) : app.t.refnone) : ''}</p>
      {#if searching}<button class="reading-clear" onclick={() => words = ''}>{app.settings.lang === 'pt' ? 'Limpar pesquisa' : 'Clear search'}</button>{/if}
      {#if !searching}<IndexToggle bind:open={listOpen} controls="picker" label={app.t.notespick} current={topicName(open)} />{/if}
      <nav id="picker" class:searching class:expanded={listOpen} aria-label={app.t.notespick} bind:this={index}>
        {#each app.current.domains as d (d.id)}
          <div style:--c={app.colourOf(d.id)}><h2>{d.name} <small>{d.weight}%</small></h2>
            <ul>{#each d.topics as topic (topic)}<li><a data-go={topic} href={app.address('notes', undefined, topic)} aria-current={!searching && topic === open ? 'page' : undefined} onclick={e => choose(e, topic)}>{topicName(topic)}</a></li>{/each}</ul>
          </div>
        {/each}
      </nav>
    </aside>

    <div id="shown" tabindex="-1" bind:this={top}>
      {#if searching && !shown.length}<div class="reading-empty"><h2>{app.t.refnone}</h2><p>{app.settings.lang === 'pt' ? 'Experimenta outro termo ou limpa a pesquisa para voltar ao tema.' : 'Try another term or clear the search to return to your topic.'}</p><button onclick={() => words = ''}>{app.settings.lang === 'pt' ? 'Limpar pesquisa' : 'Clear search'}</button></div>{/if}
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
              {#if !searching && next}<a class="btn plain" data-next={next} href={app.address('notes', undefined, next)}>{app.t.notesnext(topicName(next))}</a>{/if}
            </div>
          </div>
        </article>
      {/each}
      <p class="soft base">{app.t.refbase}</p>
    </div>
  </div>
</div>
