<script setup lang="ts">
import { s1StageImage } from '~~/shared/stageArt';

const { id, gameMode, players, capacity, stages = [] } = defineProps<{
	id: string;
	gameMode: number;
	players: (string | null)[];
	capacity: number;
	stages?: Phase[];
}>();

const RANKED = 1;
const SQUAD = 4;

function isRanked(): boolean {
	return gameMode === RANKED || gameMode === SQUAD;
}

function getMaps(): string[] {
	if (![0, RANKED, SQUAD].includes(gameMode)) {
		return [];
	}
	const phase = stages?.[0];
	const maps: Stage[] | undefined = isRanked() ? phase?.GachiStages : phase?.RegularStages;
	return (maps ?? []).map(map => map.MapID.toString());
}

</script>

<template>
  <article class="card match sel">
    <div
      v-if="getMaps().length"
      class="art"
    >
      <img
        v-for="map in getMaps()"
        :key="map"
        :src="s1StageImage(map)"
        :alt="$t(`stages.${map}`)"
        loading="lazy"
      >
    </div>
    <div class="body">
      <h3>{{ $t('matches.gathering') }} #{{ id }}</h3>
      <p class="meta">
        <span
          v-if="[0,1,2,3,4,12].includes(gameMode)"
          class="badge"
        >{{ gameMode === 12 ? $t('fest.pick') : $t('games.' + gameMode) }}</span>
        <span class="badge">{{ players.length }} / {{ capacity }} {{ $t('page.players') }}</span>
      </p>
      <ul class="roster">
        <li
          v-for="(name, index) in players"
          :key="index"
        >
          {{ name || $t('live.unknown') }}
        </li>
      </ul>
    </div>
  </article>
</template>
