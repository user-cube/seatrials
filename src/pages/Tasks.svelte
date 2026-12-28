<script lang="ts">
  // The tasks of a hands-on exam, in the same sheet as the notes. This page is for reading: the seatrials tool prepares and checks the work.
  import { mount, tick, unmount, untrack } from 'svelte';
  import Banner from '../components/ExamBanner.svelte';
  import CodeBlock from '../components/CodeBlock.svelte';
  import OpenDocs from '../components/OpenDocs.svelte';
  import Video from '../components/Video.svelte';
  import { LAB } from '../config';
  import { app } from '../lib/app.svelte';
  import { finder } from '../lib/find';
  import { topicName } from '../lib/util';
  import { videoOf } from '../lib/videos';

  const START = 'start', install = 'brew install user-cube/tap/seatrials', go = 'go install github.com/user-cube/seatrials-lab/cmd/seatrials@latest';
  const tasks = $derived(app.tasks), order = $derived(app.plan), first = $derived(app.nextTask);
  let chosen = $state(START);
  let words = $state(''), pickerOpen = $state(false);
  const matches = $derived(finder(words));
  const visible = $derived(order.filter(t => matches(t.title, t.domain)));
  const ui = $derived(app.settings.lang === 'pt'
    ? { search: 'Procurar tarefa', hint: 'Nome ou domínio', none: 'Nenhuma tarefa encontrada.', local: 'Executa no teu computador', localp: 'Esta página mostra o enunciado. O comando prepara o lab no terminal.', task: 'tarefa', tasks: 'tarefas' }
    : { search: 'Find a task', hint: 'Name or domain', none: 'No tasks found.', local: 'Run on your computer', localp: 'This page shows the task. Run the command in your terminal to prepare the lab.', task: 'task', tasks: 'tasks' });
  const task = $derived(tasks.find(t => t.id === chosen));
  const domain = $derived(app.current.domains.find(d => d.name === task?.domain));
  const next = $derived(order[order.findIndex(t => t.id === chosen) + 1]);
  const topics = $derived(app.topicsOf(chosen)), best = $derived(app.progress.lab?.[chosen]);
  const tour = videoOf('tour'), film = $derived(task && videoOf(task.id));

  let top: HTMLElement, index: HTMLElement;
  async function open(id: string) {
    chosen = id;
    pickerOpen = false;
    await tick();
    if (top.getBoundingClientRect().top < 0) top.scrollIntoView();
    top.focus({ preventScroll: true });
  }
  // On phones the index is one row that scrolls sideways: keep the open task in view.
  $effect(() => { chosen; tick().then(() => index?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' })); });
  // Other pages and the quick search can ask for a task.
  $effect(() => { const w = app.want; if (w?.page !== 'tasks') return; untrack(() => { app.want = null; open(w.part ?? START); }); });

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

<div id="tasks"><Banner title={app.t.handsh} text={app.t.handsp} />
  <div class="wrap sheet practical-sheet">
    <aside id="index">
      <button class="task-picker-toggle" aria-expanded={pickerOpen} aria-controls="picker" onclick={() => pickerOpen = !pickerOpen}>{app.t.taskpick}<span>{task?.title ?? app.t.labstart}</span></button>
      <div class="task-picker-search" class:expanded={pickerOpen}><label id="find">{ui.search}<input type="search" bind:value={words} placeholder={ui.hint} /></label><p class="task-count" role="status">{visible.length} {visible.length === 1 ? ui.task : ui.tasks}</p></div>
      <nav id="picker" class="task-picker" class:expanded={pickerOpen} aria-label={app.t.taskpick} bind:this={index}>
        {#if first}<div style:--c="var(--act)"><ul><li><button data-t={START} aria-pressed={!task} onclick={() => open(START)}>{app.t.labstart}</button></li></ul></div>{/if}
        {#each app.current.domains as d (d.id)}
          {@const mine = visible.filter(t => t.domain === d.name)}
          {#if !words.trim() || mine.length}
          <div style:--c={app.colourOf(d.id)}><h2>{d.name} <small>{d.weight}%</small></h2>
            {#if mine.length}<ul>{#each mine as t (t.id)}<li><button data-t={t.id} aria-pressed={t.id === chosen} onclick={() => open(t.id)}>{t.title}{#if videoOf(t.id)}<svg class="task-video-marker" viewBox="0 0 20 20" role="img" aria-label={app.settings.lang === 'pt' ? 'Solução em vídeo disponível' : 'Video solution available'}><rect x="2" y="3" width="16" height="14" rx="3"/><path d="m8 7 5 3-5 3Z"/></svg>{/if}{#if app.progress.steps[t.id]}<span class="tick" aria-hidden="true"></span><span class="vh">, {app.t.solved}</span>{/if}</button></li>{/each}</ul>
            {:else}<p class="soft none">{app.t.notasks}</p>{/if}
          </div>
          {/if}
        {/each}
        {#if words.trim() && !visible.length}<p class="soft">{ui.none}</p>{/if}
      </nav>
    </aside>

    <div id="shown" tabindex="-1" bind:this={top}>
      {#if task && domain}
        {#key task.id}
          <article class="note task" style:--c={app.colourOf(domain.id)}>
            <header><small class="domain">{domain.name}</small><h2>{task.title}</h2></header>
            <p class="lead">{app.t.labmeta(task.minutes, task.points)}{#if best}<br><span id="best">{app.t.labbest(best.points, best.total, Math.ceil(best.seconds / 60))}</span>{/if}</p>
            <div class="task-run-note"><b>{ui.local}</b><p>{ui.localp}</p></div>
            <CodeBlock text={`seatrials start ${task.id}`} />
            <!-- The texts come from the lab repository, and its export drops raw HTML. -->
            <div class="text" lang="en" {@attach blocks}>{@html task.statement}</div>
            <h3>{app.t.labchecks}</h3>
            <div class="forexam checks" lang="en"><ul>{#each task.checks as c (c.name)}<li>{c.name} <small>{app.t.labpoints(c.points)}</small></li>{/each}</ul></div>
            <details><summary>{app.t.labsolution}</summary>{#if film}<Video video={film} label={app.t.videosolution(task.title)} written />{/if}<div class="text" lang="en" {@attach blocks}>{@html task.solution}</div></details>
            <div class="foot">
              <label class="solved"><input type="checkbox" checked={!!app.progress.steps[task.id]} onchange={e => app.setStep(task.id, e.currentTarget.checked)}><b>{app.t.marksolved}</b></label>
              <div class="row">
                {#each topics as topic (topic)}<button onclick={() => app.open({ page: 'notes', part: topic })}>{app.t.nnotes}: {topicName(topic)}</button>{/each}
                {#if next}<button data-next={next.id} onclick={() => open(next.id)}>{app.t.notesnext(next.title)}</button>{/if}
              </div>
            </div>
          </article>
        {/key}
      {:else if !first}
        <article class="note" style:--c="var(--act)">
          <header><h2>{app.t.notasks}</h2></header>
          <p class="lead">{app.t.notasksp}</p>
          <div class="foot"><span></span><div class="row"><button class="go" onclick={() => app.go('notes')}>{app.t.seetopics}</button></div></div>
        </article>
      {:else}
        <article class="note" style:--c="var(--act)">
          <header><h2>{app.t.labstart}</h2></header>
          {#if tour}<p class="lead">{app.t.videotourp}</p><Video video={tour} label={app.t.videotour} />{/if}
          <div class="points">
            <div class="point"><h3><span class="n">1</span>{app.t.labneed}</h3><p>{app.t.labneedp}</p></div>
            <div class="point"><h3><span class="n">2</span>{app.t.labinstall}</h3><p>{app.t.labinstallp} <a href="https://brew.sh" target="_blank" rel="noopener">brew.sh</a></p><CodeBlock text={install} /><p>{app.t.labgo} <a href="https://lima-vm.io/docs/installation/" target="_blank" rel="noopener">Lima</a></p><CodeBlock text={go} /></div>
            <div class="point"><h3><span class="n">3</span>{app.t.labtry}</h3><p>{app.t.labtryp}</p><CodeBlock text="seatrials tutorial" /></div>
            <div class="point"><h3><span class="n">4</span>{app.t.labrun}</h3><p>{app.t.labrunp}</p><CodeBlock text={`seatrials start ${first.id}`} /></div>
            <div class="point"><h3><span class="n">5</span>{app.t.labwork}</h3><p>{app.t.labworkp}</p><CodeBlock text="seatrials ssh lab-cp" />{#if app.current.docs}<p>{app.t.labopen}</p><OpenDocs />{:else if app.current.offline}<p>{app.t.labman}</p>{/if}</div>
            <div class="point"><h3><span class="n">6</span>{app.t.labcheck}</h3><p>{app.t.labcheckp}</p></div>
          </div>
          <div class="foot"><p class="sources-line"><a href={LAB}>{app.t.labrepo}</a></p>
            <div class="row"><button class="go" data-next={first.id} onclick={() => open(first.id)}>{app.t.notesnext(first.title)}</button></div></div>
        </article>
      {/if}
      <p class="soft base">{app.t.refbase}</p>
    </div>
  </div>
</div>
