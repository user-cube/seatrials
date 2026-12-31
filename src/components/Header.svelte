<script lang="ts">
  import { app } from '../lib/app.svelte';
  import { TEXT } from '../lib/text';
  import { isSitePage } from '../lib/plan';
  import type { Lang, Page } from '../lib/types';

  type Link = [Page, 'nexams' | 'npath' | 'nkube' | 'nmap' | 'nlabs' | 'nnews' | 'nabout' | 'nhome' | 'nmocks' | 'ntopics' | 'ntasks' | 'nnotes' | 'nreference' | 'nexam', string];
  const langs = Object.keys(TEXT) as Lang[];
  const keys = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
  // On phones the menu is a bar at the bottom: the first links, then "More" with the rest, the language and the theme.
  const BAR = 4;
  const every: Link[] = [
    ['home', 'nhome', 'M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-6h3v6h5V9.5'],
    ['mocks', 'nmocks', 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.5 2.5M9.5 2.5h5'],
    ['topics', 'ntopics', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
    ['tasks', 'ntasks', 'M3 5h18v14H3zM7 10l3 2.5L7 15M12.5 15H17'],
    ['notes', 'nnotes', 'M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5zM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z'],
    ['reference', 'nreference', 'M7 4h13v16H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM9 9h7M9 13h7'],
    ['exam', 'nexam', 'M6 3h12v18H6zM9.5 8h5M9.5 12h5M9.5 16h2.5'],
  ];
  const site: Link[] = [
    ['exams', 'nexams', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
    ['path', 'npath', 'M5 21V4h11l-2 4 2 4H5'],
    ['kubestronaut', 'nkube', 'M12 3a8.5 8.5 0 0 0-5.5 15v3h11v-3A8.5 8.5 0 0 0 12 3ZM8.5 11.5a3.5 3.5 0 0 1 7 0 3.5 3.5 0 0 1-7 0Z'],
    ['map', 'nmap', 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4'],
    ['labs', 'nlabs', 'M3 4h18v7H3zM3 13h18v7H3zM7 7.5h.01M7 16.5h.01'],
    ['news', 'nnews', 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4'],
    ['about', 'nabout', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5.5M12 7.5h.01'],
  ];
  // The pages outside the exams have their own menu, also when an exam is open.
  const exam = $derived(isSitePage(app.view) ? null : app.exam);
  const links = $derived(!exam ? site : every.filter(l => app.menu.includes(l[0])));
  const extra = $derived(exam ? links.slice(BAR) : []);
  let more = $state<HTMLElement>();

  function switchTheme() {
    const root = document.documentElement, now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    // public/theme.js reads it as plain text, before the page is drawn
    try { localStorage.setItem('cm.theme', root.dataset.theme); } catch { /* not saved */ }
  }
  const close = () => more?.hidePopover?.();
  function changeExam(event: MouseEvent) {
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    app.choosingExam = true;
    app.go('exams');
  }
</script>

{#snippet langGroup(id: string)}
  <div {id} class="lang" role="group" aria-label={app.t.langl}>
    {#each langs as l (l)}
      <button data-l={l} lang={l} aria-pressed={l === app.settings.lang} aria-label="{l.toUpperCase()}, {TEXT[l].name}" title={TEXT[l].name} onclick={() => app.setLang(l)}>{l.toUpperCase()}</button>
    {/each}
  </div>
{/snippet}
{#snippet themeButton(id: string)}
  <button {id} class="theme" aria-label={app.t.themel} title={app.t.themel} onclick={switchTheme}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg></button>
{/snippet}

<header id="head" class:inexam={!!exam}><div class="wrap">
  <a class="logo" href={app.address('exams')} aria-label="Sea Trials"><svg viewBox="0 0 30 24" aria-hidden="true"><path class="c0" d="M0 13h14v11H0z" /><path class="c1" d="M16 13h14v11H16z" /><path class="c2" d="M8 0h14v11H8z" /></svg><span>Sea Trials</span></a>
  {#if exam}
    <a id="switch" data-p="exams" href={app.address('exams')} onclick={changeExam} aria-label={app.t.change(app.maturity ? `${exam.name} ${app.t[app.maturity]}` : exam.name)} title={app.t.change(exam.name)}>{exam.name}{#if app.maturity}{' '}<span class="maturity">{app.t[app.maturity]}</span>{/if}</a>
  {/if}
  <div class="row">
    {@render langGroup('lang')}
    {#if exam}<button id="find-open" title="{app.t.palh} ({keys})" aria-haspopup="dialog" onclick={() => (app.searching = true)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4" /><path d="m15.5 15.5 5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg><span class="vh">{app.t.palh}</span><kbd>{keys}</kbd></button>{/if}
    {@render themeButton('theme')}
  </div>
  {#if exam || isSitePage(app.view)}
    <nav id="nav-main" class:site={!exam} aria-label={app.t.navmain}>
      {#each links as [page, text, icon], i (page)}
        <a data-p={page} class:extra={exam && i >= BAR} href={app.address(page)} aria-current={app.view === page ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg><span>{app.t[text]}</span></a>
      {/each}
      {#if exam}<button id="more-open" popovertarget="more" class:here={extra.some(l => l[0] === app.view)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg><span>{app.t.navmore}</span></button>{/if}
    </nav>
    {#if exam}<div id="more" popover bind:this={more}>
      {#each extra as [page, text] (page)}
        <a data-p={page} href={app.address(page)} aria-current={app.view === page ? 'page' : undefined} onclick={close}>{app.t[text]}</a>
      {/each}
      <div class="row">{@render langGroup('lang-more')}{@render themeButton('theme-more')}</div>
    </div>{/if}
  {/if}
</div></header>
