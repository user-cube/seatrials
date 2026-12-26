<script lang="ts">
  // Every question of a mock, before finishing it: the answer, what is still blank, and what was flagged to come back to.
  import { onMount } from 'svelte';
  import { app } from '../lib/app.svelte';
  import type { Run } from '../lib/types';
  import Back from './Back.svelte';
  import FlagIcon from './FlagIcon.svelte';
  import Flags from './Flags.svelte';

  let { run, onfinish }: { run: Run; onfinish: () => void } = $props();
  const t = $derived(app.quizText);
  const rows = $derived(run.ids.map((id, i) => ({ i, text: app.bank[id].question, letter: 'ABCD'[run.order[i].indexOf(run.picked[i] ?? -1)], flagged: run.flags[i] })));
  const groups = $derived({ all: rows, blank: rows.filter(r => !r.letter), flag: rows.filter(r => r.flagged) });
  let show = $state<'all' | 'blank' | 'flag'>('all');
  let heading: HTMLElement;
  onMount(() => heading.focus({ preventScroll: true }));
</script>

<section id="check" class="wrap narrow">
  <Back id="nope" onclick={() => app.check(false)} text={t.revback} />
  <h1 tabindex="-1" bind:this={heading}>{t.revq}</h1>
  <p>{t.sidep(rows.length - groups.blank.length, rows.length)}</p>
  <div class="row"><button id="finish" class="go" aria-haspopup="dialog" onclick={onfinish}>{t.end}</button></div>
  <div class="picks">
    {#each [['all', t.revall], ['blank', t.revblank], ['flag', t.revflag]] as const as [key, label]}<button data-show={key} aria-pressed={show === key} onclick={() => (show = key)}>{label} <b>{groups[key].length}</b></button>{/each}
  </div>
  <p class="soft">{groups[show].length ? t.revp : t.revnone}</p>
  <ol>
    {#each groups[show] as { i, text, letter, flagged } (i)}
      <li><button data-j={i} onclick={() => app.moveTo(i)}><b class="no">{i + 1}</b><span class="what"><Flags {text} /></span>
        <span class="state">{#if flagged}<span class="mark"><FlagIcon />{t.flagone}</span>{/if}{#if letter}<b class="letter"><span class="hide">{t.answered}: </span>{letter}</b>{:else}<span class="blank">{t.revblank}</span>{/if}</span></button></li>
    {/each}
  </ol>
</section>
