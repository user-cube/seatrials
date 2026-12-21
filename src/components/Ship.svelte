<script lang="ts">
  // The ship carries one container per exam question, coloured by domain. A container is loaded as you get answers right.
  // In a hands-on exam there is one for each topic to study and one for each task to solve.
  import { app } from '../lib/app.svelte';

  const cargo = $derived(app.current.domains.flatMap(d => {
    if (app.current.tasks) return [...d.topics.map(t => !!app.progress.studied[t]), ...app.tasks.filter(t => t.domain === d.name).map(t => !!app.progress.steps[t.id])].sort((a, b) => +b - +a).map(loaded => ({ colour: app.colourOf(d.id), loaded }));
    const all = app.ids.filter(id => app.bank[id].domain === d.id);
    const loaded = all.length ? Math.round((all.filter(id => app.progress.answers[id]).length / all.length) * d.perMock!) : 0;
    return Array.from({ length: d.perMock! }, (_, i) => ({ colour: app.colourOf(d.id), loaded: i < loaded }));
  }));
  /** The deck has room for 16 columns. */
  const rows = $derived(Math.max(2, Math.ceil(cargo.length / 16)));
</script>

<svg id="ship" viewBox="0 0 820 235" role="img" aria-label={app.t.shipnote}>
  <path class="shade" d="M96 12h5v34h-5z" /><path class="tower" d="M62 44h72v106H62z" /><path class="shade" d="M62 44h18v106H62z" /><path class="tower" d="M50 38h94v10H50z" />
  <path class="glass" d="M86 56h42v10H86zM88 78h8v8h-8zm16 0h8v8h-8zm16 0h8v8h-8zM88 100h8v8h-8zm16 0h8v8h-8zm16 0h8v8h-8zM88 122h8v8h-8zm16 0h8v8h-8zm16 0h8v8h-8z" />
  {#each cargo as { colour, loaded }, i}
    <g transform="translate({148 + Math.floor(i / rows) * 40} {128 - (i % rows) * 23})">
      <path class="base" d="M0 0h38v21H0z" /><path class:empty={!loaded} style:fill={colour} d="M0 0h38v21H0z" /><path class="rib" d="M8 3v15m7.300-15v15m7.300-15v15m7.300-15v15" />
    </g>
  {/each}
  <path class="hull" d="M26 150h770l-26 62q-4 10-16 10H78q-14 0-19-12z" /><path class="keel" d="M54 200h721l-5 12q-4 10-16 10H78q-14 0-19-12z" />
</svg>
