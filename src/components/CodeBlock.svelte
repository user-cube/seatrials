<script lang="ts">
  // A command or a piece of a file, with the usual button to copy it.
  import { app } from '../lib/app.svelte';

  let { text }: { text: string } = $props();
  let copied = $state(false), timer: ReturnType<typeof setTimeout>;

  async function copy() {
    try { await navigator.clipboard.writeText(text); } catch { return; /* the text is on screen to copy by hand */ }
    copied = true; clearTimeout(timer); timer = setTimeout(() => { copied = false; }, 2000);
  }
</script>

<!-- A long line scrolls sideways, so the block must take the focus for people who use the keyboard. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="cmd" lang="en"><pre tabindex="0"><code>{text}</code></pre>
  <button type="button" onclick={copy} class:copied title={copied ? app.t.cmdcopied : app.t.cmdcopy}>
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      {#if copied}<path d="m3 8.5 3.2 3.2L13 4.8" />{:else}<rect x="5.5" y="5.5" width="8" height="8" rx="1.8" /><path d="M10.5 3.2A1.8 1.8 0 0 0 8.8 2H4.3A2.3 2.3 0 0 0 2 4.3v4.5a1.8 1.8 0 0 0 1.2 1.7" />{/if}
    </svg><span class="vh" aria-live="polite">{copied ? app.t.cmdcopied : app.t.cmdcopy}</span>
  </button>
</div>
