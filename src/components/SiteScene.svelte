<script lang="ts">
  import { examColour } from '../lib/exam-colours';
  import type { SitePage } from '../lib/types';

  let { scene }: { scene: Exclude<SitePage, 'exams'> } = $props();
</script>

<!-- Decorative scenes, not controls or representations of the student's progress. -->
<svg class="site-scene" data-scene={scene} viewBox="0 0 420 230" fill="none" aria-hidden="true" focusable="false">
  <circle cx="340" cy="49" r="26" fill="#ffbd2e"/>
  <circle cx="340" cy="49" r="37" stroke="#ffbd2e" stroke-opacity=".4" stroke-dasharray="3 7"/>
  <path d="M25 73h65m-46-9h24m224 45h66" stroke="currentColor" stroke-opacity=".15" stroke-width="4" stroke-linecap="round"/>

  {#if scene === 'kubestronaut'}
    <path d="M42 183h325M67 197h275" stroke="var(--scene-ink)" stroke-width="5" stroke-linecap="round"/>
    {#each ['kcna', 'kcsa', 'cka', 'ckad', 'cks', 'ckne'] as id, i}
      {@const x = [53, 154, 255, 104, 205, 154][i]}
      {@const y = [128, 128, 128, 75, 75, 22][i]}
      <g transform="translate({x} {y})">
        <rect width="94" height="48" rx="3" fill={examColour(id)}/>
        {#each [12, 25, 38, 51, 64, 77] as rib}<path d="M{rib} 4v40" stroke="#0b1d3c" stroke-opacity=".16" stroke-width="3"/>{/each}
        <text x="9" y="32" fill="#0b1d3c" font-size="20" font-weight="850">{id.toUpperCase()}</text>
      </g>
    {/each}
    <path d="M34 154V43h59" stroke="var(--scene-ink)" stroke-opacity=".45" stroke-width="2" stroke-dasharray="4 7"/>
    <path d="m85 37 8 6-8 6" stroke="var(--scene-ink)" stroke-width="2"/>
  {:else if scene === 'path'}
    <path d="M52 170c40 24 74 10 92-20s44-46 78-26 66 4 84-32" stroke="var(--scene-ink)" stroke-opacity=".5" stroke-width="3" stroke-dasharray="4 8" stroke-linecap="round"/>
    {#each [[22, 128, '#20cbb0', true], [112, 108, '#429fff', true], [198, 90, '#ffbd2e', false]] as [x, y, colour, done]}
      <g transform="translate({x} {y})">
        <rect width="72" height="42" rx="3" fill={colour as string}/>
        {#each [11, 23, 35, 47, 59] as rib}<path d="M{rib} 4v34" stroke="#0b1d3c" stroke-opacity=".16" stroke-width="3"/>{/each}
        {#if done}<circle cx="36" cy="21" r="13" fill="#0b1d3c"/><path d="m30 21 5 5 8-9" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>{/if}
      </g>
    {/each}
    <path d="M310 96V34" stroke="var(--scene-ink)" stroke-width="4" stroke-linecap="round"/><path d="M310 36h46l-10 14 10 14h-46z" fill="#ff7064"/>
  {:else if scene === 'map'}
    <path d="M40 49h255v138H40zM104 30v175m64-175v175m64-175v175M22 95h293M22 141h293" stroke="currentColor" stroke-opacity=".1"/>
    <path d="M86 164 195 62l110 102H86Z" stroke="var(--scene-ink)" stroke-width="3" stroke-dasharray="5 7" stroke-linejoin="round"/>
    {#each [[57, 138, '#20cbb0'], [166, 36, '#ffbd2e'], [276, 138, '#ae8aff']] as [x, y, colour]}
      <rect x={x} y={y} width="58" height="52" rx="9" fill={colour as string} stroke="#0b1d3c" stroke-opacity=".15"/>
      <path d="M{Number(x) + 13} {Number(y) + 17}h32m-32 9h32m-32 9h18" stroke="#0b1d3c" stroke-width="3" stroke-linecap="round"/>
    {/each}
    <circle cx="141" cy="113" r="7" fill="#ff7064" stroke="var(--scene-ink)" stroke-width="2"/>
    <g transform="translate(347 153)" stroke="var(--scene-ink)" stroke-width="2"><circle r="25"/><path d="m0-19 6 19-6 19-6-19z" fill="#f277b6"/><path d="M-19 0h38"/></g>
  {:else if scene === 'labs'}
    <path d="M48 169h320v13H48z" fill="var(--scene-ink)"/>
    <path d="M74 180v25m136-25v25m132-25v25" stroke="var(--scene-ink)" stroke-width="9"/>
    {#each [[64, '#ffbd2e'], [163, '#20cbb0'], [262, '#429fff']] as [x, colour], i}
      <g transform="translate({x} 86)">
        <rect width="88" height="76" rx="5" fill={colour as string}/>
        <path d="M12 7v62m13-62v62m13-62v62m13-62v62m13-62v62m13-62v62" stroke="#0b1d3c" stroke-opacity=".14" stroke-width="3"/>
        <rect x="13" y="17" width="62" height="36" rx="4" fill="#0b1d3c"/>
        <path d="m23 28 8 7-8 7m17 0h16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="73" cy="65" r="3" fill="#0b1d3c"/>
      </g>
    {/each}
    <path d="M108 77V48h198v29m-99-29v29" stroke="var(--scene-ink)" stroke-width="2" stroke-dasharray="4 6"/>
  {:else if scene === 'news'}
    <g transform="rotate(-8 205 112)">
      <rect x="102" y="26" width="190" height="168" rx="9" fill="var(--scene-ink)"/>
      <rect x="114" y="20" width="174" height="165" rx="7" fill="var(--scene-paper)" stroke="var(--scene-ink)" stroke-width="2"/>
      <path d="M140 20v165" stroke="#429fff" stroke-width="2" stroke-opacity=".4"/>
      {#each [51, 83, 115, 147] as y, i}
        <rect x="156" y={y} width="17" height="17" rx="3" fill={['#ff7064', '#ffbd2e', '#20cbb0', '#ae8aff'][i]}/>
        <path d="M185 {y + 5}h72m-72 9h47" stroke="var(--scene-ink)" stroke-width="3" stroke-linecap="round" stroke-opacity=".6"/>
      {/each}
      <path d="M121 42h14m-14 31h14m-14 31h14m-14 31h14m-14 31h14" stroke="#429fff" stroke-width="5" stroke-linecap="round"/>
    </g>
    <path d="m300 165 27-79 9 3-27 79-10 10z" fill="#ff7064" stroke="var(--scene-ink)" stroke-width="2"/>
  {:else}
    <path d="M44 116C40 17 155 12 213 54s107 6 126-14" stroke="var(--scene-ink)" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 7"/>
    <circle cx="45" cy="116" r="6" fill="#ff7064"/>
    <g transform="translate(70 71)">
      <path d="M0 67h279l-31 57H39L15 95H0z" fill="var(--scene-ink)"/>
      <path d="M28 106h230l-10 18H39z" fill="#ff7064"/>
      <path d="M17 28h46v39H17z" fill="var(--scene-paper)"/><path d="M11 21h58v12H11z" fill="#8fd3ff"/>
      <path d="M37 3v18m-12 22h9m8 0h9" stroke="var(--scene-ink)" stroke-width="4"/>
      {#each [[76, 20, '#ffbd2e'], [141, 20, '#20cbb0'], [206, 20, '#ae8aff'], [109, -23, '#429fff']] as [x, y, colour]}
        <rect x={x} y={y} width="60" height="41" rx="3" fill={colour as string}/>
        <path d="M{Number(x) + 10} {Number(y) + 4}v33m12-33v33m12-33v33m12-33v33" stroke="#0b1d3c" stroke-opacity=".16" stroke-width="3"/>
      {/each}
    </g>
  {/if}
  <path d="M16 218c35-13 55 13 91 0s55 13 91 0 55 13 91 0 55 13 111 0" stroke="var(--scene-ink)" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>
</svg>
