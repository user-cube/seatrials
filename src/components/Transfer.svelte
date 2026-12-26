<script lang="ts">
  // Export, import and delete the progress in the open exam.
  import { app } from '../lib/app.svelte';
  import { saveFile } from '../lib/files';
  import { exportText, type Saved } from '../lib/transfer';
  import { emptyProgress } from '../lib/storage';
  import { isoDay } from '../lib/util';
  import ImportDialog from './ImportDialog.svelte';
  import WipeDialog from './WipeDialog.svelte';

  let sure = $state(false);
  const text = () => exportText(app.current, app.saved);
  const nothing = $derived(!app.run && JSON.stringify(app.progress) === JSON.stringify(emptyProgress()));

  async function toFile() {
    try { await saveFile(`sea-trials-${app.current.id}-${isoDay(new Date())}.json`, text(), 'application/json'); app.tell(app.t.exported); } catch { app.tell(app.t.nofile, 'bad'); }
  }
  async function toClipboard() {
    try { await navigator.clipboard.writeText(text()); app.tell(app.t.copied); } catch { app.tell(app.t.nocopy, 'bad'); }
  }
  function replace(saved: Saved, lab: boolean) { const old = app.saved; app.restore(saved); app.tell(lab ? app.t.labimported : app.t.imported, 'ok', old); }
</script>

<section>
  <h2>{app.t.datah}</h2><p>{app.t.datap}</p>
  <div class="row"><button id="export" onclick={toFile}>{app.t.exportb}</button><button id="copy" onclick={toClipboard}>{app.t.copyb}</button><button id="import" onclick={() => (app.importing = true)}>{app.t.importb}</button><button id="wipe" class="danger" aria-haspopup="dialog" onclick={() => { if (nothing) app.tell(app.t.wipenone); else sure = true; }}>{app.t.wipe}</button></div>
</section>
{#if sure}<WipeDialog onclose={() => (sure = false)} />{/if}
{#if app.importing}<ImportDialog onimport={replace} onclose={() => (app.importing = false)} />{/if}
