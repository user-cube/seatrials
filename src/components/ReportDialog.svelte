<script lang="ts">
  import { REPO } from '../config';
  import { app } from '../lib/app.svelte';
  import { issueUrl, reportText, type Problem } from '../lib/report';
  import type { Question } from '../lib/types';
  import Dialog from './Dialog.svelte';
  import Note from './Note.svelte';

  let { question }: { question: Question } = $props();
  let problem = $state<Problem>('answer'), details = $state(''), status = $state(''), failed = $state(false);
  let box: HTMLTextAreaElement;
  const report = $derived(reportText(app.current.id, question, problem, details, app.settings.lang));

  async function copy() {
    const text = `${report.title}\n\n${report.body}`;
    try { await navigator.clipboard.writeText(text); status = app.t.repcopied; failed = false; } catch { failed = true; box.value = text; box.select(); status = app.t.repfail; }
  }
</script>

<Dialog id="rep" title={app.t.report} onclose={() => (app.reporting = null)}>
  <p class="soft" lang="en">{question.question}</p>
  <fieldset><legend>{app.t.repkind}</legend><div id="repk" class="radios">
    {#each Object.entries(app.t.repkinds) as [value, text] (value)}<label><input type="radio" name="repkind" {value} bind:group={problem}>{text}</label>{/each}
  </div></fieldset>
  <label for="repd">{app.t.repdetail}</label><textarea id="repd" rows="4" maxlength="1500" bind:value={details} bind:this={box}></textarea>
  <p class="soft" id="repn">{REPO ? app.t.repnote : app.t.repnone}</p>
  <div class="row">
    {#if REPO}<a id="repgo" class="btn" target="_blank" rel="noopener" href={issueUrl(report)}>{app.t.repgo}</a>{/if}
    <button type="button" id="repcopy" onclick={copy}>{app.t.repcopy}</button><button>{app.t.close}</button>
  </div>
  <div id="repok" role="status">{#if status}<Note text={status} kind={failed ? 'bad' : 'ok'} />{/if}</div>
</Dialog>
