<script lang="ts">
  // Export, import and delete the progress in the open exam.
  import { app } from '../lib/app.svelte';
  import { saveFile } from '../lib/files';
  import { exportText, type Saved } from '../lib/transfer';
  import { isoDay } from '../lib/util';
  import ImportDialog from './ImportDialog.svelte';

  let status = $state(''), sure = $state(false), before = $state.raw<Saved | null>(null);
  const text = () => exportText(app.current, app.saved);
  const say = (message: string, undo: Saved | null = null) => { status = message; before = undo; };

  async function toFile() {
    try { await saveFile(`sea-trials-${app.current.id}-${isoDay(new Date())}.json`, text(), 'application/json'); say(app.t.exported); } catch { say(app.t.nofile); }
  }
  async function toClipboard() {
    try { await navigator.clipboard.writeText(text()); say(app.t.copied); } catch { say(app.t.nocopy); }
  }
  function replace(saved: Saved, lab: boolean) { const old = app.saved; app.restore(saved); say(lab ? app.t.labimported : app.t.imported, old); }
  function wipe() { const old = app.saved; sure = false; app.wipe(); say(app.t.wiped, old); }
  function undo() { if (before) { app.restore(before); say(app.t.undone); } }
</script>

<section>
  <h2>{app.t.datah}</h2><p>{app.t.datap}</p>
  <div class="row"><button id="export" onclick={toFile}>{app.t.exportb}</button><button id="copy" onclick={toClipboard}>{app.t.copyb}</button><button id="import" onclick={() => (app.importing = true)}>{app.t.importb}</button><button id="wipe" onclick={() => (sure = !sure)} aria-expanded={sure}>{app.t.wipe}</button>{#if sure}<button id="wipe2" class="danger" onclick={wipe}>{app.t.wipe2}</button>{/if}</div>
  <div class="row" id="datamsg"><p id="dataok" role="status">{status}</p>{#if before}<button id="undo" onclick={undo}>{app.t.undo}</button>{/if}</div>
</section>
{#if app.importing}<ImportDialog onimport={replace} onclose={() => (app.importing = false)} />{/if}
