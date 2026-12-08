<script setup lang="ts">
import type { BusinessFeature } from '../model/landing'

defineProps<{ feature: BusinessFeature }>()
</script>

<template>
  <section class="feature" :aria-labelledby="`business-${feature.id}-title`">
    <div class="feature-intro">
      <div>
        <p class="feature-label">{{ feature.label }}</p>
        <h2 :id="`business-${feature.id}-title`">{{ feature.title }}</h2>
      </div>
      <p class="feature-details">{{ feature.description }}</p>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.feature {
  display: grid;
  gap: clamp(24px, 4vw, 56px);
  padding-block: clamp(52px, 8vw, 112px);
}

.feature + .feature {
  border-top: 1px solid var(--color-line);
}

.feature-intro {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 7vw, 110px);
}

.feature-label {
  margin-bottom: 12px;
  color: var(--color-accent-text);
  font-size: 0.875rem;
  font-weight: 650;
}

.feature-intro h2 {
  max-width: 17ch;
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 3.2vw, 3.8rem);
  font-weight: 750;
  line-height: 1.04;
  letter-spacing: -0.055em;
  text-wrap: balance;
}

.feature-details {
  max-width: 42ch;
  color: var(--color-muted);
  font-size: clamp(0.9375rem, 1.1vw, 1.125rem);
  line-height: 1.55;
}

@media (width < 44rem) {
  .feature-intro {
    grid-template-columns: 1fr;
    align-items: start;
    gap: 16px;
  }
}
</style>
