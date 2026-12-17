<script lang="ts">
  // A window over the page. It opens as soon as it is on the page, and calls "onclose" when the person closes it.
  import { onMount, type Snippet } from 'svelte';

  let { id, title, onclose, children }: { id: string; title: string; onclose: () => void; children: Snippet } = $props();
  let box: HTMLDialogElement;
  onMount(() => box.showModal());
</script>

<dialog {id} bind:this={box} {onclose} aria-labelledby="{id}-title"><form method="dialog"><h2 id="{id}-title">{title}</h2>{@render children()}</form></dialog>
