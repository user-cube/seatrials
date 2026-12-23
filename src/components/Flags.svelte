<script lang="ts">
  // The text of a question or an option. A flag of a command, such as --replicas=5, stays together at the end of a line.
  let { text }: { text: string } = $props();
</script>

{#each text.split(/(--[a-z][a-z-]*(?:=[\w./:-]{1,16})?)/) as part, i}{#if i % 2}<span class="flag">{part}</span>{:else}{part}{/if}{/each}
