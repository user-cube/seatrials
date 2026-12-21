<script lang="ts">
  // A hands-on exam: the tasks that the seatrials tool runs on real virtual machines. This page is for reading. The tool prepares and checks the work.
  import { mount, unmount } from 'svelte';
  import Banner from '../components/Banner.svelte';
  import CodeBlock from '../components/CodeBlock.svelte';
  import { LAB } from '../config';
  import { app, colour } from '../lib/app.svelte';
  import type { Lab } from '../lib/types';

  const lab = $derived(app.lab as Lab), entry = $derived(app.exams.find(e => e.lab)!);
  let chosen = $state('');
  const task = $derived(lab.tasks.find(t => t.id === chosen) ?? lab.tasks[0]);
  const colourOf = (domain: string) => colour(lab.domains.findIndex(d => d.name === domain));
  const install = 'brew install user-cube/tap/seatrials';

  let sheet: HTMLElement;
  function open(id: string) {
    chosen = id;
    if (matchMedia('(max-width:899px)').matches) sheet.scrollIntoView();
  }
  /** The task texts are HTML: each code block in them gets the button to copy. */
  function blocks(text: HTMLElement) {
    const made = [...text.querySelectorAll('pre')].map(pre => {
      const block = mount(CodeBlock, { target: pre.parentElement!, anchor: pre, props: { text: pre.textContent.trimEnd() } });
      pre.remove();
      return block;
    });
    return () => { for (const block of made) unmount(block); };
  }
</script>

<div id="lab"><Banner title="{entry.name}: {app.t.handsh}" text={app.t.handsp} />
  <div class="wrap page">
    <section>
      {#if entry.beta}<p id="betanote"><span class="beta">{app.t.beta}</span> {app.t.labbeta}</p>{/if}
      <h2>{app.t.labstart}</h2>
      <ol class="steps">
        <li><b>{app.t.labneed}</b><p>{app.t.labneedp} <a href="https://brew.sh" target="_blank" rel="noopener">Homebrew</a>.</p></li>
        <li><b>{app.t.labinstall}</b><CodeBlock text={install} /><p>{app.t.labinstallp}</p></li>
        <li><b>{app.t.labrun}</b><p>{app.t.labrunp}</p></li>
      </ol>
      <p><a href={LAB}>{app.t.labrepo}</a></p>
    </section>
  </div>

  <div class="wrap sheet">
    <div id="index">
      <div id="picker">
        {#each lab.domains as d (d.name)}
          <div style:--c={colourOf(d.name)}>
            <h2>{d.name} <small>{d.weight}%</small></h2>
            <ul>{#each lab.tasks.filter(t => t.domain === d.name) as t (t.id)}<li><button data-t={t.id} aria-pressed={t.id === task.id} onclick={() => open(t.id)}>{t.title}</button></li>{/each}</ul>
          </div>
        {/each}
      </div>
    </div>
    <div id="shown" bind:this={sheet}>
      {#key task.id}
        <article class="note task" style:--c={colourOf(task.domain)}>
          <header><span class="domain">{task.domain}</span><h2>{task.title}</h2><small>{app.t.labmeta(task.minutes, task.points)}</small></header>
          <CodeBlock text={`seatrials start ${task.id}`} />
          <!-- The texts come from the lab repository, and its export drops raw HTML. -->
          <div class="text" lang="en" {@attach blocks}>{@html task.statement}</div>
          <h3>{app.t.labchecks}</h3>
          <ul class="checks" lang="en">{#each task.checks as c (c.name)}<li>{c.name} <small>{app.t.labpoints(c.points)}</small></li>{/each}</ul>
          <details><summary>{app.t.labsolution}</summary><div class="text" lang="en" {@attach blocks}>{@html task.solution}</div></details>
        </article>
      {/key}
    </div>
  </div>
</div>
