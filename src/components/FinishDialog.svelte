<script lang="ts">
  // Asks before a mock or practice ends, and says what is still open.
  import { app } from '../lib/app.svelte';
  import type { Run } from '../lib/types';
  import Dialog from './Dialog.svelte';

  let { run, onclose }: { run: Run; onclose: () => void } = $props();
  const t = $derived(app.quizText);
  const blank = $derived(run.picked.filter(p => p === null).length), flagged = $derived(run.flags.filter(Boolean).length);
</script>

<Dialog id="finishing" title={t.finh(app.nameOf(run.kind))} {onclose}>
  {#if blank || flagged}
    <ul class="loses open">
      {#if blank}<li>{run.exam ? t.finblank(blank) : t.finleft(blank)}</li>{/if}
      {#if flagged}<li>{t.finflag(flagged)}</li>{/if}
    </ul>
  {:else}<p>{t.finall}</p>{/if}
  {#if run.exam}<p>{t.finp}</p>{/if}
  <!-- The way back comes first and has the focus, so a second Enter does not finish. -->
  <div class="row"><button id="nope">{t.nope}</button><button type="button" id="yes" class="go" onclick={() => app.finish()}>{t.yes}</button></div>
</Dialog>
