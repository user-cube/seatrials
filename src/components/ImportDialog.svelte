<script lang="ts">
  import { app } from '../lib/app.svelte';
  import { importText, type Saved } from '../lib/transfer';
  import type { Progress } from '../lib/types';
  import { pct } from '../lib/util';
  import Dialog from './Dialog.svelte';

  let { onimport, onclose }: { onimport: (saved: Saved) => void; onclose: () => void } = $props();
  let file = $state<string | null>(null), pasted = $state('');
  let input: HTMLInputElement;
  const text = $derived(file ?? pasted);
  const result = $derived(text.trim() ? importText(app.current, app.bank, text) : null);

  const line = ({ answers, tries, steps }: Progress) => { if (app.current.tasks) return app.t.labline(app.tasks.filter(t => steps[t.id]).length); const a = Object.values(answers); return app.t.impline(a.length, pct(a.filter(Boolean).length, a.length), tries.length); };
  async function read() {
    const f = input.files?.[0];
    pasted = '';
    file = f ? (f.size < 1e6 ? (await f.text()) || '?' : '?') : null; // "?" is not an export, so it shows the error
  }
</script>

<Dialog id="imp" title={app.t.importb} {onclose}>
  <label for="impf">{app.t.impfile}</label><input type="file" id="impf" accept=".json,application/json,text/plain" bind:this={input} onchange={read}>
  <label for="impc">{app.t.impcode}</label><textarea id="impc" rows="3" spellcheck="false" autocomplete="off" bind:value={pasted} oninput={() => { file = null; input.value = ''; }}></textarea>
  <div id="impsum" role="status">
    {#if result?.ok}
      <p><b>{app.t.impnow}:</b> {line(app.progress)}<br><b>{app.t.impnew}:</b> {line(result.saved.progress)}</p><p>{app.t.impwarn}</p>
    {:else if result}
      <p>{result.from ? app.t.impother(app.exams.find(e => e.id === result.from)?.name ?? '?') : app.t.impbad}</p>
    {/if}
  </div>
  <div class="row"><button id="impgo" class="go" disabled={!result?.ok} onclick={() => { if (result?.ok) onimport(result.saved); }}>{app.t.impgo}</button><button>{app.t.close}</button></div>
</Dialog>
