<script lang="ts">
  // The quick search: type, move with the arrows, open with Enter. It opens with ⌘K or Ctrl+K, or the button in the header.
  import { onMount } from 'svelte';
  import { app } from '../lib/app.svelte';
  import { entries, search, type Entry } from '../lib/palette';
  import type { Notes, Reference } from '../lib/types';

  let box: HTMLDialogElement, list = $state<HTMLElement>();
  let words = $state(''), at = $state(0);
  const all = $derived(entries(app.current, app.t, app.notes as Notes, app.reference as Reference, x => app.say(x)));
  const found = $derived(search(all, words));
  $effect(() => { words; at = 0; });
  $effect(() => { list?.querySelector(`#pal-${at}`)?.scrollIntoView({ block: 'nearest' }); });
  onMount(() => box.showModal());

  const go = (e: Entry | undefined) => { if (e) app.open(e.to); };
  function key(e: KeyboardEvent) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (found.length) at = (at + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; }
    else if (e.key === 'Enter') { e.preventDefault(); go(found[at]); }
  }
</script>

<!-- A click on the dark area around the window closes it. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog id="palette" bind:this={box} aria-label={app.t.palh} onclose={() => (app.searching = false)} onclick={e => { if (e.target === box) box.close(); }}>
  <input type="search" role="combobox" aria-label={app.t.palh} aria-expanded="true" aria-controls="pal-list" aria-autocomplete="list" aria-activedescendant={found.length ? `pal-${at}` : undefined}
    placeholder={app.t.palhint} autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={words} onkeydown={key}>
  <ul id="pal-list" role="listbox" aria-label={app.t.palh} bind:this={list}>
    {#each found as e, i (i + e.group + e.title)}
      <li id="pal-{i}" role="option" aria-selected={i === at} onclick={() => go(e)} onmousemove={() => (at = i)} onkeydown={() => {}}>
        <span class="what"><b>{e.title}</b>{#if e.text}<small>{e.text}</small>{/if}</span><span class="kind">{app.t.palg[e.group]}</span>
      </li>
    {:else}<li class="none soft">{app.t.refnone}</li>{/each}
  </ul>
  <p class="keys soft">{app.t.palkeys}</p>
</dialog>
