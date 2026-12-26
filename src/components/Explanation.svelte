<script lang="ts">
  // Why an answer is right, where that comes from, who checked it, and how to report a problem.
  import { app } from '../lib/app.svelte';
  import type { Question } from '../lib/types';

  let { question, picked }: { question: Question; picked: number | null } = $props();
  const note = $derived(app.whyNot(question, picked));
  // A person, with a tick when someone verified the question, and a robot for the AI models.
  const PERSON = 'M8 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0M6 21v-2a4 4 0 0 1 4-4h4', TICK = 'M15 19l2 2 4-4', REST = 'a4 4 0 0 1 4 4v2', ROBOT = 'M6 8h12v11H6zM12 8V4M9.7 12.5v1M14.3 12.5v1M3 12v3M21 12v3';
  const site = $derived.by(() => { const { hostname, pathname } = new URL(question.source); return hostname.replace('www.', '') + (hostname === 'github.com' ? pathname.split('/').slice(0, 3).join('/') : ''); });
</script>

<span class="whyright"><b>{app.t.whyright}</b> {app.explain(question)}</span>
{#if note}<span class="whynot"><b>{app.t.whynot}</b> {note}</span>{/if}
<span class="origin">{app.t.source}: <a href={question.source} target="_blank" rel="noopener">{site}</a>{#snippet icon(d: string)}<svg viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>{/snippet}<span class="tag" class:ok={question.reviewedBy.length}>{@render icon(PERSON + (question.reviewedBy.length ? TICK : REST))}{question.reviewedBy.length ? app.t.reviewed(question.reviewedBy.join(', ')) : app.t.unreviewed}</span>{#if question.aiReviewedBy}<span class="tag">{@render icon(ROBOT)}{app.t.aireview(question.aiReviewedBy.join(', '))}</span>{/if}</span>
<button class="rep" onclick={() => (app.reporting = question)}>{app.t.report}</button>
