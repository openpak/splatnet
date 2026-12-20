<script setup lang="ts">
import { s1StageImage } from '~~/shared/stageArt';

const { t } = useI18n();
const { mapId, gameMode } = defineProps<{
	mapId: number;
	gameMode: string;
}>();
</script>

<template>
  <figure class="stage sel">
    <div class="stage-media">
      <img
        :src="s1StageImage(mapId)"
        :alt="t(`stages.${mapId}`)"
        loading="lazy"
      >
    </div>
    <figcaption>
      <strong>{{ t(`stages.${mapId}`) }}</strong>
      <span v-if="gameMode">{{ t(`modes.${gameMode}`) }}</span>
    </figcaption>
  </figure>
</template>
