<script lang="ts">
  // The sites that the browser of the real exam can open.
  import { app } from '../lib/app.svelte';
</script>

<ul class="opens">{#each app.current.docs ?? [] as [name, url] (url)}<li><a href={url} target="_blank" rel="noopener"><b>{name}</b><small>{url.replace(/^https:\/\/|\/$/g, '')}</small></a></li>{/each}</ul>
