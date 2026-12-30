<script lang="ts">
  import Banner from '../components/SiteBanner.svelte';
  import Format from '../components/Format.svelte';
  import Helmet from '../components/Helmet.svelte';
  import { app } from '../lib/app.svelte';
  import { examColour } from '../lib/exam-colours';
  import { BUNDLE, BUNDLES, golden, LATER, REQUIRED } from '../lib/titles';

  const boxes = app.exams.map(exam => ({ exam, colour: examColour(exam.id) })).filter(({ exam }) => REQUIRED.includes(exam.id));
  /** The page of an exam here, when this site has it, or the official one. */
  const home = ({ name, link }: { name: string; link: string }) => app.exams.some(({ id, soon }) => id === name.toLowerCase() && !soon) ? app.address('home', name.toLowerCase()) : link;
  const total = boxes.reduce((sum, { exam }) => sum + exam.price, 0), goldenTotal = golden.reduce((sum, exam) => sum + exam.price, total);
  const time = (minutes: number) => `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60}` : ''}`;
</script>

{#snippet prices(title: string, alone: number, [bundle, sale]: number[])}
  <h4>{title}</h4>
  <dl class="prices">
    <div><dt>{app.t.buyone}</dt><dd>{app.t.price(alone)}</dd></div>
    <div><dt>{app.t.buyall}</dt><dd>{app.t.price(bundle)}</dd></div>
    <div class="sale"><dt>{app.t.buysale}</dt><dd>{app.t.price(sale)}</dd></div>
  </dl>
{/snippet}

<div id="kubestronaut"><Banner title={app.t.kubeh} text={app.t.kubep} scene="kubestronaut" />
  <div class="wrap page">
    <section>
      <div class="titles">
        <div class="title">
          <h2><Helmet /> Kubestronaut</h2><p>{app.t.kubeall}</p>
          <div class="stack">
            {#each boxes as { exam, colour } (exam.id)}
              <a class="box" class:later={exam.id === LATER} href={app.address('home', exam.id)} style:--c={colour}><b>{exam.name}</b>{#if exam.id === LATER}<small>{app.t.kubelater}</small>{/if}</a>
            {/each}
          </div>
        </div>
        <div class="title golden">
          <h2><Helmet /> Golden Kubestronaut</h2><p>{app.t.goldp}</p>
          <div class="stack">
            {#each golden as exam (exam.name)}<a class="box" href={home(exam)} style:--c={examColour(exam.name.toLowerCase())}><b>{exam.name}</b><small>{exam.subject}</small></a>{/each}
            <span class="box base"><b>Kubestronaut</b></span>
          </div>
        </div>
      </div>
      <p><a class="own-path" href={app.address('path')}>{app.path.exams.length ? app.t.npath : app.t.pathbuild}</a></p>
    </section>

    <section id="compare"><h2>{app.t.comph}</h2>
      <div class="sides">
        <div>
          <h3><Helmet /> Kubestronaut</h3>
          <table class="compare">
            <thead><tr>{#each app.t.compcols as name (name)}<th scope="col">{name}</th>{/each}</tr></thead>
            <tbody>
              {#each boxes as { exam, colour } (exam.id)}
                <tr style:--c={colour}>
                  <th scope="row"><a href={app.address('exam', exam.id)}>{exam.name}</a>
                    <span class="how"><Format lab={exam.lab} />{#if exam.questions}<small>{app.t.compq(exam.questions)}</small>{:else if exam.id === 'cks'}<small>{app.t.compcks}</small>{/if}</span></th>
                  <td>{time(exam.minutes)}</td><td>{exam.pass}%</td><td>{app.t.price(exam.price)}</td>
                </tr>
              {/each}
            </tbody>
          </table>
          {@render prices(app.t.buyh, total, BUNDLE.kubestronaut)}
        </div>
        <div>
          <h3><Helmet /> {app.t.goldadds}</h3>
          <table class="compare gold">
            <thead><tr>{#each app.t.compcols.filter((_, i) => i !== 2) as name (name)}<th scope="col">{name}</th>{/each}</tr></thead>
            <tbody>
              {#each golden as exam (exam.name)}
                <tr><th scope="row"><a href={exam.link}>{exam.name}</a> <small>{exam.subject}</small> <Format lab={exam.handsOn} /></th><td>{time(exam.minutes)}</td><td>{app.t.price(exam.price)}</td></tr>
              {/each}
            </tbody>
          </table>
          {@render prices(app.t.buygold(boxes.length + golden.length), goldenTotal, BUNDLE.golden)}
        </div>
      </div>
      <p>{app.t.buytip}</p>
      <p class="soft">{app.t.buynote} <a href={BUNDLES}>{app.t.buylink}</a></p>
    </section>

    <section><h2>{app.t.lasth}</h2>
      <div class="lasts">
        {#each app.t.last as [name, text] (name)}<div><b>{name}</b><p>{text}</p></div>{/each}
      </div>
    </section>

    <section><h2>{app.t.steph}</h2>
      <ol class="route steps">
        {#each app.t.steps as [name, text] (name)}<li><b>{name}</b><span>{text}</span></li>{/each}
      </ol>
    </section>

    <section><h2>{app.t.gainh}</h2>
      <div class="gains">
        <div><h3>Kubestronaut</h3><ul>{#each app.t.gains as gain (gain)}<li>{gain}</li>{/each}</ul></div>
        <div class="more"><h3>Golden Kubestronaut</h3><ul>{#each app.t.goldgains as gain (gain)}<li>{gain}</li>{/each}</ul></div>
      </div>
      <p class="soft">{app.t.gainnote}</p>
      <p class="row"><a href="https://www.cncf.io/training/kubestronaut/">{app.t.kubelink}</a> <a href="https://www.cncf.io/training/kubestronaut/kubestronaut-faq/">{app.t.kubefaq}</a></p>
    </section>
  </div>
</div>
