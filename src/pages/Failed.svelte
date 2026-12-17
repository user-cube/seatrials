<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import { app } from '../lib/app.svelte';
</script>

<div id="failed"><Banner title={app.t.loadh} text={app.t.fail} />
  <div class="wrap page"><div class="row">
    <button class="go" onclick={() => location.reload()}>{app.t.retry}</button>
    {#if app.exams.length}<a href={app.address('exams')}>{app.t.exams}</a>{/if}
  </div></div>
</div>
