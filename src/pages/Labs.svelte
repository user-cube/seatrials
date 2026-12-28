<script lang="ts">
  // The open labs of the seatrials tool: choose the machines, see them, and copy the command that makes them.
  import Banner from '../components/SiteBanner.svelte';
  import CodeBlock from '../components/CodeBlock.svelte';
  import { LAB } from '../config';
  import { app } from '../lib/app.svelte';
  import { openLab, SETS, TOOLS, VERSIONS, WORKERS, type Tool } from '../lib/openlab';

  let masters = $state(1), workers = $state(1), empty = $state(false), version = $state(VERSIONS[0]), set = $state(''), own = $state<Tool[]>([]);
  const OWN = 'own', all = Object.keys(TOOLS) as Tool[], choices = ['', OWN, ...Object.keys(SETS)];
  const tools = $derived(set === OWN ? all.filter(id => own.includes(id)) : (SETS[set] ?? []));
  const lab = $derived(openLab(masters, workers, empty, set === OWN ? tools.join() : set, version));
  /** The own choice starts with the tools that were on screen. */
  function choose(id: string) { if (id === OWN && set !== OWN) own = [...tools]; set = id; }
  const toggle = (id: Tool) => { own = own.includes(id) ? own.filter(x => x !== id) : [...own, id]; };
  const copy = {
    en: {
      setup: 'Before you start', configure: '1. Configure your lab', configurep: 'Choose the machines and what to install. Nothing starts in your browser.',
      topology: 'Your machines', topologyp: 'A preview of what the command will create on your computer.',
      launch: '2. Start it on your computer', launchp: 'Copy this command and run it in your terminal. It updates as you change the options.',
      mode: 'How do you want to start?', readyp: 'Kubernetes is installed for you.', emptyp: 'Bare machines: install the cluster yourself.',
      machines: 'Machines', memory: 'Memory · up to', tools: 'Included tools', noTools: 'No extra tools selected.', bare: 'Kubernetes and extra tools are not installed in this mode.',
      preset: 'Choose tools by certification, or pick your own.', balance: 'A load balancer is added automatically when you choose more than one master.',
      next: '3. Use, save and experiment', nextp: 'Once the lab is running, use these commands to explore it and keep your work.',
    },
    pt: {
      setup: 'Antes de começares', configure: '1. Configura o teu lab', configurep: 'Escolhe as máquinas e o que instalar. Nada arranca no navegador.',
      topology: 'As tuas máquinas', topologyp: 'Uma pré-visualização do que o comando vai criar no teu computador.',
      launch: '2. Arranca no teu computador', launchp: 'Copia este comando e corre-o no terminal. Atualiza-se à medida que alteras as opções.',
      mode: 'Como queres começar?', readyp: 'A ferramenta instala o Kubernetes automaticamente.', emptyp: 'Máquinas vazias: instala tu o cluster.',
      machines: 'Máquinas', memory: 'Memória · até', tools: 'Ferramentas incluídas', noTools: 'Sem ferramentas extra selecionadas.', bare: 'Neste modo, o Kubernetes e as ferramentas extra não são instalados.',
      preset: 'Escolhe as ferramentas por certificação ou faz a tua seleção.', balance: 'É acrescentado um load balancer automaticamente quando escolhes mais de um master.',
      next: '3. Usa, guarda e experimenta', nextp: 'Depois de o lab arrancar, usa estes comandos para o explorar e guardar o teu trabalho.',
    },
  };
  const ui = $derived(copy[app.settings.lang]);
</script>

