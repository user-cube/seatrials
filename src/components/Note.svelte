<script lang="ts">
  // A message about what just happened: done, deleted, or gone wrong.
  let { text, kind = 'ok' }: { text: string; kind?: 'ok' | 'gone' | 'bad' } = $props();
  const ICON = { ok: 'm5 12.5 4.5 4.5L19 7.5', gone: 'M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13', bad: 'M12 5v8M12 18.5v.01' };
</script>

<span class="happened {kind}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[kind]} /></svg><span>{text}</span></span>
