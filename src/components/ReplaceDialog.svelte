<script lang="ts">
  // Only one mock or practice is saved at a time. Asks before a new one takes the place of a mock with answers.
  import { app } from '../lib/app.svelte';
  import type { Run } from '../lib/types';
  import Dialog from './Dialog.svelte';
  import TrashIcon from './TrashIcon.svelte';

  let { run, kind }: { run: Run; kind: string } = $props();
  const name = $derived(app.nameOf(run.kind));
</script>

<Dialog id="replace" title={app.t.replaceh(name)} onclose={() => (app.replacing = null)}>
  <p>{app.t.replacep(run.picked.filter(p => p !== null).length, run.ids.length)}</p>
  <div class="row"><button type="button" id="keep" class="go" onclick={() => app.resume()}>{app.t.cont} {name}</button><button type="button" id="discard" class="delete" onclick={() => { const text = app.t.dropped(name); app.begin(kind, true); app.tell(text, 'gone'); }}><TrashIcon />{app.t.replacego(app.nameOf(kind))}</button><button>{app.t.close}</button></div>
</Dialog>
