<script lang="ts">
  import { app } from '../lib/app.svelte';
  import { addResults, isSolved, labText } from '../lib/lab';
  import { importText, type Saved } from '../lib/transfer';
  import type { Progress } from '../lib/types';
  import { pct } from '../lib/util';
  import CodeBlock from './CodeBlock.svelte';
  import Dialog from './Dialog.svelte';

  let { onimport, onclose }: { onimport: (saved: Saved, lab: boolean) => void; onclose: () => void } = $props();
  let file = $state<string | null>(null), pasted = $state('');
  let input: HTMLInputElement;
  const text = $derived(file ?? pasted);
  /** The results of the seatrials tool. They add to the progress, and an export of this site replaces it. */
  const lab = $derived(text.trim() ? labText(app.current, text) : null), found = $derived(Object.values(lab ?? {}));
  const result = $derived(text.trim() && !lab ? importText(app.current, app.bank, text) : null);

  const line = ({ answers, tries, steps }: Progress) => { if (app.current.tasks) return app.t.labline(app.tasks.filter(t => steps[t.id]).length); const a = Object.values(answers); return app.t.impline(a.length, pct(a.filter(Boolean).length, a.length), tries.length); };
  function go() {
    if (lab) onimport({ progress: addResults(app.saved.progress, lab), run: app.saved.run }, true);
    else if (result?.ok) onimport(result.saved, false);
  }
  async function read() {
    const f = input.files?.[0];
    pasted = '';
    file = f ? (f.size < 1e6 ? (await f.text()) || '?' : '?') : null; // "?" is not an export, so it shows the error
  }
</script>

<Dialog id="imp" title={app.t.importb} {onclose}>
  {#if app.tasks.length}<p>{app.t.labimphow}</p><CodeBlock text="seatrials results" />{/if}
  <label for="impf">{app.tasks.length ? app.t.labimpfile : app.t.impfile}</label><input type="file" id="impf" accept=".json,application/json,text/plain" bind:this={input} onchange={read}>
  <label for="impc">{app.t.impcode}</label><textarea id="impc" rows="3" spellcheck="false" autocomplete="off" bind:value={pasted} oninput={() => { file = null; input.value = ''; }}></textarea>
  <div id="impsum" role="status">
    {#if lab}
      <p>{!app.current.tasks ? app.t.labimpquiz : found.length ? app.t.labimpsum(found.length, found.filter(isSolved).length) : app.t.labimpnone(app.current.name)}</p>
    {:else if result?.ok}
      <p><b>{app.t.impnow}:</b> {line(app.progress)}<br><b>{app.t.impnew}:</b> {line(result.saved.progress)}</p><p>{app.t.impwarn}</p>
    {:else if result}
      <p>{result.from ? app.t.impother(app.exams.find(e => e.id === result.from)?.name ?? '?') : app.t.impbad}</p>
    {/if}
  </div>
  <div class="row"><button id="impgo" class="go" disabled={!result?.ok && !found.length} onclick={go}>{lab ? app.t.labimpgo : app.t.impgo}</button><button>{app.t.close}</button></div>
</Dialog>
