<script lang="ts">
  // The way back, the same everywhere: an arrow and where it goes. A link when it opens a page, a button when it does something else.
  let { id, text, href, onclick }: { id: string; text: string; href?: string; onclick?: () => void } = $props();
</script>

{#snippet inside()}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>{text}{/snippet}
{#if href}<a {id} class="back" {href}>{@render inside()}</a>{:else}<button {id} class="back" {onclick}>{@render inside()}</button>{/if}
