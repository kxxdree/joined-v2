<script setup lang="ts">
import { UiLogo } from '@shared/ui'
import { businessLanding } from '../model/landing'
</script>

<template>
  <main class="business-page" aria-labelledby="business-title">
    <section class="business-hero business-media">
      <img v-if="businessLanding.heroImage" :src="businessLanding.heroImage" class="business-image" alt="" fetchpriority="high" />
      <div class="business-identity">
        <UiLogo class="business-wordmark" />
        <h1 id="business-title" class="business-title">Заведениям</h1>
      </div>
    </section>

    <section class="business-about" aria-labelledby="business-about-title">
      <div class="business-about-heading">
        <h2 id="business-about-title">Для<br />заведений</h2>
        <p class="business-caption">Joined Business<br />Ваше место на Joined</p>
      </div>

      <div class="business-about-copy">
        <div class="business-copy-row">
          <span class="business-number" aria-hidden="true">01 —</span>
          <div>
            <p>Места, в которые хочется возвращаться.</p>
            <p>Joined объединяет заведения, живую музыку и людей. Здесь гости находят своё место, а заведения — свою аудиторию.</p>
            <p>Joined Business — отдельное пространство для владельцев заведений на платформе.</p>
          </div>
        </div>
        <div class="business-copy-row">
          <span class="business-number" aria-hidden="true">02 —</span>
          <div>
            <p>Ваше заведение. Ваша история.</p>
            <p>В будущем здесь можно будет зарегистрировать заведение, управлять его страницей и взаимодействовать с Joined.</p>
            <p>Начинаем с места для вашего бизнеса.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="business-registration business-media" aria-label="Регистрация заведения">
      <img v-if="businessLanding.registrationImage" :src="businessLanding.registrationImage" class="business-image" alt="" loading="lazy" decoding="async" />
      <div class="business-registration-content">
        <NuxtLink v-if="businessLanding.registrationTo" :to="businessLanding.registrationTo" class="btn-primary business-cta">
          Регистрация
        </NuxtLink>
        <button v-else type="button" class="btn-primary business-cta" disabled aria-describedby="business-registration-status">
          Регистрация
        </button>
        <p v-if="!businessLanding.registrationTo" id="business-registration-status" class="sr-only">Регистрация заведений скоро появится.</p>
      </div>
    </section>

    <footer class="business-footer">
      <UiLogo class="business-wordmark" />
    </footer>
  </main>
</template>

<style scoped>
.business-page {
  --business-black: #080808;
  width: 100%;
  max-width: 1800px;
  margin-inline: auto;
  overflow: clip;
  background: var(--business-black);
  color: var(--color-soft);
}

.business-media {
  position: relative;
  display: grid;
  place-items: center;
  isolation: isolate;
  background: #777471;
}

.business-image {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.business-hero {
  aspect-ratio: 1.8;
}

.business-identity {
  display: grid;
  justify-items: center;
  gap: clamp(10px, 1.5vw, 24px);
  width: 61%;
}

.business-wordmark {
  width: 100%;
  justify-content: center;
  gap: 3%;
  color: var(--color-soft);
}

.business-wordmark :deep(svg) {
  display: none;
}

.business-wordmark :deep(span) {
  font-family: var(--font-display);
  font-size: clamp(30px, 7.6vw, 137px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.07em;
}

.business-title {
  margin: 0;
  padding-left: 0.3em;
  font-size: clamp(12px, 1.5vw, 27px);
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

.business-about {
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  gap: 8%;
  min-height: min(55vw, 990px);
  padding: 8% 8% 7%;
}

.business-about-heading {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 48px;
}

.business-about-heading h2 {
  font-family: var(--font-display);
  font-size: clamp(23px, 3.1vw, 56px);
  font-weight: 900;
  line-height: 0.98;
  letter-spacing: -0.055em;
  text-transform: uppercase;
}

.business-caption {
  font-size: clamp(11px, 0.85vw, 15px);
  line-height: 1.5;
  color: var(--color-muted);
}

.business-about-copy {
  display: grid;
  align-content: space-between;
  gap: clamp(28px, 4vw, 72px);
}

.business-copy-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: clamp(14px, 2vw, 36px);
  font-size: clamp(13px, 1.05vw, 19px);
  line-height: 1.55;
}

.business-number {
  padding-top: 0.15em;
  color: var(--color-muted);
  font-size: 0.7em;
  white-space: nowrap;
}

.business-copy-row p + p {
  margin-top: 1em;
}

.business-registration {
  min-height: 240px;
  aspect-ratio: 2 / 1;
  background: #a7a29c;
}

.business-registration-content {
  display: grid;
  justify-items: center;
  gap: clamp(24px, 3vw, 54px);
  padding: 40px 24px;
}

.business-cta {
  min-height: 48px;
  padding: 14px 32px;
  font-size: clamp(14px, 1.15vw, 20px);
}

.business-cta:disabled {
  /* Сохраняем заметность основного CTA до подключения регистрации. */
  opacity: 1;
}

.business-footer {
  display: grid;
  place-items: center;
  aspect-ratio: 2 / 1;
}

.business-footer .business-wordmark {
  width: 61%;
}

@media (max-width: 767px) {
  .business-about {
    grid-template-columns: 1fr;
    gap: 36px;
    padding: 36px 8% 40px;
  }

  .business-about-heading {
    flex-direction: row;
    align-items: flex-end;
    gap: 20px;
  }

  .business-caption {
    text-align: right;
  }

  .business-hero {
    min-height: 220px;
  }
}
</style>
