<script lang="ts">
  // Says how an exam tests you: with multiple choice, or with hands-on tasks.
  import { app } from '../lib/app.svelte';

  let { lab = false }: { lab?: boolean } = $props();
</script>

<span class="format"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={lab ? 'M3 5h18v14H3zM7 9l3 3-3 3M13 15h4' : 'M4 5h4v4H4zM4 15h4v4H4zM12 7h8M12 17h8'} /></svg>{lab ? app.t.fmtlab : app.t.fmtquiz}</span>
