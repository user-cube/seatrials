<script lang="ts">
  import Banner from '../components/Banner.svelte';
  import Helmet from '../components/Helmet.svelte';
  import { app, colour } from '../lib/app.svelte';
  import { BUNDLE, BUNDLE_SALE, BUNDLES, golden, LATER, REQUIRED } from '../lib/titles';

  const boxes = app.exams.map((exam, i) => ({ exam, colour: colour(i) })).filter(({ exam }) => REQUIRED.includes(exam.id));
  const total = boxes.reduce((sum, { exam }) => sum + exam.price, 0);
  const time = (minutes: number) => `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60}` : ''}`;
</script>

<div id="kubestronaut"><Banner title={app.t.kubeh} text={app.t.kubep} />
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
            {#each golden as [name, subject, link] (name)}<a class="box" href={link}><b>{name}</b><small>{subject}</small></a>{/each}
            <span class="box base"><b>Kubestronaut</b></span>
          </div>
        </div>
      </div>
    </section>

    <section id="compare"><h2>{app.t.comph}</h2>
      <table class="compare">
        <thead><tr>{#each app.t.compcols as name (name)}<th scope="col">{name}</th>{/each}</tr></thead>
        <tbody>
          {#each boxes as { exam, colour } (exam.id)}
            <tr style:--c={colour}>
              <th scope="row"><a href={app.address('exam', exam.id)}>{exam.name}</a><small>{exam.questions ? app.t.compq(exam.questions) : app.t.compl}{exam.id === 'cks' ? app.t.compcks : ''}</small></th>
              <td>{time(exam.minutes)}</td><td>{exam.pass}%</td><td>{app.t.price(exam.price)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      <h3>{app.t.buyh}</h3>
      <div class="lasts prices">
        <div><b>{app.t.price(total)}</b><p>{app.t.buyone}</p></div>
        <div><b>{app.t.price(BUNDLE)}</b><p>{app.t.buyall}</p></div>
        <div><b>{app.t.price(BUNDLE_SALE)}</b><p>{app.t.buysale}</p></div>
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
