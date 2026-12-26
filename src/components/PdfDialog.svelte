<script lang="ts">
  import { app } from '../lib/app.svelte';
  import { mockNames } from '../lib/engine';
  import { saveFile } from '../lib/files';
  import Dialog from './Dialog.svelte';
  import Note from './Note.svelte';

  let what = $state('all'), busy = $state(false), failed = $state(false), status = $state('');
  const count = (set: string) => app.ids.filter(id => app.bank[id].set === set).length;
  const choices = $derived<[string, string][]>([
    ['all', app.t.pdfall(app.ids.length)], ['practice', app.t.pdftopics(count('practice'))],
    ...mockNames(app.current).filter(count).map((m): [string, string] => [m, app.nameOf(m)]),
  ]);

  async function create() {
    busy = true; failed = false; status = app.t.pdfbusy;
    try {
      const { buildPdf } = await import('../lib/pdf');
      const doc = await buildPdf(app.current, app.bank, app.t, app.settings.lang, what);
      await saveFile(`sea-trials-${app.current.id}-${what}-${app.settings.lang}.pdf`, doc.output('arraybuffer'), 'application/pdf');
      status = app.t.pdfdone(doc.getNumberOfPages());
    } catch { status = app.t.pdffail; failed = true; }
    busy = false;
  }
</script>

<Dialog id="pdf" title={app.t.paperb} onclose={() => (app.pdfOpen = false)}>
  <p class="soft">{app.t.pdfp}</p>
  <fieldset><legend>{app.t.pdfwhat}</legend><div id="pdfk" class="radios">
    {#each choices as [value, text] (value)}<label><input type="radio" name="pdfkind" {value} bind:group={what}>{text}</label>{/each}
  </div></fieldset>
  <div class="row"><button type="button" id="pdfgo" class="go" disabled={busy} onclick={create}>{app.t.pdfgo}</button><button>{app.t.close}</button></div>
  <div id="pdfok" role="status">{#if busy}{status}{:else if status}<Note text={status} kind={failed ? 'bad' : 'ok'} />{/if}</div>
</Dialog>
