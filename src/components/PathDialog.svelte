<script lang="ts">
  // Asks before an exam leaves the path, or before the whole path is deleted.
  import { app } from '../lib/app.svelte';
  import { emptyPath, removeFrom } from '../lib/path';
  import Dialog from './Dialog.svelte';
  import TrashIcon from './TrashIcon.svelte';

  /** Without an exam, it is about the whole path. */
  let { exam = '', onclose }: { exam?: string; onclose: () => void } = $props();
  const name = $derived(app.namesOf([exam]));
  function go() {
    if (exam) app.changePath(removeFrom(app.path, exam), app.t.pathremoved(name), 'gone');
    else app.changePath(emptyPath(), app.t.pathcleared, 'gone');
  }
</script>

<Dialog id="unpath" title={exam ? app.t.pathremoveh(name) : app.t.pathclearh} {onclose}>
  <p>{exam ? app.t.pathremovep : app.t.pathclearp}</p>
  <div class="row"><button class="go">{exam ? app.t.pathkeep : app.t.pathclearkeep}</button><button id="unpath-go" class="delete" onclick={go}><TrashIcon />{exam ? app.t.pathremovego : app.t.pathclear}</button></div>
</Dialog>
