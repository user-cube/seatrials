<script lang="ts">
  // The path that each person builds: the next exam on top, then all of them in order. The controls only show while the person changes it.
  import { tick } from 'svelte';
  import Banner from '../components/SiteBanner.svelte';
  import PathDialog from '../components/PathDialog.svelte';
  import Track from '../components/Track.svelte';
  import TrashIcon from '../components/TrashIcon.svelte';
  import { app } from '../lib/app.svelte';
  import { overview } from '../lib/engine';
  import { examColour } from '../lib/exam-colours';
  import { addTo, emptyPath, missingBefore, moveIn, nextOn } from '../lib/path';
  import { loadProgress } from '../lib/storage';
  import { REQUIRED } from '../lib/titles';
  import type { ExamEntry, Page } from '../lib/types';
  import { pct } from '../lib/util';

  let editing = $state(false), moved = $state('');
  /** What the open window asks about. */
  let leaving = $state.raw<{ exam?: string } | null>(null);
  const open = $derived(app.exams.filter(e => !e.soon));
  const items = $derived(app.path.exams.map(id => open.find(e => e.id === id)!).map(exam => ({ exam, ...overview(exam, loadProgress(exam.id)), done: app.path.passed.includes(exam.id), needs: missingBefore(app.path, exam.id) })));
  const nextId = $derived(nextOn(app.path)), next = $derived(items.find(x => x.exam.id === nextId));
  const kube = $derived(open.filter(e => REQUIRED.includes(e.id))), more = $derived(open.filter(e => !REQUIRED.includes(e.id)));
  const left = (list: ExamEntry[]) => list.filter(e => !app.path.exams.includes(e.id));
  const starts = $derived([{ id: 'kubestronaut', name: 'Kubestronaut', text: app.t.pathkube, exams: kube }, { id: 'golden', name: 'Golden Kubestronaut', text: app.t.pathgold(more.length), exams: [...kube, ...more] }]);
  const pagesFor = (exam: ExamEntry): [Page, string][] => exam.lab ? [['tasks', app.t.ntasks], ['notes', app.t.nnotes]] : [['mocks', app.t.nmocks], ['topics', app.t.practice], ['notes', app.t.nnotes]];
  const progressOf = ({ exam, count, right, last }: typeof items[number]) => !count ? app.t.notyet : (exam.lab ? app.t.labline(count) : app.t.examline(count, right)) + (last ? `. ${app.t.lastmock(pct(last.right, last.of))}` : '');

  /** A button that the person used can go away with its row. The focus then moves to a place that stays. */
  async function focusOn(...ids: string[]) {
    await tick();
    for (const id of ids) { const el = document.getElementById(id) as HTMLButtonElement | null; if (el && !el.disabled) { el.focus({ preventScroll: true }); return; } }
  }
  function start(exams: ExamEntry[]) { app.changePath(addTo(emptyPath(), exams.map(e => e.id)), app.t.pathmade); scrollTo(0, 0); focusOn('path-next'); }
  function add(exam: ExamEntry) { app.changePath(addTo(app.path, [exam.id]), app.t.pathadded(exam.name)); focusOn('path-add'); }
  function move(exam: ExamEntry, by: -1 | 1) {
    app.savePath(moveIn(app.path, exam.id, by));
    moved = app.t.pathat(exam.name, app.path.exams.indexOf(exam.id) + 1, app.path.exams.length);
    focusOn(...(by < 0 ? ['up-', 'down-'] : ['down-', 'up-']).map(x => x + exam.id));
  }
  function pass(id: string) { app.pass(id, true); focusOn('path-next'); }
  /** A window says that it closed a moment later. By then another one can be open, and that one stays. */
  async function closed(which: typeof leaving) {
    if (leaving !== which) return;
    leaving = null; await tick();
    if (!app.path.exams.length) { editing = false; focusOn('path-start'); } else if (!document.activeElement || document.activeElement === document.body) focusOn('path-list');
  }
</script>

