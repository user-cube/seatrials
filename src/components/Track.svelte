<script lang="ts">
  import { pct } from '../lib/util';

  let { value, of, colour, mark = true }: { value: number; of: number; colour: string; mark?: boolean } = $props();
</script>

<span class="track"><i style:width="{pct(value, of)}%" style:--c={colour}></i>{#if mark}<u></u>{/if}</span>
