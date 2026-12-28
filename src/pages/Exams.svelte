<script lang="ts">
  import { onMount, tick } from 'svelte';
  import Helmet from '../components/Helmet.svelte';
  import { app } from '../lib/app.svelte';
  import { examColour } from '../lib/exam-colours';
  import { loadProgress } from '../lib/storage';
  import { REQUIRED } from '../lib/titles';
  import type { ExamEntry } from '../lib/types';

  const lang = $derived(app.settings.lang);
  const exams = $derived(app.exams);
  let filter = $state('all');
  let query = $state('');
  let group = $state('kubestronaut');
  onMount(() => {
    if (!app.choosingExam) return;
    app.choosingExam = false;
    if (app.exam && !REQUIRED.includes(app.exam.id)) group = 'golden';
    void tick().then(() => {
      document.getElementById('certifications')?.scrollIntoView({ block: 'start' });
      document.getElementById('catalogue-heading')?.focus({ preventScroll: true });
    });
  });
  const copy = {
    pt: {
      nav: 'Navegação principal', exams: 'Certificações', path: 'Percurso Kubestronaut', labs: 'Labs livres',
      eyebrow: 'O teu próximo passo em cloud native', title: 'Prepara-te em terra.', accent: 'Prova-te no mar.',
      intro: 'Pratica para as certificações Kubernetes e CNCF. Descobre o que já sabes, reforça os pontos fracos e chega ao exame com mais confiança.',
      cta: 'Escolher certificação', guide: 'Por onde começar?', free: 'Gratuito e open source', account: 'Sem conta',
      voyage: 'Uma certificação de cada vez', voyagep: 'Do primeiro conceito à prática num cluster real.', route: 'Explorar o percurso', ship: 'O conhecimento é a tua carga. Leva-o mais longe.',
      start: 'Um bom ponto de partida', startTitle: 'A começar em Kubernetes?', startp: 'Explora o KCNA: conceitos fundamentais, perguntas por tema e simulados. O conteúdo está revisto por pessoas.', startCta: 'Explorar KCNA',
      returning: 'De volta a bordo', returningTitle: 'Continua de onde ficaste.', returningp: 'O teu progresso está guardado neste navegador. Escolhe uma certificação para retomar a preparação.', continue: 'Continuar', answered: 'respostas registadas', solved: 'tarefas marcadas como resolvidas',
      catalogue: 'Escolhe o teu próximo desafio', cataloguep: 'Já tens um objetivo? Vai diretamente para a tua certificação.', all: 'Todas', choice: 'Escolha múltipla', hands: 'Prático', search: 'Procurar certificação', placeholder: 'Nome ou sigla, por exemplo CKA',
      ready: 'Revisto', beta: 'Beta · em revisão', alpha: 'Alpha · experimental', soon: 'Em breve', questions: 'perguntas', mocks: 'simulados', tasks: 'tarefas', open: 'Explorar', results: 'certificações', empty: 'Nenhuma certificação encontrada. Experimenta outro nome ou filtro.', reset: 'Limpar filtros',
      notice: 'Sobre o conteúdo', noticep: 'Alpha é conteúdo experimental e pode conter erros. Beta ainda está em revisão. Confirma sempre os conceitos nas fontes oficiais.',
      method: 'Uma rotina, não uma lista infinita', methodp: 'Estuda a matéria primeiro. Usa o Sea Trials para consolidar e testar o que aprendeste.',
      steps: [ ['01', 'Revê os conceitos', 'Consulta notas e documentação oficial, organizadas pelo currículo.'], ['02', 'Põe-te à prova', 'Responde por tema, faz um simulado ou resolve tarefas num cluster real.'], ['03', 'Aprende com os erros', 'Percebe o porquê de cada resposta e volta aos temas que precisas de reforçar.'] ],
      tools: 'Para lá das perguntas', map: 'Vê o cluster por dentro', mapp: 'Segue o que acontece quando crias um Deployment ou um nó falha.', mapcta: 'Explorar mapa interativo', labtitle: 'Um cluster para experimentar', labp: 'Cria máquinas no teu computador. Experimenta, parte e volta a tentar.', labcta: 'Conhecer os labs livres',
      footer: 'Projeto independente, sem ligação à The Linux Foundation nem à CNCF.', data: 'Sem conta. O teu progresso fica no teu navegador.', loading: 'A carregar certificações…', error: 'Não foi possível carregar as certificações.', retry: 'Tentar novamente', theme: 'Mudar entre claro e escuro',
    },
    en: {
      nav: 'Main navigation', exams: 'Certifications', path: 'Kubestronaut path', labs: 'Open labs',
      eyebrow: 'Your next step in cloud native', title: 'Prepare on shore.', accent: 'Prove it at sea.',
      intro: 'Practice for Kubernetes and CNCF certifications. Find out what you know, work on your weak spots, and approach your exam with more confidence.',
      cta: 'Choose a certification', guide: 'Where do I start?', free: 'Free and open source', account: 'No account',
      voyage: 'One certification at a time', voyagep: 'From your first concept to practice on a real cluster.', route: 'Explore the path', ship: 'Knowledge is your cargo. Take it further.',
      start: 'A good place to start', startTitle: 'New to Kubernetes?', startp: 'Explore the KCNA: core concepts, questions by topic, and mock exams. The content has been reviewed by people.', startCta: 'Explore KCNA',
      returning: 'Welcome back aboard', returningTitle: 'Pick up where you left off.', returningp: 'Your progress is saved in this browser. Choose a certification to continue preparing.', continue: 'Continue', answered: 'recorded answers', solved: 'tasks marked as solved',
      catalogue: 'Choose your next challenge', cataloguep: 'Already have a goal? Go straight to your certification.', all: 'All', choice: 'Multiple choice', hands: 'Hands-on', search: 'Find a certification', placeholder: 'Name or acronym, for example CKA',
      ready: 'Reviewed', beta: 'Beta · in review', alpha: 'Alpha · experimental', soon: 'Coming soon', questions: 'questions', mocks: 'mocks', tasks: 'tasks', open: 'Explore', results: 'certifications', empty: 'No certifications found. Try another name or filter.', reset: 'Clear filters',
      notice: 'About the content', noticep: 'Alpha content is experimental and may contain mistakes. Beta is still in review. Always check concepts against the official sources.',
      method: 'A routine, not an endless list', methodp: 'Study the subject first. Use Sea Trials to reinforce and test what you have learned.',
      steps: [ ['01', 'Review the concepts', 'Read notes and official documentation, organized around the curriculum.'], ['02', 'Put it into practice', 'Answer by topic, take a mock exam, or solve tasks on a real cluster.'], ['03', 'Learn from mistakes', 'Understand why an answer is right and return to the topics you need to strengthen.'] ],
      tools: 'Beyond the questions', map: 'Look inside the cluster', mapp: 'Follow what happens when you create a Deployment or a node fails.', mapcta: 'Explore the interactive map', labtitle: 'A cluster to experiment with', labp: 'Create machines on your computer. Experiment, break things, and try again.', labcta: 'Discover open labs',
      footer: 'Independent project, not affiliated with The Linux Foundation or the CNCF.', data: 'No account. Your progress stays in your browser.', loading: 'Loading certifications…', error: 'Could not load the certifications.', retry: 'Try again', theme: 'Switch between light and dark',
    },
  };
  const t = $derived(copy[lang]);
  const href = (path = '') => import.meta.env.MODE === 'hash' ? `#${path}` : `./${path}`;
  function jump(event: MouseEvent, id: string) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView();
    if (id === 'site-main') document.getElementById(id)?.focus();
  }
  const saved = $derived(exams.map(exam => {
    const progress = loadProgress(exam.id);
    const count = exam.lab ? Object.entries(progress.steps).filter(([id, done]) => done && id !== 'last').length : Object.keys(progress.answers).length;
    return { exam, count };
  }).filter(item => !item.exam.soon && item.count > 0));
  const visible = $derived(exams.filter(exam => (group === 'kubestronaut' ? REQUIRED.includes(exam.id) : !REQUIRED.includes(exam.id)) && (filter === 'all' || (filter === 'hands' ? exam.lab : !exam.lab)) && `${exam.name} ${exam.title}`.toLowerCase().includes(query.trim().toLowerCase())));
  const entry = $derived(exams.find(exam => exam.id === 'kcna' && !exam.maturity && !exam.soon));
  const status = (exam: ExamEntry) => exam.soon ? t.soon : exam.maturity === 'alpha' ? t.alpha : exam.maturity === 'beta' ? t.beta : t.ready;
