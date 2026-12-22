<script lang="ts">
  import 'lit-m3e/card';
  import type { Plant } from './plants.js';

  interface Props {
    plant: Plant;
    mine: boolean;
    onclick: () => void;
  }
  let { plant, mine, onclick }: Props = $props();
</script>

<m3e-card variant="filled" interactive data-layout-id={plant.id} aria-label={plant.name} {onclick}>
  <div class="card">
  <m3e-shape name={plant.shape} class={plant.color} data-layout-id="{plant.id}-picture">
    <m3e-icon>{plant.icon}</m3e-icon>
  </m3e-shape>
  <div class="text" data-layout-id="{plant.id}-text">
    <strong>{plant.name}</strong>
    <span>{plant.latin}</span>
  </div>
  {#if mine}
    <m3e-icon filled class="mine">favorite</m3e-icon>
  {/if}
  </div>
</m3e-card>
