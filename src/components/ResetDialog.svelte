<script lang="ts">
  // Asks before one mock, or all of them, goes back to new, and says what goes.
  import { app } from '../lib/app.svelte';
  import { mockWork } from '../lib/engine';
  import Dialog from './Dialog.svelte';
  import TrashIcon from './TrashIcon.svelte';

  let { kinds, onclose }: { kinds: string[]; onclose: () => void } = $props();
  let kind = $state(''); // empty: all of them
  const work = $derived(mockWork(app.current, app.bank, app.progress, kind));
  const run = $derived(app.run?.exam && (!kind || app.run.kind === kind) ? app.run : null);
</script>

<Dialog id="resetting" title={app.t.reseth} {onclose}>
  {#if kinds.length > 1}
    <fieldset><legend>{app.t.resetwhat}</legend><div class="radios">
      {#each ['', ...kinds] as k (k)}<label><input type="radio" name="resetkind" value={k} bind:group={kind}>{k ? app.nameOf(k) : app.t.resetall}</label>{/each}
    </div></fieldset>
  {/if}
  <div role="status"><p>{app.t.wipep}</p>
    <ul class="loses">
      {#if work.tries}<li>{app.t.resettries(work.tries)}</li>{/if}
      {#if work.answers.length}<li>{app.t.resetanswers(work.answers.length)}</li>{/if}
      {#if run}<li>{app.t.wiperun(app.nameOf(run.kind), run.picked.filter(p => p !== null).length, run.ids.length)}</li>{/if}
    </ul></div>
  <p>{app.t.resetnote}</p>
  <div class="row"><button class="go">{app.t.wipekeep}</button><button id="resetgo" class="delete" onclick={() => app.resetMocks(kind)}><TrashIcon />{app.t.resetgo}</button></div>
</Dialog>
