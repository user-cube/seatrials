<script lang="ts">
  import { onMount, tick } from 'svelte';
  import Explanation from '../components/Explanation.svelte';
  import Flags from '../components/Flags.svelte';
  import { app } from '../lib/app.svelte';
  import type { Run } from '../lib/types';
  import { isTimed } from '../lib/engine';
  import { pct } from '../lib/util';

  let { run }: { run: Run } = $props();
  const LETTERS = 'ABCD';
  const t = $derived(app.quizText);
  const question = $derived(app.bank[run.ids[run.at]]), order = $derived(run.order[run.at]), picked = $derived(run.picked[run.at]);
  const open = $derived(!run.exam && picked !== null); // practice shows the answer at once
  const end = $derived(run.at === run.ids.length - 1);
  const blank = $derived(run.picked.filter(p => p === null).length);
  const seconds = $derived(Math.ceil(run.ms / 1000)), timed = $derived(isTimed(app.current, run.kind));

  let asking = $state<'' | 'yes' | 'no'>(''); // the open question "Finish?", and the button that gets the focus
  let heading: HTMLElement, nextButton: HTMLButtonElement;
  let yes = $state<HTMLButtonElement>(), no = $state<HTMLButtonElement>();

  onMount(() => {
    if (!run.exam) return;
    const timer = setInterval(() => { if (app.elapse() && seconds % 5 === 0) app.saveRun(); }, 1000);
    return () => clearInterval(timer);
  });
  // Screen readers and the keyboard continue from each new question.
  $effect(() => { run.at; heading.focus({ preventScroll: true }); });
  $effect(() => { if (asking) (asking === 'yes' ? yes : no)?.focus(); });

  const next = () => (!run.exam && end ? app.finish() : app.moveTo(run.at + 1));
  function choose(option: number, event: MouseEvent) {
    app.answer(option);
    if (run.exam) return;
    if (!event.detail) nextButton.focus(); // chosen with the keyboard: the options are now disabled
    else tick().then(() => { const why = document.getElementById('why'); if (why && why.getBoundingClientRect().bottom > innerHeight) why.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
  }
  function leave() { app.go('home'); }

  // A-D or 1-4 answer, Enter or right arrow next, left arrow back, F flags.
  function key(e: KeyboardEvent) {
    const target = e.target as HTMLElement;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    const k = e.key.toLowerCase(), option = k.length === 1 ? Math.max('abcd'.indexOf(k), '1234'.indexOf(k)) : -1;
    if (option >= 0) { if (!open) { e.preventDefault(); app.answer(order[option]); heading.focus({ preventScroll: true }); } }
    else if (k === 'arrowleft') { if (run.at) app.moveTo(run.at - 1); }
    else if (k === 'arrowright' || (k === 'enter' && !target.closest('button, a'))) {
      if (!run.exam && picked === null) return; // practice: answer first
      e.preventDefault();
      if (!end) app.moveTo(run.at + 1); else if (!run.exam) app.finish(); else asking = 'no'; // a second Enter must not finish the mock
    }
    else if (k === 'f' && run.exam) app.flag();
  }
</script>

<svelte:window onkeydown={key} />

<section id="quiz" class="wrap narrow" lang={run.exam ? 'en' : app.settings.lang}>
  <div id="top"><button id="leave" onclick={leave}>{t.leave}</button><span class="where"><small>{app.nameOf(run.kind)}</small><span id="pos">{t.pos(run.at + 1, run.ids.length)}</span></span><span id="clock" class:low={timed && seconds < 600}>{timed ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : ''}</span></div>
  <div id="bar"><i style:width="{pct(run.ids.length - blank, run.ids.length)}%"></i></div>
  <div id="q" lang="en" tabindex="-1" role="heading" aria-level="1" bind:this={heading}><Flags text={question.question} /></div>
  <div id="opts" lang="en">
    {#each order as option, i (question.id + option)}
      <button data-o={option} aria-pressed={picked === option} disabled={open} class={{ ok: open && option === 0, no: open && option === picked && option !== 0, sel: !open && picked === option }} onclick={e => choose(option, e)}><b>{LETTERS[i]}</b><span><Flags text={question.options[option]} /></span></button>
    {/each}
  </div>
  <div aria-live="polite">
    {#if open}
      <div id="why" class={picked === 0 ? 'right' : 'wrong'}>
        <p class="verdict"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={picked === 0 ? 'm5 12.5 4.5 4.5L19 7.5' : 'M6.5 6.5l11 11M17.5 6.5l-11 11'} /></svg><b>{picked === 0 ? t.ok : t.no(LETTERS[order.indexOf(0)])}</b></p>
        <Explanation {question} {picked} />
      </div>
    {/if}
  </div>
  <div id="nav" class="row">
    <button id="prev" disabled={!run.at} onclick={() => app.moveTo(run.at - 1)}>{t.prev}</button>
    <button id="next" class="go" disabled={run.exam && end} bind:this={nextButton} onclick={next}>{!run.exam && end ? t.result : t.next}</button>
    {#if run.exam}<button id="flag" onclick={() => app.flag()}>{run.flags[run.at] ? t.unflag : t.flag}</button>{/if}
    <button id="end" onclick={() => (asking = 'yes')}>{t.end}</button>
  </div>
  {#if asking}
    <div id="ask"><p id="askt">{blank ? t.askm(blank) : t.ask0}</p><div class="row"><button id="yes" class="go" bind:this={yes} onclick={() => app.finish()}>{t.yes}</button><button id="nope" bind:this={no} onclick={() => (asking = '')}>{t.nope}</button></div></div>
  {/if}
  <p id="keys">{t.keys}</p>
  <div id="map">
    {#each run.ids as id, i (id)}
      {@const done = run.picked[i] !== null}
      {@const shown = done && !run.exam}
      <button data-j={i} aria-label="{t.qn(i + 1)}{done ? `, ${shown ? (run.picked[i] === 0 ? t.isok : t.isno) : t.answered}` : ''}{run.flags[i] ? `, ${t.flagged}` : ''}" aria-current={i === run.at ? 'step' : undefined} class={{ a: done && !shown, r: shown && run.picked[i] === 0, w: shown && run.picked[i] !== 0, f: run.flags[i], c: i === run.at }} onclick={() => app.moveTo(i)}>{i + 1}</button>
    {/each}
  </div>
</section>
