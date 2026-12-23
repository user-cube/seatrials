<script lang="ts">
  // Small labels with the titles of the CNCF that this exam counts for.
  import { app } from '../lib/app.svelte';
  import { golden, LATER, REQUIRED } from '../lib/titles';
  import Helmet from './Helmet.svelte';

  const id = $derived(app.current.id);
  const required = $derived(REQUIRED.includes(id)), counts = $derived(required || golden.some(({ name }) => name.toLowerCase() === id));
</script>

{#if counts}
  <div class="counts"><span class="what">{app.t.countsfor}</span>
    {#if required}<a class="pill" href={app.address('kubestronaut')}><Helmet /> Kubestronaut</a>{/if}
    <a class="pill gold" href={app.address('kubestronaut')}><Helmet /> Golden Kubestronaut</a>
    {#if id === LATER}<small>{app.t.kubelater}</small>{/if}
  </div>
{/if}
