<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import Sources from '../components/Sources.svelte';
  import { app } from '../lib/app.svelte';
  import { finder } from '../lib/find';
  import type { Reference } from '../lib/types';
  import { topicName } from '../lib/util';

  let words = $state('');
  const data = $derived(app.reference as Reference), found = $derived(finder(words));

  // Everything on the page goes through the search. A word in a title keeps all that is under it.
  const domains = $derived(app.current.domains.map(d => ({ ...d, topics: d.topics.map(topic => ({ topic, points: data.points[topic].map(p => app.say(p)).filter(p => found(topicName(topic), p)) })).filter(x => x.points.length) })).filter(d => d.topics.length));
  const conf = $derived(app.t.conf.filter(([terms, text]) => found(terms, text)));
  const failures = $derived(data.failures.filter(f => found(f.sign, app.say(f.text), f.run)));
  const commands = $derived(data.commands.map(g => ({ title: app.say(g.title), items: g.items.filter(c => found(app.say(g.title), c.run, app.say(c.text))) })).filter(g => g.items.length));
  const numbers = $derived(data.numbers.filter(n => found(n.value, app.say(n.text))));
  const labs = $derived(app.t.labs.map((text, i) => ({ text, run: app.current.labs[i], n: i + 1 })).filter(l => found(l.text, l.run)));

  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const parts = $derived(([
    ['points', app.t.pointsh, sum(domains.flatMap(d => d.topics.map(x => x.points.length)))], ['mixed', app.t.confh, conf.length], ['failures', app.t.failh, failures.length],
    ['commands', app.t.cmdh, sum(commands.map(g => g.items.length))], ['numbers', app.t.numh, numbers.length], ['labs', app.t.labh, labs.length],
  ] as [id: string, title: string, count: number][]).filter(([, , count]) => count));
  const jump = (id: string) => { const heading = document.querySelector<HTMLElement>(`#${id} h2`); heading?.scrollIntoView(); heading?.focus({ preventScroll: true }); };
</script>

{#snippet links(list: [string, string][])}<p class="sources">{app.t.read}: {#each list as [title, url], i}{i ? ', ' : ''}<a href={url} target="_blank" rel="noopener">{title}</a>{/each}</p>{/snippet}

<div id="reference"><Banner title={app.t.refh} text={app.t.refp} />
  <div class="wrap page">
    <section>
      <label id="find">{app.t.reffind}<input type="search" placeholder={app.t.refhint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words}></label>
      <p id="found" role="status">{words.trim() ? (parts.length ? app.t.refcount(sum(parts.map(p => p[2]))) : app.t.refnone) : ''}</p>
      <nav class="row" aria-label={app.t.refgo}>{#each parts as [id, title, count] (id)}<button data-go={id} onclick={() => jump(id)}>{title}{words.trim() ? ` (${count})` : ''}</button>{/each}</nav>
    </section>

    {#if domains.length}
      <section id="points"><h2 tabindex="-1">{app.t.pointsh}</h2><p class="soft">{app.t.refbase}</p>
        {#each domains as d (d.id)}
          <div class="area" style:--c={app.colourOf(d.id)}><h3>{d.name} <small>{d.weight}%</small></h3>
            <div class="cards">{#each d.topics as { topic, points } (topic)}
              <div><h4>{topicName(topic)}</h4><ul>{#each points as point}<li>{point}</li>{/each}</ul><Sources {topic} />
                <button data-go={topic} aria-label="{app.t.practice}: {topicName(topic)}" onclick={() => app.begin(topic)}>{app.t.practice}</button></div>
            {/each}</div>
          </div>
        {/each}
      </section>
    {/if}
    {#if conf.length}
      <section id="mixed"><h2 tabindex="-1">{app.t.confh}</h2><div id="conf">{#each conf as [terms, text] (terms)}<div><b>{terms}</b><p>{text}</p></div>{/each}</div></section>
    {/if}
    {#if failures.length}
      <section id="failures"><h2 tabindex="-1">{app.t.failh}</h2><p class="soft">{app.t.failp}</p>
        <div class="lines">{#each failures as f (f.sign)}<div><h3 lang="en">{f.sign}</h3><p>{app.say(f.text)}</p><code lang="en">{f.run}</code></div>{/each}</div>{@render links(data.sources.failures)}</section>
    {/if}
    {#if commands.length}
      <section id="commands"><h2 tabindex="-1">{app.t.cmdh}</h2>
        <div class="groups">{#each commands as g (g.title)}<div><h3>{g.title}</h3>{#each g.items as c (c.run)}<div class="cmd"><code lang="en">{c.run}</code><p>{app.say(c.text)}</p></div>{/each}</div>{/each}</div>{@render links(data.sources.commands)}</section>
    {/if}
    {#if numbers.length}
      <section id="numbers"><h2 tabindex="-1">{app.t.numh}</h2>
        <div class="values">{#each numbers as n (n.value)}<div><b>{n.value}</b><span>{app.say(n.text)}</span></div>{/each}</div>{@render links(data.sources.numbers)}</section>
    {/if}
    {#if labs.length}
      <section id="labs"><h2 tabindex="-1">{app.t.labh}</h2><p class="soft">{app.t.labp}</p><ol>{#each labs as l (l.n)}<li value={l.n}>{l.text}<code lang="en">{l.run}</code></li>{/each}</ol></section>
    {/if}
  </div>
</div>
