<script lang="ts">
  import Banner from '../components/ExamBanner.svelte';
  import OpenDocs from '../components/OpenDocs.svelte';
  import { app } from '../lib/app.svelte';
  import { topicName } from '../lib/util';
</script>

<div id="exam"><Banner title={app.t.examh} text={app.t.examp(app.current.name)} />
  <div class="wrap page">
    <section><div id="facts">{#each app.t.facts as [value, text]}<div><b>{value}</b><span>{text}</span></div>{/each}</div></section>
    <section id="open"><h2>{app.t.openh}</h2>{#if app.current.docs}<p>{app.t.openp}</p><OpenDocs /><p class="soft">{app.t.opennote}</p>{:else}<p>{app.current.offline ? app.t.openman : app.t.opennone}</p>{/if}</section>
    <section><h2>{app.t.domh}</h2><div id="dom">
      {#each app.current.domains as d (d.id)}<div style:--c={app.colourOf(d.id)}><span class="lid">{d.weight}%</span><h3>{d.name}</h3><p>{#each d.topics as topic, i}{#if i}<br>{/if}{topicName(topic)}{/each}</p></div>{/each}
    </div></section>
    <section><h2>{app.t.rulesh}</h2><div id="rules">{#each app.t.rules as [title, items]}<div><h3>{title}</h3><ul>{#each items as item}<li>{item}</li>{/each}</ul></div>{/each}</div></section>
    <section><h2>{app.t.linksh}</h2><ul id="links">{#each app.t.links as [name, url]}<li><a href={url}>{name}</a></li>{/each}</ul><p class="soft">{app.t.checked}</p></section>
  </div>
</div>