</script>

{#snippet arrow()}<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>{/snippet}

<div id="exams" class="preview-home">
    <section class="intro shell" aria-labelledby="preview-title">
      <div class="intro-copy"><p class="eyebrow"><span></span>{t.eyebrow}</p><h1 id="preview-title">{t.title}<br><em>{t.accent}</em></h1><p class="lead">{t.intro}</p><div class="actions"><a class="primary" href="#certifications" onclick={event => jump(event, 'certifications')}>{t.cta}{@render arrow()}</a><a class="text-link" href="#start" onclick={event => jump(event, 'start')}>{t.guide}<span aria-hidden="true">↘</span></a></div><ul class="assurances"><li><span aria-hidden="true">✓</span>{t.free}</li><li><span aria-hidden="true">✓</span>{t.account}</li></ul></div>
      <div class="voyage-card">
        <div class="voyage-heading"><span class="compass" aria-hidden="true">✳</span><div><h2>{t.voyage}</h2><p>{t.voyagep}</p></div></div>
        <div class="illustration" aria-hidden="true">
          <svg viewBox="0 0 540 280" fill="none">
            <defs><pattern id="preview-ribs" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M4 0v14" stroke="#173849" stroke-opacity=".15" stroke-width="2"/></pattern></defs>
            <circle cx="441" cy="60" r="29" fill="#ffbd2e"/><circle cx="441" cy="60" r="40" stroke="#ffbd2e" stroke-opacity=".35" stroke-dasharray="3 7"/>
            <path d="M50 78h73m-52-9h29m244 33h62" stroke="currentColor" stroke-opacity=".15" stroke-linecap="round" stroke-width="5"/>
            <path d="M44 236c55-29 86 23 141 0s91 22 148 0 98 18 163-1" stroke="#89bcbe" stroke-opacity=".5" stroke-width="2"/>
            <g transform="translate(56 57)">
              <path d="M21 123h343l-39 61H66l-25-27H21z" fill="#173849"/><path d="M50 164h288l-13 20H66z" fill="#e87f64"/>
              <path d="M42 85h53v38H42z" fill="#fff8e7"/><path d="M34 74h65v16H34z" fill="#d2dfda"/><path d="M53 60h34v14H53z" fill="#fff8e7"/><path d="M70 40v20" stroke="#173849" stroke-width="3"/><path d="M42 79h10m8 0h10m8 0h10" stroke="#173849" stroke-width="5"/>
              <rect x="110" y="79" width="72" height="43" rx="3" fill="var(--p0)"/><rect x="188" y="79" width="72" height="43" rx="3" fill="var(--p1)"/><rect x="266" y="79" width="72" height="43" rx="3" fill="var(--p2)"/>
              <rect x="149" y="30" width="72" height="43" rx="3" fill="var(--p4)"/><rect x="227" y="30" width="72" height="43" rx="3" fill="var(--p3)"/>
              <path d="M110 79h72v43h-72zm78 0h72v43h-72zm78 0h72v43h-72zM149 30h72v43h-72zm78 0h72v43h-72z" fill="url(#preview-ribs)"/>
              <path d="M313 141h16" stroke="#fff8e7" stroke-width="3" stroke-linecap="round"/><circle cx="86" cy="143" r="3" fill="#fff8e7"/><circle cx="102" cy="143" r="3" fill="#fff8e7"/>
            </g>
            <path d="M21 259c56-25 89 20 142 0s81 19 136 0 102 18 165-1h55" stroke="#80aead" stroke-opacity=".45" stroke-width="2"/>
          </svg>
        </div>
        <div class="voyage-foot"><p>{t.ship}</p><a href={href('kubestronaut')}>{t.route}{@render arrow()}</a></div>
      </div>
    </section>

    <div class="shell content">
      <section id="start" class="start-card" aria-labelledby="start-heading">
        <div class="start-icon" aria-hidden="true">{#if saved.length}↗{:else}<Helmet />{/if}</div>
        <div class="start-copy"><p class="eyebrow">{saved.length ? t.returning : t.start}</p><h2 id="start-heading">{saved.length ? t.returningTitle : t.startTitle}</h2><p>{saved.length ? t.returningp : t.startp}</p>
          {#if saved.length}<div class="saved-list">{#each saved as { exam, count } (exam.id)}<a href={href(exam.id)}><b>{t.continue} {exam.name} <span aria-hidden="true">↗</span></b><small>{count} {exam.lab ? t.solved : t.answered}</small></a>{/each}</div>{/if}
        </div>
        {#if !saved.length && entry}<a class="secondary" href={href(entry.id)}>{t.startCta}{@render arrow()}</a>{/if}
      </section>

      <section id="certifications" aria-labelledby="catalogue-heading">
        <div class="section-heading"><div><p class="eyebrow">{t.exams}</p><h2 id="catalogue-heading" tabindex="-1">{t.catalogue}</h2><p>{t.cataloguep}</p></div><a class="text-link path-link" href={href('kubestronaut')}><Helmet />{t.path}{@render arrow()}</a></div>
        <div class="catalogue-toolbar"><div class="group-tabs" role="group" aria-label={t.path}>{#each ['kubestronaut', 'golden'] as id}<button aria-pressed={group === id} onclick={() => group = id}>{id === 'golden' ? 'Golden Kubestronaut' : 'Kubestronaut'}</button>{/each}</div><label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><span class="vh">{t.search}</span><input type="search" bind:value={query} placeholder={t.placeholder}></label></div>
        <div class="filter-row"><div class="filters" role="group" aria-label={lang === 'pt' ? 'Formato' : 'Format'}>{#each [['all', t.all], ['choice', t.choice], ['hands', t.hands]] as [id, label]}<button aria-pressed={filter === id} onclick={() => filter = id}>{label}</button>{/each}</div><span class="result-count" role="status">{visible.length} {t.results}</span></div>
        {#if !visible.length}<div class="empty-state"><p>{t.empty}</p><button onclick={() => { query = ''; filter = 'all'; }}>{t.reset}</button></div>
        {:else}<div class="cert-grid">{#each visible as exam (exam.id)}
          <article class="cert-card" style:--container={examColour(exam.id)}>
            <div class="container-face"><span class="cert-id">{exam.name}</span><span class="container-mark" aria-hidden="true">SEA TRIALS / {String(exams.findIndex(item => item.id === exam.id) + 1).padStart(2, '0')}</span></div>
            <div class="cert-details">
            <div class="cert-top"><span class="content-state" class:reviewed={!exam.maturity && !exam.soon}><i></i>{status(exam)}</span></div>
            <h3>{exam.title}</h3><p class="cert-format"><svg viewBox="0 0 24 24" aria-hidden="true">{#if exam.lab}<path d="M3 5h18v14H3zM7 9l3 3-3 3m6 0h4"/>{:else}<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>{/if}</svg>{exam.lab ? t.hands : t.choice}</p>
            <div class="cert-bottom"><span>{exam.lab ? `${exam.tasks ?? 0} ${t.tasks}` : `${exam.bank ?? 0} ${t.questions} · ${exam.mocks ?? 0} ${t.mocks}`}</span>{#if !exam.soon}<a href={href(exam.id)} aria-label={`${t.open} ${exam.name}`}>{t.open}{@render arrow()}</a>{/if}</div>
            </div>
          </article>
        {/each}</div>{/if}
        <aside class="content-note"><span class="info-icon" aria-hidden="true">i</span><p><strong>{t.notice}.</strong> {t.noticep}</p></aside>
      </section>

      <section class="method" aria-labelledby="method-heading"><div class="section-heading"><div><p class="eyebrow">Sea Trials</p><h2 id="method-heading">{t.method}</h2><p>{t.methodp}</p></div></div><div class="method-grid">{#each t.steps as [number, title, description]}<article><span class="step-number">{number}</span><h3>{title}</h3><p>{description}</p></article>{/each}</div></section>

      <section aria-labelledby="tools-heading"><h2 id="tools-heading" class="tools-heading">{t.tools}</h2><div class="tool-grid"><a class="tool-card" href={href('map')}><span class="tool-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M12 3h8v8h-8zM3 22h8v8H3zM21 22h8v8h-8zM16 11v6M7 22v-5h18v5"/></svg></span><div><h3>{t.map}</h3><p>{t.mapp}</p><span class="tool-cta">{t.mapcta}{@render arrow()}</span></div></a><a class="tool-card" href={href('labs')}><span class="tool-icon terminal" aria-hidden="true">&gt;_</span><div><h3>{t.labtitle}</h3><p>{t.labp}</p><span class="tool-cta">{t.labcta}{@render arrow()}</span></div></a></div></section>
    </div>
</div>

<style>
  .shell{max-width:1200px;padding-inline:32px;margin-inline:auto}.preview-home a{color:inherit}.preview-home button,.preview-home input{font:inherit}
  .intro{display:grid;grid-template-columns:1.08fr 1fr;gap:54px;align-items:center;padding-block:38px 64px}.eyebrow{font-size:11px;font-weight:750;letter-spacing:.13em;text-transform:uppercase;margin:0 0 14px;color:var(--green)}.intro-copy .eyebrow{display:flex;align-items:center;gap:8px}.eyebrow>span{width:6px;height:6px;border-radius:50%;background:var(--green)}h1{font-size:clamp(42px,4.6vw,65px);letter-spacing:-.055em;line-height:1.08;font-weight:800;margin:0 0 23px;text-wrap:initial}h1 em{font-style:normal;color:var(--green)}.lead{font-size:17px;color:var(--muted);max-width:47ch;margin-bottom:25px}.actions{display:flex;align-items:center;gap:25px;flex-wrap:wrap}.primary,.secondary{display:inline-flex;justify-content:center;align-items:center;gap:16px;font-size:14px;font-weight:700;text-decoration:none;border-radius:8px;min-height:48px;padding:12px 18px}.primary{background:var(--green);color:var(--ongreen)!important;border:1px solid var(--green)}.primary:hover{filter:brightness(.92)}.text-link{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-size:13px;font-weight:700;text-decoration:none}.text-link:hover{text-decoration:underline;text-underline-offset:4px}.arrow{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.6;flex:none}.assurances{list-style:none;display:flex;gap:22px;padding:0;margin:22px 0 0;font-size:11px;color:var(--muted)}.assurances li{margin:0;display:flex;gap:6px;align-items:center}.assurances span{color:var(--green);font-weight:800}
  .voyage-card{border:1px solid var(--border);background:var(--tint);border-radius:16px;overflow:hidden;position:relative}.voyage-heading{display:flex;align-items:center;gap:13px;padding:24px 25px 0}.compass{border:1px solid var(--border);display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;font-size:28px;color:var(--green)}.voyage-heading h2{font-size:15px;margin:0 0 2px;letter-spacing:-.02em}.voyage-heading p{font-size:12px;color:var(--muted);margin:0}.illustration{padding:0 8px}.illustration svg{display:block;width:100%}.voyage-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px 12px;padding:12px 24px 17px}.voyage-foot p{font-size:10px;color:var(--muted);margin:0}.voyage-foot a{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;text-decoration:none;min-height:32px}.voyage-foot a:hover{text-decoration:underline}
  .content{display:grid;gap:65px;padding-bottom:72px}.start-card{scroll-margin-top:24px;display:flex;gap:23px;align-items:center;border:1px solid var(--border);border-radius:12px;padding:26px 30px;background:var(--surface);box-shadow:0 3px 0 light-dark(#e8ede6,#0b1822)}.start-icon{display:grid;place-items:center;width:54px;height:54px;flex:none;border-radius:12px;background:var(--tint);color:var(--green);font-size:32px}.start-icon :global(svg){width:29px;height:29px}.start-copy{flex:1}.start-copy .eyebrow{font-size:10px;margin-bottom:5px}h2{font-size:29px;letter-spacing:-.035em;line-height:1.2}.start-copy h2{font-size:23px;margin:0 0 5px}.start-copy>p:last-of-type{font-size:13px;max-width:72ch;color:var(--muted);margin:0}.secondary{border:1px solid var(--border);background:var(--surface);white-space:nowrap}.secondary:hover{border-color:var(--green);background:var(--tint)}.saved-list{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.saved-list a{padding:9px 14px;background:var(--tint);border:1px solid var(--border);border-radius:8px;text-decoration:none}.saved-list a:hover{border-color:var(--green)}.saved-list b{display:block;font-size:14px}.saved-list small{font-size:11px;color:var(--muted)}
  #certifications{scroll-margin-top:24px}.section-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:25px}.section-heading .eyebrow{margin-bottom:9px}.section-heading h2{margin:0 0 9px}.section-heading p:not(.eyebrow){color:var(--muted);font-size:14px;margin:0}.path-link{white-space:nowrap;color:var(--green)!important;font-size:12px}.path-link :global(.helmet){width:19px;height:19px}.catalogue-toolbar{display:flex;align-items:center;justify-content:space-between;gap:20px;padding-bottom:18px;border-bottom:1px solid var(--border)}.group-tabs{display:flex;gap:3px;padding:4px;background:var(--tint);border-radius:9px}.group-tabs button{border:0;background:none;min-height:40px;padding:8px 14px;font-size:12px;border-radius:6px;color:var(--muted)}.group-tabs button[aria-pressed=true]{background:var(--surface);color:var(--text);box-shadow:0 1px 4px #00000010}.search{display:flex;align-items:center;gap:8px;border:1px solid var(--border);border-radius:8px;background:var(--surface);padding:0 12px;min-height:44px;width:330px}.search svg{width:18px;height:18px;flex:none;fill:none;stroke:var(--muted);stroke-width:1.7}.search input{background:none;color:var(--text);border:0;min-width:0;width:100%;height:42px;font-size:12px}.search input::placeholder{color:var(--muted)}.search:focus-within{outline:2px solid var(--green);outline-offset:2px}.search input:focus-visible{outline:0}.filter-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-block:16px}.filters{display:flex;gap:5px}.filters button{min-height:36px;border:1px solid transparent;background:none;color:var(--muted);border-radius:20px;padding:5px 13px;font-size:11px}.filters button[aria-pressed=true]{border-color:var(--border);background:var(--surface);color:var(--text)}.result-count{font-size:11px;color:var(--muted)}
  .cert-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
  .cert-card{position:relative;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--border);border-radius:12px;overflow:hidden;transition:border-color .15s,transform .15s}
  .cert-card:has(a:hover){border-color:var(--green);transform:translateY(-3px)}
  .cert-bottom a::after{content:'';position:absolute;inset:0;z-index:1}
  .cert-card:has(a:focus-visible){outline:3px solid var(--act);outline-offset:4px}
  .container-face{position:relative;display:flex;flex-direction:column;justify-content:end;gap:5px;min-height:128px;padding:20px 22px 15px;color:#0b1d3c;background:repeating-linear-gradient(90deg,#0b1d3c20 0 3px,#ffffff0d 3px 5px,transparent 5px 18px),var(--container);border-block:5px solid #0b1d3c22;box-shadow:inset 0 1px #ffffff55,inset 0 -1px #0b1d3c30}
  .container-face::before,.container-face::after{content:'';position:absolute;top:8px;bottom:8px;width:5px;border-radius:2px;background:#0b1d3c2b;box-shadow:1px 0 #ffffff55}
  .container-face::before{left:7px}.container-face::after{right:7px}
  .cert-id{font-size:49px;font-weight:850;line-height:1;letter-spacing:-.035em}
  .container-mark{font-size:9px;font-weight:750;letter-spacing:.16em}
  .cert-details{display:flex;flex-direction:column;flex:1;padding:18px 20px 0}
  .cert-top{display:flex;align-items:center;gap:8px;margin-bottom:12px}
  .content-state{display:inline-flex;gap:6px;align-items:center;font-size:11px;font-weight:650;color:light-dark(#795619,#efc477)}
  .content-state i{width:6px;height:6px;background:currentColor;border-radius:50%;flex:none}.content-state.reviewed{color:light-dark(#096948,#69dfb5)}
  .cert-card h3{font-size:17px;line-height:1.4;font-weight:700;letter-spacing:-.015em;margin:0 0 11px;min-height:2.8em;max-width:27ch}
  .cert-format{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted);margin:0 0 20px}.cert-format svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6}
  .cert-bottom{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid var(--border);padding:4px 0;margin-top:auto;font-size:11px;color:var(--muted)}.cert-bottom a{display:flex;align-items:center;gap:5px;min-height:44px;font-size:12px;font-weight:750;text-decoration:none;color:var(--green)}.cert-bottom a:hover{text-decoration:underline}.cert-bottom .arrow{width:16px}
  .content-note{display:flex;gap:9px;align-items:start;margin-top:18px;font-size:11px;color:var(--muted)}.content-note p{max-width:none;margin:0}.info-icon{display:grid;place-items:center;font:700 10px Georgia,serif;flex:none;border:1px solid currentColor;border-radius:50%;width:14px;height:14px;margin-top:2px}.empty-state{padding:35px;text-align:center;background:var(--tint);border-radius:10px}.empty-state p{margin-inline:auto}.empty-state button{color:var(--text);background:var(--surface);border-color:var(--border)}
  .method{border-top:1px solid var(--border);padding-top:45px}.method-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:48px;margin-top:30px}.step-number{font-size:12px;color:var(--green);font-weight:750;border:1px solid var(--border);width:33px;height:33px;display:grid;place-items:center;border-radius:50%;margin-bottom:15px}.method-grid h3,.tool-card h3{font-size:18px;letter-spacing:-.025em;margin:0 0 8px}.method-grid p{font-size:13px;color:var(--muted);margin:0;max-width:34ch}.tools-heading{font-size:22px;margin-bottom:21px}.tool-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.tool-card{display:flex;align-items:start;gap:18px;background:var(--tint);border:1px solid var(--border);border-radius:12px;padding:26px;text-decoration:none}.tool-card:hover{border-color:var(--green)}.tool-icon{display:grid;place-items:center;border:1px solid var(--border);background:var(--surface);border-radius:10px;width:48px;height:48px;flex:none;color:var(--green)}.tool-icon svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:1.5}.terminal{font:600 19px monospace}.tool-card p{font-size:13px;color:var(--muted);margin:0 0 15px;max-width:40ch}.tool-cta{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:750;color:var(--green)}
  .voyage-card{background:linear-gradient(160deg,light-dark(#78c8ff,#142c51),light-dark(#d8f3ff,#294e7e) 72%);border-color:light-dark(#82c3ed,#41658c)}
  .voyage-heading p,.voyage-foot p{color:var(--text)}
  .compass{background:light-dark(#ffffff8c,#132b4bb3);border-color:light-dark(#ffffffb3,#41658c)}
  .voyage-foot{border-top:1px solid light-dark(#82c3ed,#41658c);background:light-dark(#ffffff66,#0c234470)}
  .start-card{border-left:5px solid var(--p1);box-shadow:0 3px 0 light-dark(#dbeafb,#0a1425)}
  .start-icon{background:light-dark(#fff0bc,#4b3c18);color:light-dark(#694b00,#ffda70)}
  .group-tabs button[aria-pressed=true]{background:var(--green);color:var(--ongreen)}
  .step-number{background:var(--tint);border-color:var(--border)}
  @media(min-width:1500px){.intro{padding-block:60px 80px}}
  @media(max-width:1050px){.intro{gap:28px}h1{font-size:48px}.actions{gap:14px}.voyage-heading{padding:20px 18px 0}.voyage-foot{padding-inline:18px}.cert-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.section-heading{align-items:start}.path-link{white-space:normal;max-width:190px}.start-card{padding:23px}.method-grid{gap:28px}}
  @media(max-width:759px){.shell{padding-inline:20px}.intro{grid-template-columns:1fr;padding-block:32px;gap:28px}h1{font-size:clamp(39px,8vw,58px);margin-bottom:18px}.lead{font-size:16px;max-width:55ch}.eyebrow{font-size:10px}.assurances{font-size:10px;margin-top:18px}.voyage-card{max-width:560px;width:100%;margin-inline:auto}.voyage-heading{padding-top:17px}.voyage-heading h2{font-size:14px}.voyage-heading p{font-size:11px}.compass{width:34px;height:34px}.illustration{max-width:430px;margin:auto;width:100%}.voyage-foot{padding-block:0 12px}.content{gap:44px;padding-bottom:44px}.start-card{align-items:flex-start;flex-wrap:wrap;gap:14px;padding:21px}.start-icon{width:42px;height:42px}.start-copy{flex:1 1 calc(100% - 60px)}.start-copy h2{font-size:21px}.start-copy>p:last-of-type{font-size:12px}.start-card>.secondary{margin-left:56px;min-height:44px;font-size:12px}h2{font-size:26px}.section-heading{flex-direction:column;gap:8px;margin-bottom:18px}.path-link{max-width:none}.catalogue-toolbar{flex-direction:column;align-items:stretch;gap:13px;padding-bottom:12px}.group-tabs{align-self:start}.search{width:100%}.search input{font-size:16px}.search input::placeholder{font-size:12px}.result-count{font-size:10px;white-space:nowrap}.filters{gap:0}.filters button{padding-inline:10px;font-size:10px;min-height:44px}.filter-row{gap:5px;padding-block:7px}.cert-grid{gap:12px}.cert-card{padding:16px 16px 0}.cert-top{flex-wrap:wrap;gap:8px;margin-bottom:13px}.content-state{font-size:9px}.cert-card h3{font-size:15px}.cert-bottom{flex-wrap:wrap;padding-top:10px;gap:0}.cert-bottom a{margin-left:auto}.content-note{font-size:10px}.method{padding-top:30px}.method-grid{grid-template-columns:1fr;gap:25px;margin-top:24px}.method-grid article{display:grid;grid-template-columns:35px 1fr;gap:0 15px}.step-number{grid-row:1/3;margin:0}.method-grid h3{font-size:17px;margin-bottom:5px}.method-grid p{max-width:none;font-size:13px}.tool-grid{grid-template-columns:1fr;gap:12px}.tool-card{padding:20px}.tool-card h3{font-size:17px}}
  @media(max-width:420px){.cert-grid{grid-template-columns:1fr}.cert-top{flex-wrap:nowrap}.cert-card h3{min-height:0;max-width:none;font-size:16px}.cert-bottom{flex-wrap:nowrap;padding-top:4px}.voyage-foot p{font-size:9px}.voyage-foot a{font-size:10px}.actions{gap:10px 18px}.primary{font-size:13px;padding-inline:14px}.text-link{font-size:12px}.result-count{font-size:9px}}
  @media(max-width:759px){.cert-card{padding:0}.container-face{min-height:112px}.cert-details{padding-inline:18px}}
  @media(max-width:599px){
    .cert-grid{grid-template-columns:minmax(0,1fr)}
    .cert-top{flex-wrap:nowrap}
    .cert-card h3{font-size:17px;min-height:0;max-width:none}
    .content-state,.cert-format,.cert-bottom,.cert-bottom a{font-size:13px}
    .group-tabs{display:flex;width:100%}
    .group-tabs button{flex:1;min-height:44px;padding-inline:8px;font-size:13px}
    .filters{flex-wrap:wrap}
    .filters button{font-size:12px;padding-inline:10px}
    .result-count{font-size:11px}
    .filter-row{align-items:flex-start;flex-direction:column;gap:4px;padding-block:10px}
    .lead{font-size:17px}
    .assurances{font-size:12px;gap:10px 18px;flex-wrap:wrap}
    .voyage-foot{gap:6px;padding-block:10px}
    .voyage-foot p{font-size:12px}
    .voyage-foot a{font-size:13px;min-height:44px}
    .start-card{display:block;padding:20px}
    .start-icon{margin-bottom:14px}
    .start-copy>p:last-of-type{font-size:15px}
    .start-card>.secondary{display:flex;margin:18px 0 0;font-size:14px}
    .content-note{font-size:13px}
    .saved-list{flex-direction:column}
    .saved-list small{font-size:13px}
  }
</style>
