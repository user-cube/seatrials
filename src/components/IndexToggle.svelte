<script lang="ts">
  // On phones the index of a sheet is closed behind this button, which says what is open. On computers the index is always visible.
  let { open = $bindable(), controls, label, current }: { open: boolean; controls: string; label: string; current: string } = $props();
</script>

<button class="index-toggle" aria-expanded={open} aria-controls={controls} onclick={() => open = !open}>{label}<span>{current}</span></button>
