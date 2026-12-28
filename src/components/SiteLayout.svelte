<script lang="ts">
  import type { Snippet } from 'svelte';
  import { app } from '../lib/app.svelte';
  import { SITE_PAGES } from '../lib/plan';
  import { TEXT } from '../lib/text';
  import type { Lang } from '../lib/types';
  import { REPO } from '../config';
  import '../site.css';

  let { children }: { children: Snippet } = $props();
  let menuOpen = $state(false);
  let header: HTMLElement;
  let toggle: HTMLButtonElement;
  const menuLabel = $derived(app.settings.lang === 'pt' ? (menuOpen ? 'Fechar menu' : 'Abrir menu') : (menuOpen ? 'Close menu' : 'Open menu'));
  function closeMenu(restoreFocus = false) {
    menuOpen = false;
    if (restoreFocus) toggle?.focus();
  }
  function outside(event: PointerEvent) {
    if (menuOpen && !header?.contains(event.target as Node)) closeMenu();
  }
  function key(event: KeyboardEvent) {
    if (event.key === 'Escape' && menuOpen) { event.preventDefault(); closeMenu(true); }
  }
  $effect(() => { app.view; closeMenu(); });
  const names = { exams: 'nexams', kubestronaut: 'nkube', map: 'nmap', labs: 'nlabs', news: 'nnews', about: 'nabout' } as const;
  const certifications = $derived(app.settings.lang === 'pt' ? 'Certificações' : 'Certifications');
  const nameOf = (page: typeof SITE_PAGES[number]) => page === 'exams' ? certifications : app.t[names[page]];
  function theme() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('cm.theme', root.dataset.theme); } catch { /* optional */ }
  }
  function skip(event: MouseEvent) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.getElementById('site-main')?.focus();
  }
</script>

<svelte:window onpointerdown={outside} onkeydown={key} onresize={() => { if (innerWidth > 759) closeMenu(); }} />

{#snippet logo()}
  <svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true"><rect y="14" width="13" height="12" rx="2" fill="var(--p0)"/><rect x="16" y="14" width="13" height="12" rx="2" fill="var(--p1)"/><rect x="8" width="13" height="12" rx="2" fill="var(--p2)"/></svg><span>Sea Trials<span class="site-logo-dot">.</span></span>
{/snippet}

<div class="site-layout" class:site-home={app.view === 'exams'}>
  <a class="site-skip" href="#site-main" onclick={skip}>{app.settings.lang === 'pt' ? 'Saltar para o conteúdo' : 'Skip to content'}</a>
  <header class="site-header site-shell" bind:this={header}>
    <a class="site-brand" href={app.address('exams')} aria-label="Sea Trials" onclick={() => closeMenu()}>{@render logo()}</a>
    <button class="site-menu-toggle" bind:this={toggle} aria-label={menuLabel} aria-expanded={menuOpen} aria-controls="site-menu" onclick={() => menuOpen = !menuOpen}><svg viewBox="0 0 24 24" aria-hidden="true">{#if menuOpen}<path d="m6 6 12 12M6 18 18 6"/>{:else}<path d="M4 6h16M4 12h16M4 18h16"/>{/if}</svg></button>
    <div id="site-menu" class="site-menu" class:open={menuOpen}>
    <nav id="nav-main" class="site" aria-label={app.t.navmain}>
      {#each SITE_PAGES as page (page)}<a data-p={page} href={app.address(page)} aria-current={app.view === page ? 'page' : undefined} onclick={() => closeMenu()}>{nameOf(page)}</a>{/each}
    </nav>
    </div>
    <div class="site-controls">
      <div id="lang" class="site-languages" role="group" aria-label={app.t.langl}>
        {#each Object.keys(TEXT) as key (key)}{@const lang = key as Lang}<button data-l={lang} lang={lang} aria-pressed={app.settings.lang === lang} aria-label="{lang.toUpperCase()}, {TEXT[lang].name}" onclick={() => app.setLang(lang)}>{lang.toUpperCase()}</button>{/each}
      </div>
      <button id="theme" class="site-theme" aria-label={app.t.themel} onclick={theme}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor"/></svg></button>
    </div>
  </header>
  <main id="site-main" tabindex="-1">{@render children()}</main>
  <footer id="foot" class="site-footer"><div class="site-shell">
    <a class="site-brand" href={app.address('exams')}>{@render logo()}</a>
    <p>{app.t.foot}</p>
    <nav aria-label={app.t.navsite}>{#each SITE_PAGES as page (page)}<a href={app.address(page)} aria-current={app.view === page ? 'page' : undefined}>{nameOf(page)}</a>{/each}{#if REPO}<a href={REPO}>GitHub ↗</a>{/if}</nav>
  </div></footer>
</div>
