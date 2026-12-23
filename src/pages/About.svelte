<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import { REPO } from '../config';
  import { app } from '../lib/app.svelte';

  // Where the author is on the way to Kubestronaut. Update it, and "whypassed" in lib/text.ts, after each exam.
  const passed = ['KCNA'], now = ['CKA'], next = ['CKAD', 'KCSA', 'CKS', 'CKNE'];
</script>

<div id="about"><Banner title={app.t.whyh} text={app.t.whyp} />
  <div class="wrap page">
    <section><h2>{app.t.routeh}</h2><p>{app.t.whyshare}</p>
      <ol class="route">
        <li class="done"><b>{passed.join(', ')}</b><span>{app.t.whypassed}</span></li>
        <li class="now"><b>{now.join(', ')}</b><span>{app.t.whynow}</span></li>
        <li><b>{next.join(', ')}</b><span>{app.t.whynext}</span></li>
      </ol>
    </section>
    <section><h2>{app.t.more}</h2><p>{app.t.morep}</p>{#if REPO}<p><a href="{REPO}/blob/HEAD/CONTRIBUTING.md">{app.t.morelink}</a></p>{/if}</section>
  </div>
</div>