{#snippet box(name: string, kind: string)}
  <li class={['vm', kind, { bare: empty }]}><b>{name}</b><small>{app.t.olkind[kind as 'lb' | 'cp' | 'w']}</small></li>
{/snippet}

<div id="labs"><Banner title={app.t.olh} text={app.t.olp} scene="labs" />
  <div class="wrap page">
    <details class="lab-setup"><summary>{ui.setup}: {app.t.labinstall}</summary><div class="lab-setup-body"><p>{app.t.olneed}</p><CodeBlock text="brew install user-cube/tap/seatrials" /><a href={LAB}>{app.t.labrepo}</a></div></details>
    <section id="shape">
      <div class="lab-section-heading"><h2>{ui.configure}</h2><p>{ui.configurep}</p></div>
      <div class="lab-builder">
      <div class="lab-options">
        <div class="lab-mode"><h3 id="l-c">{ui.mode}</h3><div class="seg" role="group" aria-labelledby="l-c"><button aria-pressed={!empty} onclick={() => (empty = false)}>{app.t.olready}</button><button aria-pressed={empty} onclick={() => (empty = true)}>{app.t.olempty}</button></div><p>{empty ? ui.emptyp : ui.readyp}</p></div>
      <div class="pick">
        <div><h2 id="l-m">{app.t.olmasters}</h2><div class="seg" role="group" aria-labelledby="l-m">{#each [1, 3, 5] as n (n)}<button aria-pressed={masters === n} onclick={() => (masters = n)}>{n}</button>{/each}</div></div>
        <div><h2 id="l-w">{app.t.olworkers}</h2><div class="seg count" role="group" aria-labelledby="l-w">
          <button aria-label={app.t.olless} disabled={!workers} onclick={() => workers--}>−</button><output>{workers}</output><button aria-label={app.t.olmore} disabled={workers === WORKERS} onclick={() => workers++}>+</button>
        </div></div>
        <div><h2 id="l-v">{app.t.olversion}</h2><div class="seg" role="group" aria-labelledby="l-v">{#each VERSIONS as v (v)}<button aria-pressed={!empty && version === v} disabled={empty} onclick={() => (version = v)}>{v}</button>{/each}</div></div>
        <div class="lab-tool-options"><h2 id="l-t">{app.t.oltools}</h2><p>{ui.preset}</p><div class="seg" role="group" aria-labelledby="l-t">{#each choices as id (id)}<button aria-pressed={!empty && set === id} disabled={empty} onclick={() => choose(id)}>{id === OWN ? app.t.olown : id ? id.toUpperCase() : app.t.olnone}</button>{/each}</div></div>
      </div>
      </div>
      <div class="lab-preview">
      <h3>{ui.topology}</h3><p class="lab-preview-intro">{ui.topologyp}</p>
      <dl class="lab-resources" aria-live="polite"><div><dt>{ui.machines}</dt><dd>{lab.machines}</dd></div><div><dt>{ui.memory}</dt><dd>{lab.memory} <small>GB</small></dd></div></dl>
      <div class="dock">
        {#if lab.balancer}<ul>{@render box('open-lb', 'lb')}</ul>{/if}
        <ul>{#each { length: masters } as _, i (i)}{@render box(`open-cp${i + 1}`, 'cp')}{/each}</ul>
        {#if workers}<ul>{#each { length: workers } as _, i (i)}{@render box(`open-w${i + 1}`, 'w')}{/each}</ul>{/if}
      </div>
      {#if lab.balancer}<p class="lab-balance-note">{ui.balance}</p>{/if}
      <div class="lab-included"><h3>{ui.tools}</h3>
        {#if empty}<p>{ui.bare}</p>
        {:else if set === OWN}<div class="has" role="group" aria-label={app.t.olown}>{#each all as id (id)}<button aria-pressed={own.includes(id)} onclick={() => toggle(id)}>{TOOLS[id]}</button>{/each}</div>
        {:else if set}<ul class="has" aria-label={app.t.oltools}>{#each tools as id (id)}<li>{TOOLS[id]}</li>{/each}</ul>
        {:else}<p>{ui.noTools}</p>{/if}
      </div>
      </div>
      </div>
      <div class="lab-launch"><h2>{ui.launch}</h2><p>{ui.launchp}</p>
      <CodeBlock text={lab.command} />
      <p class="cost">{app.t.olcost(lab.machines, lab.memory)} {empty ? app.t.olnoteempty : workers ? '' : app.t.olnoteone}</p>
      </div>
    </section>

    <section class="lab-after"><h2>{ui.next}</h2><p>{ui.nextp}</p>
      <div class="lasts">{#each app.t.oldo as [name, command] (command)}<div><h3>{name}</h3><CodeBlock text={command} /></div>{/each}</div>
      <p class="soft">{app.t.olsafe}</p>
    </section>

    <section id="saves"><h2>{app.t.olsaves}</h2>
      <p>{app.t.olsavesp}</p>
      <div class="lasts two">{#each app.t.olsavedo as [name, command] (command)}<div><h3>{name}</h3><CodeBlock text={command} /></div>{/each}</div>
    </section>

    <section id="break"><h2>{app.t.olbreak}</h2>
      <p>{app.t.olbreakp}</p>
      <div class="lasts">{#each app.t.olbreakdo as [name, command] (command)}<div><h3>{name}</h3><CodeBlock text={command} /></div>{/each}</div>
    </section>

  </div>
</div>
