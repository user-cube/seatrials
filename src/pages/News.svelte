<script lang="ts">
  import Banner from '../components/SiteBanner.svelte';
  import { LAB, REPO } from '../config';
  import { app } from '../lib/app.svelte';
  import { examColour } from '../lib/exam-colours';
  import { NEWS } from '../lib/news';

  const day = $derived(new Intl.DateTimeFormat(app.settings.lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
  const days = [...new Set(NEWS.map(entry => entry.date))];
  const examOf = (id?: string) => app.exams.find(exam => exam.id === id);
  const colourOf = (id?: string) => id ? examColour(id) : undefined;
</script>

<div id="news"><Banner title={app.t.newsh} text={app.t.newsp} scene="news" />
  <div class="wrap page">
    <section>
      <ol class="route log">
        {#each days as date (date)}
          <li><h2><time datetime={date}>{day.format(new Date(date))}</time></h2>
            {#each NEWS.filter(entry => entry.date === date) as entry (entry)}
              {@const [title, text] = entry.text[app.settings.lang]}
              <div class="entry" style:--c={colourOf(entry.exam)}>
                {#if entry.exam}<b class="exam">{examOf(entry.exam)?.name}</b>{/if}
                <h3><a href={app.address(entry.page, entry.exam)}>{title}</a></h3><p>{text}</p>
              </div>
            {/each}
          </li>
        {/each}
      </ol>
      {#if REPO}<p class="soft">{app.t.newsall} <a href="{REPO}/releases">{app.t.newssite}</a> · <a href="{LAB}/releases">{app.t.newslab}</a></p>{/if}
    </section>
  </div>
</div>
