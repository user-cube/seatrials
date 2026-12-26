<script lang="ts">
  // Asks before the answers of a mock or practice are deleted.
  import { app } from '../lib/app.svelte';
  import type { Run } from '../lib/types';
  import Dialog from './Dialog.svelte';
  import TrashIcon from './TrashIcon.svelte';

  let { run, onclose }: { run: Run; onclose: () => void } = $props();
  const t = $derived(app.quizText);
</script>

<Dialog id="quitting" title={t.quith(app.nameOf(run.kind))} {onclose}>
  <p>{t.wipep}</p><ul class="loses"><li>{t.quitlost(run.picked.filter(p => p !== null).length, run.ids.length)}</li></ul>
  <p>{t.quitp}</p>
  <div class="row"><button class="go">{t.nope}</button><button type="button" id="quitgo" class="delete" onclick={() => app.quit()}><TrashIcon />{t.quitgo}</button></div>
</Dialog>
