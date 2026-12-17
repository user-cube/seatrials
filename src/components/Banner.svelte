<script lang="ts">
  import Wave from './Wave.svelte';

  let { title, text }: { title: string; text: string } = $props();
</script>

<div class="banner"><div class="wrap"><h1>{title}</h1><p>{text}</p></div><Wave /></div>
