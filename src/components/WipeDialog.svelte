<script lang="ts">
  // Asks before the progress in the open exam is deleted, and says what goes.
  import { app } from '../lib/app.svelte';
  import Dialog from './Dialog.svelte';
  import TrashIcon from './TrashIcon.svelte';

  let { onclose }: { onclose: () => void } = $props();
  const name = $derived(app.current.name), run = $derived(app.run), saved = $derived(app.progress);
  // Only what there is: someone with a date and no answers does not need to read about answers.
  const work = $derived(app.current.tasks ? app.tasks.some(t => saved.steps[t.id]) : Object.keys(saved.answers).length || saved.tries.length);
  const plan = $derived(saved.date || saved.stage || Object.keys(saved.studied).length || Object.keys(saved.steps).length);
</script>

<Dialog id="wiping" title={app.t.wipeh(name)} {onclose}>
  <p>{app.t.wipep}</p>
  <ul class="loses">{#if work}<li>{app.summary(saved)}</li>{/if}
    {#if run}<li>{app.t.wiperun(app.nameOf(run.kind), run.picked.filter(p => p !== null).length, run.ids.length)}</li>{/if}
    {#if plan}<li>{app.t.wipedate}</li>{/if}</ul>
  <p>{app.t.wipeonly}</p>
  <!-- Both close the window, which gives the focus back to the button that opened it. -->
  <div class="row"><button class="go">{app.t.wipekeep}</button><button id="wipe2" class="delete" onclick={() => app.wipe()}><TrashIcon />{app.t.wipe2}</button></div>
</Dialog>
