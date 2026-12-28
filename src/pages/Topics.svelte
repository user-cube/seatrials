<script lang="ts">
  import Banner from '../components/ExamBanner.svelte';
  import Paper from '../components/Paper.svelte';
  import { app } from '../lib/app.svelte';
  import { topicName } from '../lib/util';

  const due = $derived(app.mistakes.due), waiting = $derived(app.mistakes.waiting);
  const reviewed = $derived(app.ids.filter(id => app.bank[id].reviewedBy.length).length);
  const domains = $derived(app.current.domains.map(d => {
    const all = app.ids.filter(id => app.bank[id].set === 'practice' && app.bank[id].domain === d.id);
    const topics = d.topics.map(topic => { const ids = all.filter(id => app.bank[id].topic === topic); return { topic, ids, right: ids.filter(id => app.progress.answers[id]).length }; });
    return { ...d, total: all.length, topics: topics.filter(t => t.ids.length) };
  }));
</script>

<div id="topics"><Banner title={app.t.topich} text={app.t.topicp} />
  <div class="wrap page">
    <section>
      <div id="err"><div class="item"><div><b>{app.t.err}</b><small>{due.length ? app.t.errn(due.length) : waiting.length ? '' : app.t.err0} {waiting.length ? app.t.errwait(waiting.length) : ''}</small></div>
        <button data-go="err" class:go={due.length} disabled={!due.length} onclick={() => app.begin('err')}>{app.t.review}</button></div></div>
      <div id="topiclist">
        {#each domains as d (d.id)}
          <div style:--c={app.colourOf(d.id)}><h2>{d.name}</h2>
            {#each d.topics as { topic, ids, right } (topic)}
              <button class="topic" data-go={topic} onclick={() => app.begin(topic)}><b>{topicName(topic)}</b><small aria-label={app.t.topicn(right, ids.length)}>{right}/{ids.length}</small><span class="load" aria-hidden="true">{#each ids as id, i (id)}<i class:full={i < right}></i>{/each}</span></button>
            {/each}
            <button data-go={d.id} onclick={() => app.begin(d.id)}>{app.t.allof(d.total)}</button>
          </div>
        {/each}
      </div>
      <p class="soft" id="reviewed">{app.t.revcount(reviewed, app.ids.length)}</p>
    </section>
    <Paper />
  </div>
</div>
