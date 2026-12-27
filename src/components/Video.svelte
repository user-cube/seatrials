<script lang="ts">
  // A video without sound. Its captions go below the picture, because over it they would hide the keys of the tool.
  import { app } from '../lib/app.svelte';
  import type { Video } from '../lib/videos';

  let { video, label }: { video: Video; label: string } = $props();
  let caption = $state('');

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
  <video controls muted playsinline preload="none" width="1600" height="1120" src={video.src} poster={video.poster} aria-label={label}>
    {#key app.settings.lang}<track kind="captions" srclang={app.settings.lang} label={app.settings.lang === 'pt' ? 'Português' : 'English'} src={video.captions[app.settings.lang]} {@attach captions}>{/key}
  </video>
  <figcaption>{caption || app.t.videohint}</figcaption>
</figure>
