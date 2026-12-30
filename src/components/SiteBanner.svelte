<script lang="ts">
  import SiteScene from './SiteScene.svelte';
  import { app } from '../lib/app.svelte';
  import type { SitePage } from '../lib/types';

  let { title, text, scene }: { title: string; text: string; scene: Exclude<SitePage, 'exams'> } = $props();
  const labels = {
    en: { path: 'One port at a time', kubestronaut: 'Chart your course', map: 'Navigate the cluster', labs: 'Your own testing ground', news: "The ship’s log", about: 'The story behind Sea Trials' },
    pt: { path: 'Um porto de cada vez', kubestronaut: 'Traça o teu rumo', map: 'Navega pelo cluster', labs: 'O teu espaço para experimentar', news: 'Diário de bordo', about: 'A história do Sea Trials' },
  };
</script>

<div class="site-banner" data-scene={scene}>
  <div class="wrap">
    <div class="site-banner-copy"><span class="site-eyebrow">{labels[app.settings.lang][scene]}</span><h1>{title}</h1><p>{text}</p></div>
    <div class="site-banner-art"><SiteScene {scene} /></div>
  </div>
  <svg class="site-banner-wave" viewBox="0 0 1440 32" preserveAspectRatio="none" aria-hidden="true"><path d="M0 13C180 40 320-10 540 13S900 36 1100 14s250-6 340 0v18H0Z"/></svg>
</div>
