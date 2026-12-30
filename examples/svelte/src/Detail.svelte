<script lang="ts">
  import 'lit-m3e/list';
  import 'lit-m3e/progress';
  import 'lit-m3e/slider';
  import { snackbar } from 'lit-m3e/snackbar';
  import { TRAITS, type Plant } from './plants.js';

  interface Props {
    plant: Plant;
    mine: boolean;
    onback: () => void;
    ontoggle: () => void;
  }
  let { plant, mine, onback, ontoggle }: Props = $props();

  // How long ago it was watered. The example starts somewhere in between.
  // svelte-ignore state_referenced_locally
  let days = $state(Math.round(plant.water * 0.6));
  const wet = $derived(Math.max(0, 1 - days / plant.water));

  function water() {
    const before = days;
    days = 0;
    snackbar(`Watered the ${plant.name.toLowerCase()}`, {
      action: 'Undo',
      onAction: () => (days = before),
    });
  }
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && !event.defaultPrevented && onback()} />

<article data-layout-id={plant.id}>
  <header>
    <m3e-icon-button aria-label="Back" onclick={onback}>
      <m3e-icon mirror>arrow_back</m3e-icon>
    </m3e-icon-button>
    <m3e-icon-button
      toggle
      variant="tonal"
      selected={mine}
      aria-label="On my windowsill"
      onchange={ontoggle}
    >
      <m3e-icon>favorite</m3e-icon>
    </m3e-icon-button>
  </header>

  <m3e-shape name={plant.shape} class={plant.color} data-layout-id="{plant.id}-picture">
    <m3e-icon>{plant.icon}</m3e-icon>
  </m3e-shape>
  <div class="text" data-layout-id="{plant.id}-text">
    <h2 tabindex="-1">{plant.name}</h2>
    <span>{plant.latin}</span>
  </div>

  <div class="more">
    <p>{plant.text}</p>
    <m3e-list variant="segmented" aria-label="Care">
      <m3e-list-item supporting-text="Every {plant.water} days">
        <m3e-icon slot="leading">water_drop</m3e-icon>
        Water
        <m3e-circular-progress slot="trailing" wavy label="Moisture" value={wet}>
        </m3e-circular-progress>
      </m3e-list-item>
      {#each plant.traits as trait (trait)}
        <m3e-list-item>
          <m3e-icon slot="leading">{TRAITS[trait].icon}</m3e-icon>
          {TRAITS[trait].label}
        </m3e-list-item>
      {/each}
    </m3e-list>
    <div class="slider">
      <span>Last watered {days === 0 ? 'today' : `${days} days ago`}</span>
      <m3e-slider
        aria-label="Days since it was watered"
        min={0}
        max={plant.water}
        value={days}
        oninput={(event) => (days = event.currentTarget.value)}
      ></m3e-slider>
    </div>
    <m3e-button size="m" shape="square" disabled={days === 0} onclick={water}>
      <m3e-icon slot="icon">water_drop</m3e-icon>
      Water now
    </m3e-button>
  </div>
</article>
