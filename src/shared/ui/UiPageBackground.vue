<script setup lang="ts">
import backgroundImage from "@shared/assets/images/background-texture.jpg";
import { useImageAssetUrl } from "@shared/lib";

const background = useImageAssetUrl(backgroundImage);
</script>

<template>
  <div class="pointer-events-none fixed inset-0 -z-20 overflow-hidden bg-(image:--glass-ambient)" aria-hidden="true">
    <img :src="background" alt="" decoding="async" class="page-texture absolute inset-0 h-full w-full object-cover opacity-20" />
  </div>
</template>

<style scoped>
@media (orientation: landscape) {
  .page-texture {
    inset: 50% auto auto 50%;
    width: 100dvh;
    height: 100vw;
    max-width: none;
    transform: translate(-50%, -50%) rotate(90deg);
  }
}
</style>
