<script lang="ts">
  import type { Snippet } from 'svelte';
  import Wave from './Wave.svelte';

  let { title, text, children }: { title: string; text: string; children?: Snippet } = $props();
</script>

<div class="banner"><div class="wrap"><h1>{title}</h1><p>{text}</p>{@render children?.()}</div><Wave /></div>
