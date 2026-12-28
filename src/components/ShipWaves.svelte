<script lang="ts"></script>

<!-- Two repeating wave layers underneath the ship. No motion when reduced motion is requested. -->
<svg class="ship-waves" viewBox="0 0 600 44" preserveAspectRatio="none" aria-hidden="true" focusable="false">
  <g class="ship-wave-back">
    <path d="M0 16Q75 0 150 16T300 16T450 16T600 16T750 16T900 16T1050 16T1200 16V44H0Z" />
  </g>
  <g class="ship-wave-front">
    <path d="M0 28Q75 12 150 28T300 28T450 28T600 28T750 28T900 28T1050 28T1200 28V44H0Z" />
  </g>
</svg>

<style>
  .ship-waves{position:relative;display:block;width:100%;height:36px;margin-top:-13px;overflow:hidden;pointer-events:none}
  .ship-wave-back{fill:light-dark(#61afe6,#357db2);opacity:.6;animation:ship-swell-back 9s linear infinite}
  .ship-wave-front{fill:light-dark(#267fbf,#205c8e);opacity:.85;animation:ship-swell-front 7s linear infinite}
  @keyframes ship-swell-back{from{transform:translateX(0)}to{transform:translateX(-300px)}}
  @keyframes ship-swell-front{from{transform:translateX(-300px)}to{transform:translateX(0)}}
  @media(prefers-reduced-motion:reduce){.ship-wave-back,.ship-wave-front{animation:none}}
</style>
