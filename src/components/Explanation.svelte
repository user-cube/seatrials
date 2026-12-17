<script lang="ts">
  // Why an answer is right, where that comes from, whether a person checked it, and how to report a problem.
  import { app } from '../lib/app.svelte';
  import type { Question } from '../lib/types';

  let { question, picked }: { question: Question; picked: number | null } = $props();
  const note = $derived(app.whyNot(question, picked));
  const site = $derived.by(() => { const { hostname, pathname } = new URL(question.source); return hostname.replace('www.', '') + (hostname === 'github.com' ? pathname.split('/').slice(0, 3).join('/') : ''); });
</script>

<span class="whyright"><b>{app.t.whyright}</b> {app.explain(question)}</span>
{#if note}<span class="whynot"><b>{app.t.whynot}</b> {note}</span>{/if}
<span class="origin">{app.t.source}: <a href={question.source} target="_blank" rel="noopener">{site}</a><span class="tag" class:ok={question.reviewedBy.length}>{question.reviewedBy.length ? app.t.reviewed(question.reviewedBy.join(', ')) : app.t.unreviewed}</span></span>
<button class="rep" onclick={() => (app.reporting = question)}>{app.t.report}</button>
