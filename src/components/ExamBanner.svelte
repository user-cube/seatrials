<script lang="ts">
  import type { Snippet } from 'svelte';
  import { app } from '../lib/app.svelte';

  let { title, text, children }: { title: string; text: string; children?: Snippet } = $props();
  const icons: Record<string, string> = {
    mocks: 'M10 3h12M16 3v5M25 10l4-4M16 9a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM16 13v7l4 2',
    topics: 'M4 4h9v9H4zM19 4h9v9h-9zM4 19h9v9H4zM19 19h9v9h-9z',
    notes: 'M4 6c4-2 8-2 12 0v22c-4-2-8-2-12 0zM28 6c-4-2-8-2-12 0v22c4-2 8-2 12 0z',
    reference: 'M8 4h19v24H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4ZM12 11h10M12 17h10M12 23h6',
    exam: 'M7 3h18v26H7zM12 10h8M12 16h8M12 22h5',
    tasks: 'M3 5h26v22H3zM8 12l5 4-5 4m10 0h6',
  };
</script>

  <div class="exam-banner">
    <div class="wrap">
      <div><p class="exam-page-context"><span>{app.current.name}</span> {app.current.title}</p><h1>{title}</h1><p class="exam-page-description">{text}</p>{@render children?.()}</div>
      <div class="exam-page-symbol" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d={icons[app.view] ?? icons.exam} /></svg></div>
    </div>
    <svg class="exam-header-wave" viewBox="0 0 1440 32" preserveAspectRatio="none" aria-hidden="true"><path d="M0 13C180 40 320-10 540 13S900 36 1100 14s250-6 340 0v18H0Z"/></svg>
  </div>
