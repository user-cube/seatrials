<script lang="ts">
  // Says what just happened, over any page. It goes away by itself, except when it has an "Undo": then the person decides.
  import { app } from '../lib/app.svelte';
  import Note from './Note.svelte';

  const SECONDS = 6;
  let held = $state(false); // under the pointer, or with the focus
  $effect(() => {
    const now = app.notice;
    if (!now || now.undo || held) return;
    const timer = setTimeout(() => { if (app.notice === now) app.notice = null; }, SECONDS * 1000);
    return () => clearTimeout(timer);
  });
  $effect(() => { if (!app.notice) held = false; });
</script>

<!-- The status is always on the page, so screen readers hear each new message. -->
<div id={app.notice ? 'toast' : undefined} role="group" onpointerenter={() => (held = true)} onpointerleave={() => (held = false)} onfocusin={() => (held = true)} onfocusout={() => (held = false)}>
  <div role="status">{#if app.notice}<Note text={app.notice.text} kind={app.notice.kind} />{/if}</div>
  {#if app.notice}
    {#if app.notice.undo}<button id="undo" onclick={() => app.undo()}>{app.t.undo}</button>{/if}
    <button id="toast-close" aria-label={app.t.toastclose} onclick={() => (app.notice = null)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
  {/if}
</div>
