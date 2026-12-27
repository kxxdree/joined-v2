<script setup lang="ts">
import { useImageAssetResolver } from "../lib/media";

const resolveImageAsset = useImageAssetResolver();
const props = withDefaults(defineProps<{ src: string; alt?: string }>(), { alt: "" });
const failed = ref(false);
const img = ref<HTMLImageElement>();

watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);

onMounted(() => {
  if (img.value?.complete && img.value.naturalWidth === 0) failed.value = true;
});
</script>

<template>
  <div class="relative overflow-hidden bg-linear-to-br from-accent-hover via-[#d9501c] to-[#453027]">
    <img
      v-if="!failed"
      ref="img"
      :src="resolveImageAsset(src)"
      :alt="alt"
      loading="lazy"
      class="absolute inset-0 h-full w-full object-cover text-transparent"
      @error="failed = true"
    />
    <div class="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.14),transparent_35%)]" />
    <slot />
  </div>
</template>
