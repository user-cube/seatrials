<script lang="ts">
  import { app } from '../lib/app.svelte';
</script>

<section class="paper">
  <div><h2>{app.t.paperh}</h2><p>{app.t.paperp}</p></div>
  <button class="pdfopen" onclick={() => (app.pdfOpen = true)}>{app.t.paperb}</button>
</section>
