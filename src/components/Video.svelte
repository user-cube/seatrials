<script lang="ts">
  // A video without sound. Its captions go below the picture, because over it they would hide the keys of the tool.
  import { app } from '../lib/app.svelte';
  import type { Video } from '../lib/videos';

  /** "written": there is also a text with the same steps, to use when the video does not open. */
  let { video, label, written = false }: { video: Video; label: string; written?: boolean } = $props();
  let caption = $state('');
  let playing = $state(false);
  let failed = $state(false);
  const ui = $derived(app.settings.lang === 'pt'
    ? { video: 'Vídeo', playing: 'Em reprodução', paused: 'Em pausa', error: 'Não foi possível carregar o vídeo.', text: 'Podes continuar pela solução escrita.', captions: 'Legendas' }
    : { video: 'Video', playing: 'Playing', paused: 'Paused', error: 'The video could not be loaded.', text: 'You can still use the written solution.', captions: 'Captions' });

  function captions(el: HTMLTrackElement) {
    const player = el.parentElement as HTMLVideoElement, track = el.track;
    const read = () => { caption = (track.activeCues?.[0] as VTTCue | undefined)?.text ?? caption; };
    // In full screen there is nothing below the picture, so the player shows them.
    const show = () => { track.mode = document.fullscreenElement === player ? 'showing' : 'hidden'; };
    const phone = () => { track.mode = 'showing'; };
    caption = '';
    show();
    track.addEventListener('cuechange', read);
    document.addEventListener('fullscreenchange', show);
    player.addEventListener('webkitbeginfullscreen', phone);
    player.addEventListener('webkitendfullscreen', show);
    return () => {
      track.removeEventListener('cuechange', read);
      document.removeEventListener('fullscreenchange', show);
      player.removeEventListener('webkitbeginfullscreen', phone);
      player.removeEventListener('webkitendfullscreen', show);
    };
  }
</script>

<figure class="video">
  <div class="video-heading"><span class="video-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 6 9 6-9 6Z" /></svg></span><div><b>{label}</b><p>{app.t.videohint}</p></div><span class="video-state">{playing ? ui.playing : ui.video}</span></div>
  <video controls muted playsinline preload="none" width="1600" height="1120" src={video.src} poster={video.poster} aria-label={label} onplay={() => playing = true} onplaying={() => failed = false} onpause={() => playing = false} onended={() => playing = false} onerror={() => { failed = true; playing = false; }}>
    {#key app.settings.lang}<track kind="captions" srclang={app.settings.lang} label={app.settings.lang === 'pt' ? 'Português' : 'English'} src={video.captions[app.settings.lang]} {@attach captions}>{/key}
  </video>
  <figcaption><span class="caption-label">{ui.captions} · {app.settings.lang.toUpperCase()}</span><span>{failed ? `${ui.error}${written ? ` ${ui.text}` : ''}` : caption || app.t.videohint}</span></figcaption>
</figure>

<style>
  .video{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg);margin-block:20px 28px}
  .video-heading{display:flex;gap:12px;align-items:center;padding:16px 18px}
  .video-heading>div{flex:1}
  .video-heading b{display:block;font-size:15px;font-weight:700;line-height:1.45}
  .video-heading p{margin:4px 0 0;font-size:12px;color:var(--soft);line-height:1.5}
  .video-symbol{display:grid;place-items:center;flex:none;width:36px;height:36px;background:var(--up);color:var(--act);border-radius:50%}
  .video-symbol svg{width:20px;height:20px;fill:currentColor}
  .video-state{font-size:12px;color:var(--soft);flex:none}
  .video video{border-radius:0;background:#111a24;max-height:70dvh;object-fit:contain}
  .video figcaption{display:flex;flex-direction:column;gap:6px;border:0;border-top:1px solid var(--line);border-radius:0;text-align:left;min-height:88px;padding:14px 18px;font-size:15px;font-weight:500;line-height:1.6;background:var(--up)}
  .caption-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--soft)}
  @media(max-width:599px){.video-heading{padding:14px 12px;gap:10px}.video-state{display:none}.video-heading b{font-size:14px}.video figcaption{padding:12px;font-size:14px}.video-symbol{width:30px;height:30px}}
</style>
