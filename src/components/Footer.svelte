<script lang="ts">
  // The links of the site and one short line. The About page has the whole text about privacy and trademarks.
  import { REPO } from '../config';
  import { app } from '../lib/app.svelte';
  import { SITE_PAGES } from '../lib/plan';

  const names = { exams: 'nexams', path: 'npath', kubestronaut: 'nkube', map: 'nmap', labs: 'nlabs', news: 'nnews', about: 'nabout' } as const;
</script>

<footer id="foot"><div class="wrap">
  <nav aria-label={app.t.navsite}>
    {#each SITE_PAGES as page (page)}<a href={app.address(page)}>{app.t[names[page]]}</a>{/each}
    {#if REPO}<a href={REPO}>GitHub</a>{/if}
  </nav>
  <p>{app.t.foot}</p>
</div></footer>
