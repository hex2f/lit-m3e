<script lang="ts">
  import 'lit-m3e/app-bar';
  import 'lit-m3e/button';
  import 'lit-m3e/button-group';
  import 'lit-m3e/chip';
  import 'lit-m3e/icon';
  import 'lit-m3e/icon-button';
  import 'lit-m3e/search-bar';
  import 'lit-m3e/shape';
  import 'lit-m3e/tooltip';
  import { animateLayout, autoLayout } from 'lit-m3e/motion';
  import { tick } from 'svelte';
  import Detail from './Detail.svelte';
  import { PLANTS, TRAITS, type Plant, type Trait } from './plants.js';
  import PlantCard from './PlantCard.svelte';

  let view = $state<'grid' | 'list'>('grid');
  let query = $state('');
  let traits = $state<Trait[]>([]);
  let open = $state<Plant | null>(null);
  let mine = $state<string[]>(['aloe']);
  let stage: HTMLElement;

  const shown = $derived(
    PLANTS.filter(
      (plant) =>
        `${plant.name} ${plant.latin}`.toLowerCase().includes(query.trim().toLowerCase()) &&
        traits.every((trait) => plant.traits.includes(trait)),
    ),
  );

  /** Everything with a `data-layout-id` glides from where it was to where it is after the change. */
  function glide(change: () => void) {
    return animateLayout(
      stage,
      async () => {
        change();
        await tick();
      },
      { items: '[data-layout-id]' },
    );
  }

  function toggle<T>(list: T[], item: T) {
    return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
  }

  async function show(plant: Plant | null) {
    const from = open;
    void glide(() => (open = plant));
    await tick();
    // Where people were, for the keyboard and for screen readers.
    stage.querySelector<HTMLElement>(plant ? 'h2' : `m3e-card[data-layout-id="${from?.id}"]`)?.focus();
  }
</script>

<m3e-app-bar headline="Windowsill" size="medium">
  <m3e-button-group
    slot="trailing"
    variant="connected"
    selection="single"
    required
    aria-label="View"
    inert={!!open}
  >
    {#each [['grid', 'grid_view', 'Tiles'], ['list', 'view_agenda', 'List']] as const as [name, icon, label] (name)}
      <m3e-icon-button
        aria-label={label}
        variant="tonal"
        value={name}
        selected={view === name}
        onchange={() => glide(() => (view = name))}
      >
        <m3e-icon>{icon}</m3e-icon>
      </m3e-icon-button>
    {/each}
  </m3e-button-group>
</m3e-app-bar>

<main bind:this={stage}>
  {#if open}
    <Detail
      plant={open}
      mine={mine.includes(open.id)}
      onback={() => show(null)}
      ontoggle={() => (mine = toggle(mine, open!.id))}
    />
  {:else}
    <div class="filters">
      <m3e-search-bar
        label="Search plants"
        value={query}
        oninput={(event) => (query = event.currentTarget.value)}
      >
        <m3e-icon slot="leading">search</m3e-icon>
      </m3e-search-bar>
      <m3e-chip-set aria-label="Show only plants that" selection="multiple">
        {#each Object.entries(TRAITS) as [trait, { label, icon }] (trait)}
          <m3e-chip
            selected={traits.includes(trait as Trait)}
            onchange={() => (traits = toggle(traits, trait as Trait))}
          >
            <m3e-icon slot="icon">{icon}</m3e-icon>
            {label}
          </m3e-chip>
        {/each}
      </m3e-chip-set>
    </div>

    <!-- `autoLayout` moves the others when the filter adds or removes some. -->
    <div class="plants {view}" {@attach autoLayout}>
      {#each shown as plant (plant.id)}
        <PlantCard {plant} mine={mine.includes(plant.id)} onclick={() => show(plant)} />
      {:else}
        <p class="empty">Nothing grows here. Try fewer filters.</p>
      {/each}
    </div>
  {/if}
</main>

{#if mine.length && !open}
  <aside aria-label="On my windowsill">
    <ul {@attach autoLayout}>
      {#each PLANTS.filter((plant) => mine.includes(plant.id)) as plant (plant.id)}
        <li>
          <button id="mine-{plant.id}" aria-label={plant.name} onclick={() => show(plant)}>
            <m3e-shape name={plant.shape} hover="circle" class={plant.color}>
              <m3e-icon>{plant.icon}</m3e-icon>
            </m3e-shape>
          </button>
          <m3e-tooltip anchor="mine-{plant.id}">{plant.name}</m3e-tooltip>
        </li>
      {/each}
    </ul>
  </aside>
{/if}