{#snippet labels(exam: ExamEntry)}{#if exam.maturity}<span class="maturity">{app.t[exam.maturity]}</span>{/if}{#if exam.review}<span class="inreview">{app.t.inreview}</span>{/if}{/snippet}
{#snippet adding(list: ExamEntry[])}
  <div class="choices">{#each list as exam (exam.id)}<button data-add={exam.id} style:--c={examColour(exam.id)} onclick={() => add(exam)}><i aria-hidden="true">+</i><span><b>{exam.name}</b> {@render labels(exam)}<small>{exam.title}</small></span></button>{/each}</div>
{/snippet}

<div id="path"><Banner title={app.t.pathh} text={app.t.pathp} scene="path" />
  <div class="wrap page">
    {#if !items.length && !editing}
      <section>
        <h2 id="path-start" tabindex="-1">{app.t.pathstart}</h2><p class="soft">{app.t.pathstartp}</p>
        <div class="starts">
          {#each starts as { id, name, text, exams } (id)}
            <div class="start"><h3>{name}</h3><p>{text}</p>
              <div class="load" aria-hidden="true">{#each exams as exam (exam.id)}<i style:--c={examColour(exam.id)}></i>{/each}</div>
              <button data-start={id} class:go={id === 'kubestronaut'} aria-label="{app.t.pathuse}: {name}" onclick={() => start(exams)}>{app.t.pathuse}</button></div>
          {/each}
          <div class="start"><h3>{app.t.pathown}</h3><p>{app.t.pathownp}</p><div class="load" aria-hidden="true"><i class="blank"></i><i class="blank"></i><i class="blank"></i></div><button data-start="own" onclick={() => { editing = true; focusOn('path-add'); }}>{app.t.pathpick}</button></div>
        </div>
      </section>
    {/if}

    {#if items.length && !editing}
      <section class="next" style:--c={examColour(next?.exam.id ?? '')}>
        {#if next}
          <div class="face"><small>{app.t.pathnext}</small><h2 id="path-next" tabindex="-1">{next.exam.name}</h2></div>
          <div class="body">
            <p class="name">{next.exam.title}</p>
            {#if next.exam.maturity || next.exam.review}<p class="badges">{@render labels(next.exam)}</p>{/if}
            <p class="soft">{progressOf(next)}</p><Track value={Math.min(next.count, next.of)} of={next.of} colour={examColour(next.exam.id)} mark={false} />
            {#if next.needs}<p class="needs">{app.t.pathneeds(app.namesOf([next.needs]))}</p>{/if}
            <div class="row study"><a class="btn" href={app.address('home', next.exam.id)}>{app.t.pathstudy(next.exam.name)}</a>{#each pagesFor(next.exam) as [page, name] (page)}<a href={app.address(page, next.exam.id)}>{name}</a>{/each}</div>
            <button id="path-pass" onclick={() => pass(next.exam.id)}>{app.t.pathpass}</button>
          </div>
        {:else}<div class="face"><h2 id="path-next" tabindex="-1">{app.t.pathdone}</h2></div><div class="body"><p>{app.t.pathdonep}</p></div>{/if}
      </section>
    {/if}

    {#if items.length}
      <section>
        <div class="head"><h2 id="path-list" tabindex="-1">{app.t.pathcount(app.path.passed.length, items.length)}</h2><button id="path-edit" class:go={editing} onclick={() => { editing = !editing; moved = ''; }}>{editing ? app.t.pathend : app.t.pathedit}</button></div>
        <ol class="stops">
          {#each items as item, i (item.exam.id)}{@const { exam, done, needs } = item}
            <li class:done class:now={exam.id === nextId} data-stop={exam.id} style:--c={examColour(exam.id)}>
              <span class="no" aria-hidden="true">{#if done}<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{:else}{i + 1}{/if}</span>
              <div class="what"><a href={app.address('home', exam.id)}>{exam.name}</a> {@render labels(exam)}
                <small>{exam.title}</small>
                {#if !editing}<small>{#if done}<b>{app.t.pathisdone}</b>{item.count ? '. ' : ''}{/if}{#if !done || item.count}{progressOf(item)}{/if}</small>{/if}
                {#if needs}<small class="needs">{app.t.pathneeds(app.namesOf([needs]))}</small>{/if}</div>
              {#if editing}<div class="tools">
                <label><input type="checkbox" checked={done} aria-label="{app.t.pathisdone}: {exam.name}" onchange={e => app.pass(exam.id, e.currentTarget.checked)}>{app.t.pathisdone}</label>
                <button id="up-{exam.id}" aria-label={app.t.pathup(exam.name)} disabled={!i} onclick={() => move(exam, -1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" /></svg></button>
                <button id="down-{exam.id}" aria-label={app.t.pathdown(exam.name)} disabled={i === items.length - 1} onclick={() => move(exam, 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6" /></svg></button>
                <button data-remove={exam.id} aria-label={app.t.pathremove(exam.name)} aria-haspopup="dialog" onclick={() => (leaving = { exam: exam.id })}><TrashIcon /></button>
              </div>{/if}
            </li>
          {/each}
        </ol>
      </section>
    {/if}
    <p class="vh" role="status">{moved}</p>

    {#if editing}
      <section>
        <h2 id="path-add" tabindex="-1">{app.t.pathadd}</h2>
        {#if !left(open).length}<p>{app.t.pathall}</p>{/if}
        {#if left(kube).length}{@render adding(left(kube))}{/if}
        {#if left(more).length}<details><summary>Golden Kubestronaut ({left(more).length})</summary>{@render adding(left(more))}</details>{/if}
        <div class="row end"><button onclick={() => { editing = false; scrollTo(0, 0); focusOn('path-next', 'path-start'); }}>{app.t.pathend}</button>{#if items.length}<button id="path-clear" class="danger" aria-haspopup="dialog" onclick={() => (leaving = {})}>{app.t.pathclear}</button>{/if}</div>
      </section>
    {:else if items.length}<p class="soft data">{app.t.pathdata}</p>{/if}
  </div>
</div>
{#key leaving}{#if leaving}{@const which = leaving}<PathDialog exam={which.exam} onclose={() => closed(which)} />{/if}{/key}

<style>
  h2:focus{outline:none}
  small{display:block;font-size:14px;color:var(--muted)}
  .starts{display:grid;gap:18px;margin-top:22px}
  .start{display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:22px}
  .start h3{font-size:21px;margin:0 0 4px}.start p{color:var(--muted);font-size:16px}.start button{margin-top:auto}
  .load{display:flex;flex-wrap:wrap;gap:5px;align-content:start;margin:4px 0 20px}
  .load i{width:32px;height:22px;border-radius:3px;background:repeating-linear-gradient(90deg,#0b1d3c1f 0 2px,transparent 2px 7px),var(--c)}.load .blank{background:none;border:2px dashed var(--border)}
  .next{display:grid;background:var(--surface);border:1px solid var(--border);border-radius:16px;overflow:hidden}
  .face{display:flex;flex-direction:column;justify-content:end;padding:20px 24px;color:#0b1d3c;background:repeating-linear-gradient(90deg,#0b1d3c20 0 3px,transparent 3px 18px),var(--c)}
  .face small{color:inherit;font-weight:750;font-size:15px}.face h2{font-size:clamp(34px,6vw,52px);font-weight:850;line-height:1.05;margin:0}
  .body{padding:22px 24px 24px}.body p{margin-bottom:8px}.name{font-size:19px;font-weight:700}
  .next :global(.track){background:var(--border)}
  .study{margin:22px 0 14px}.study a{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:8px 18px;border:1px solid var(--border);border-radius:10px;font-weight:650;text-decoration:none;color:var(--text)}.study a:hover{border-color:var(--act)}
  .study .btn{background:var(--act);color:var(--onact);border-color:var(--act)}
  .head{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between;margin-bottom:18px}.head h2{margin:0}
  .stops{list-style:none;margin:0;padding:0}
  .stops li{position:relative;display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin:0;padding:12px 0}
  .stops li:not(:last-child)::after{content:"";position:absolute;left:20px;top:50%;height:100%;border-left:3px dashed var(--border)}
  .stops .done:not(:last-child)::after{border-left:3px solid var(--goodline)}
  .no{position:relative;z-index:1;display:grid;place-items:center;flex:none;width:43px;height:43px;border-radius:9px;font-weight:800;color:#0b1d3c;background:var(--c)}
  .no svg{width:26px;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
  .now .no{box-shadow:0 0 0 3px var(--paper),0 0 0 6px var(--act)}
  .what{flex:1 1 200px}.what a{display:inline-block;padding-block:4px;font-size:19px;font-weight:750;color:var(--text)}
  .maturity+.inreview{margin-left:6px}
  .needs{color:var(--bad);font-weight:650}
  .tools{display:flex;gap:8px;align-items:center}.tools label{display:flex;gap:8px;align-items:center;min-height:44px;margin-right:10px;cursor:pointer}.tools input{width:22px;height:22px;margin:0;accent-color:var(--act)}
  .tools button{display:grid;place-items:center;flex:none;width:46px;padding:0}.tools :global(svg){width:21px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .choices{display:grid;gap:10px}
  .choices button{display:flex;gap:14px;align-items:center;text-align:left;padding:10px 16px 10px 12px;background:var(--surface);border-left:7px solid var(--c)}.choices button:hover{border-color:var(--act) var(--act) var(--act) var(--c)}.choices i{font-style:normal;font-size:24px;line-height:1;color:var(--act)}.choices small{font-weight:500}
  summary{cursor:pointer;min-height:48px;padding:12px 0;font-weight:700}
  .end{margin-top:26px}.data{font-size:15px;margin:0}
  @media(min-width:760px){.starts{grid-template-columns:repeat(3,minmax(0,1fr))}.next{grid-template-columns:260px minmax(0,1fr)}.choices{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:599px){.study a{flex:1;padding-inline:8px}.study .btn{flex-basis:100%}#path-pass{width:100%}.tools{width:100%;gap:4px;padding-left:50px}.tools button{width:44px}.tools label{margin-right:auto}}
</style>
