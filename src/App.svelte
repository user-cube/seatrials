<script lang="ts">
  import Footer from './components/Footer.svelte';
  import Header from './components/Header.svelte';
  import SiteLayout from './components/SiteLayout.svelte';
  import Toast from './components/Toast.svelte';
  import Palette from './components/Palette.svelte';
  import PdfDialog from './components/PdfDialog.svelte';
  import ReplaceDialog from './components/ReplaceDialog.svelte';
  import ReportDialog from './components/ReportDialog.svelte';
  import { app } from './lib/app.svelte';
  import { titleOf } from './lib/title';
  import { isSitePage } from './lib/plan';
  import { examColour } from './lib/exam-colours';
  import './exam.css';
  import About from './pages/About.svelte';
  import ClusterMap from './pages/ClusterMap.svelte';
  import ExamInfo from './pages/ExamInfo.svelte';
  import Exams from './pages/Exams.svelte';
  import Failed from './pages/Failed.svelte';
  import Home from './pages/Home.svelte';
  import Kubestronaut from './pages/Kubestronaut.svelte';
  import Labs from './pages/Labs.svelte';
  import Mocks from './pages/Mocks.svelte';
  import News from './pages/News.svelte';
  import Notes from './pages/Notes.svelte';
  import Path from './pages/Path.svelte';
  import Quiz from './pages/Quiz.svelte';
  import Reference from './pages/Reference.svelte';
  import Result from './pages/Result.svelte';
  import Tasks from './pages/Tasks.svelte';
  import Topics from './pages/Topics.svelte';

  const pages = { exams: Exams, path: Path, kubestronaut: Kubestronaut, map: ClusterMap, labs: Labs, news: News, about: About, home: Home, mocks: Mocks, topics: Topics, notes: Notes, reference: Reference, exam: ExamInfo, tasks: Tasks };
  $effect(() => { document.documentElement.lang = app.settings.lang; });
  // ⌘K or Ctrl+K opens the quick search, except during a mock or practice.
  function key(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && app.exam && app.view !== 'quiz' && app.view !== 'loading') { e.preventDefault(); app.searching = !app.searching; }
  }
  $effect(() => { const page = app.view in pages ? (app.view as keyof typeof pages) : null; if (page) document.title = titleOf(page, app.t, app.exam?.name, app.topic); else if (app.view === 'failed') document.title = `${app.t.loadh} · Sea Trials`; });
</script>

<svelte:window onkeydown={key} />

<div class:exam-pages={!!app.exam && !isSitePage(app.view) && app.view !== 'quiz' && app.view !== 'loading'} class:exam-layout={!!app.exam && !isSitePage(app.view) && app.view !== 'quiz' && app.view !== 'loading'} style:--exam-colour={examColour(app.exam?.id ?? '')} style:--pass="{app.exam?.pass ?? 75}%">
  {#if app.view === 'quiz'}
    {#if app.run}<main><Quiz run={app.run} /></main>{/if}
  {:else if isSitePage(app.view)}
    {@const Page = pages[app.view]}
    <SiteLayout>{#key app.view}<Page />{/key}</SiteLayout>
  {:else}
    <Header />
    {#if app.view === 'result'}
      {#if app.result}<main><Result run={app.result} /></main>{/if}
    {:else if app.view === 'failed'}<main><Failed /></main>
    {:else if app.view !== 'loading'}
      {@const Page = pages[app.view]}
      <!-- A page starts afresh when the exam changes -->
      {#key app.exam?.id}<main><Page /></main>{/key}
    {/if}
    {#if app.view !== 'loading'}<Footer />{/if}
  {/if}
  <Toast />
  {#if app.reporting}<ReportDialog question={app.reporting} />{/if}
  {#if app.replacing && app.run}<ReplaceDialog run={app.run} kind={app.replacing} />{/if}
  {#if app.pdfOpen}<PdfDialog />{/if}
  {#if app.searching && app.exam && app.notes && app.reference}<Palette />{/if}
</div>
