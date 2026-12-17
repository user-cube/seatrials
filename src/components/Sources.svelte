<script lang="ts">
  // Links to the official pages about a topic.
  import { app } from '../lib/app.svelte';

  let { topic }: { topic: string } = $props();
</script>

<span class="sources">{app.t.read}: {#each app.current.study[topic] as [title, url], i}{i ? ', ' : ''}<a href={url} target="_blank" rel="noopener">{title}</a>{/each}</span>
