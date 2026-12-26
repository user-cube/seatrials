<script lang="ts">
  // The top of a mock or practice: its buttons and clock, and a ship that crosses the sea and gets loaded as questions are answered.
  import type { Snippet } from 'svelte';
  import { colour } from '../lib/app.svelte';
  import Wave from './Wave.svelte';

  let { done, of, children }: { done: number; of: number; children: Snippet } = $props();
  const share = $derived(of ? done / of : 0), BOXES = 8;
</script>

<header id="voyage">
  <div id="top" class="wrap">{@render children()}</div>
  <div class="wrap" aria-hidden="true"><div class="crossing"><svg style:left="{share * 100}%" style:translate="{share * -100}% 0" viewBox="0 0 92 40">
    <path class="cabin" d="M8 8h13v20H8z" /><path class="pane" d="M11 12h7v3h-7z" />
    {#each { length: BOXES } as _, i}<path class:empty={share * BOXES < i + 0.99} style:fill={colour(i)} d="M{24 + Math.floor(i / 2) * 14} {i % 2 ? 11 : 20}h13v8h-13z" />{/each}
    <path class="hull" d="M2 28h88l-6 12H10z" /></svg></div></div>
  <Wave />
</header>
