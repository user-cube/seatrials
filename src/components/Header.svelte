<script lang="ts">
  import { app } from '../lib/app.svelte';
  import { put } from '../lib/storage';
  import { TEXT } from '../lib/text';
  import type { Lang, Page } from '../lib/types';

  const langs = Object.keys(TEXT) as Lang[];
  const keys = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
  const links: [Page, 'nhome' | 'nmocks' | 'ntopics' | 'nnotes' | 'nreference' | 'nexam'][] = [['home', 'nhome'], ['mocks', 'nmocks'], ['topics', 'ntopics'], ['notes', 'nnotes'], ['reference', 'nreference'], ['exam', 'nexam']];

  function switchTheme() {
    const root = document.documentElement, now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    // public/theme.js reads it as plain text, before the page is drawn
    try { localStorage.setItem('cm.theme', root.dataset.theme); } catch { /* not saved */ }
  }
</script>

<header id="head"><div class="wrap">
  <a class="logo" href={app.address('exams')}><svg viewBox="0 0 30 24" aria-hidden="true"><path class="c0" d="M0 13h14v11H0z" /><path class="c1" d="M16 13h14v11H16z" /><path class="c2" d="M8 0h14v11H8z" /></svg>Sea Trials</a>
  <div class="row">
    <div id="lang" role="group" aria-label={app.t.langl}>
      {#each langs as l (l)}
        <button data-l={l} lang={l} aria-pressed={l === app.settings.lang} aria-label="{l.toUpperCase()}, {TEXT[l].name}" title={TEXT[l].name} onclick={() => app.setLang(l)}>{l.toUpperCase()}</button>
      {/each}
    </div>
    {#if app.exam}<button id="find-open" title="{app.t.palh} ({keys})" aria-haspopup="dialog" onclick={() => (app.searching = true)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4" /><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg><span class="vh">{app.t.palh}</span><kbd>{keys}</kbd></button>{/if}
    <button id="theme" aria-label={app.t.themel} title={app.t.themel} onclick={switchTheme}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg></button>
  </div>
  {#if app.exam}
    <nav id="nav-main">
      <a id="switch" data-p="exams" href={app.address('exams')} aria-label={app.t.change(app.exam.name)} title={app.t.change(app.exam.name)} aria-current={app.view === 'exams' ? 'page' : undefined}>{app.exam.name}</a>
      {#each links as [page, text] (page)}
        <a data-p={page} href={app.address(page)} aria-current={app.view === page ? 'page' : undefined}>{app.t[text]}</a>
      {/each}
    </nav>
  {/if}
</div></header>
