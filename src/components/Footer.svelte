<script lang="ts">
  import { REPO } from '../config';
  import { app } from '../lib/app.svelte';

  let sure = $state(false);
</script>

<footer id="foot"><div class="wrap">
  <p>{app.t.priv}</p><p>{app.t.disc}</p>
  {#if REPO}<p><a href={REPO}>{app.t.repo}</a></p>{/if}
  {#if app.exam}
    <div class="row">
      <button id="wipe" onclick={() => (sure = true)}>{app.t.wipe(app.exam.name)}</button>
      {#if sure}<button id="wipe2" class="danger" onclick={() => { sure = false; app.wipe(); }}>{app.t.wipe2}</button>{/if}
    </div>
  {/if}
</div></footer>
