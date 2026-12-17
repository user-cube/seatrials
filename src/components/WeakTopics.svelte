<script lang="ts">
  import { app } from '../lib/app.svelte';
  import type { WeakTopic } from '../lib/engine';
  import { topicName } from '../lib/util';
  import Sources from './Sources.svelte';

  let { topics }: { topics: WeakTopic[] } = $props();
</script>

{#each topics as t (t.topic)}
  <div class="item weak" style:--c={app.colourOf(t.domain)}>
    <div><b>{topicName(t.topic)}</b><small>{app.t.weak(t.wrong, t.total)}</small><Sources topic={t.topic} /></div>
    <button data-go={t.topic} onclick={() => app.begin(t.topic)}>{app.t.practice}</button>
  </div>
{/each}
