<script setup lang="ts">
import { getVenue } from '@entities/venue'
import { UiIcon, UiLogo } from '@shared/ui'
import { businessFeatures, businessLanding, galleryMedia, menuExamples, posterMedia, sampleEvents, venueMedia } from '../model/landing'
import BusinessFeatureSection from './BusinessFeatureSection.vue'
import BusinessMediaTile from './BusinessMediaTile.vue'

const exampleVenue = getVenue(businessLanding.exampleVenue)
</script>

<template>
  <main class="business-page" aria-labelledby="business-title">
    <section class="business-hero business-media">
      <img v-if="businessLanding.heroImage" :src="businessLanding.heroImage" class="business-image" alt="" fetchpriority="high" />
      <div class="business-identity">
        <UiLogo class="business-wordmark" />
        <h1 id="business-title" class="business-title">Для бизнеса</h1>
        <nav class="business-hero-actions" aria-label="Вход и регистрация">
          <NuxtLink
            :to="businessLanding.registrationTo ?? '#business-registration'"
            :external="!businessLanding.registrationTo"
            class="btn-primary business-hero-register"
          >
            Регистрация
          </NuxtLink>
          <NuxtLink to="/login" class="btn-dark business-hero-login">Войти</NuxtLink>
        </nav>
      </div>
    </section>

    <BusinessFeatureSection :feature="businessFeatures.gallery" class="business-inset">
      <div class="business-gallery">
        <BusinessMediaTile v-for="media in galleryMedia" :key="media.alt" :media="media" />
      </div>
    </BusinessFeatureSection>

    <div class="business-inset">
      <BusinessFeatureSection :feature="businessFeatures.schedule">
        <div class="business-showcase business-showcase--schedule">
          <BusinessMediaTile :media="posterMedia" class="business-poster" />
          <div class="business-tile business-agenda">
            <p class="business-tile-title">Мероприятия</p>
            <div v-for="event in sampleEvents" :key="event.day" class="business-event">
              <div class="business-event-date"><strong>{{ event.day }}</strong><span>декабря</span></div>
              <div><p>{{ event.title }}</p><p class="business-tile-note">{{ event.time }}</p></div>
            </div>
            <p class="business-tile-note">Пример программы</p>
          </div>
        </div>
      </BusinessFeatureSection>

      <BusinessFeatureSection :feature="businessFeatures.menu">
        <div class="business-menu-spread">
          <figure v-for="example in menuExamples" :key="example.src" class="business-menu-example">
            <img :src="example.src" :width="example.width" :height="example.height" alt="" loading="lazy" decoding="async" />
            <figcaption>{{ example.label }}</figcaption>
          </figure>
        </div>
      </BusinessFeatureSection>

      <BusinessFeatureSection :feature="businessFeatures.booking">
        <div class="business-showcase business-showcase--booking">
          <div class="business-tile business-booking">
            <p class="business-tile-title">Условия бронирования</p>
            <dl v-if="exampleVenue">
              <div><dt>Количество гостей</dt><dd>{{ exampleVenue.booking.minGuests }}–{{ exampleVenue.booking.maxGuests }}</dd></div>
              <div><dt>Депозит на гостя</dt><dd>{{ exampleVenue.booking.deposit }} ₽</dd></div>
            </dl>
          </div>
          <div class="business-tile business-request">
            <p class="business-tile-title">Заявка на бронь</p>
            <p>Имя и телефон гостя для уточнения деталей визита.</p>
          </div>
        </div>
      </BusinessFeatureSection>

      <BusinessFeatureSection :feature="businessFeatures.about">
        <div class="business-showcase business-showcase--visit">
          <BusinessMediaTile :media="venueMedia" class="business-visit-photo" />
          <div class="business-tile business-address">
            <p class="business-tile-title"><UiIcon name="pin" :size="20" /> Как добраться</p>
            <p v-if="exampleVenue">{{ exampleVenue.address }}</p>
            <p v-if="exampleVenue" class="business-tile-note">{{ exampleVenue.directions }}</p>
          </div>
          <div class="business-tile business-hours">
            <p class="business-tile-title">График работы</p>
            <dl v-if="exampleVenue">
              <div v-for="hours in exampleVenue.hours.slice(4, 7)" :key="hours.day">
                <dt>{{ hours.day }}</dt><dd>{{ hours.time }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </BusinessFeatureSection>
    </div>

    <section id="business-registration" class="business-registration business-media" aria-labelledby="business-registration-title" tabindex="-1">
      <img v-if="businessLanding.registrationImage" :src="businessLanding.registrationImage" class="business-image" alt="" loading="lazy" decoding="async" />
      <div class="business-registration-content">
        <h2 id="business-registration-title">Добавьте своё заведение в Joined</h2>
        <NuxtLink v-if="businessLanding.registrationTo" :to="businessLanding.registrationTo" class="btn-primary business-cta">
          Регистрация
        </NuxtLink>
        <button v-else type="button" class="btn-primary business-cta" disabled aria-describedby="business-registration-status">
          Регистрация
        </button>
        <p v-if="!businessLanding.registrationTo" id="business-registration-status" class="business-registration-status">Отдельная регистрация заведений пока недоступна.</p>
      </div>
    </section>

    <footer class="business-footer">
      <UiLogo class="business-wordmark" />
    </footer>
  </main>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  :global(html:has(.business-page)) {
    scroll-behavior: smooth;
  }
}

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
  width: 100%;
  aspect-ratio: 1.8;
}

.business-hero-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: clamp(12px, 1.25vw, 18px);
  width: max-content;
  max-width: calc(100vw - 32px);
  margin-top: 10px;
}

.business-hero-actions a {
  min-height: clamp(48px, 4vw, 56px);
  padding-inline: clamp(19px, 2.4vw, 34px);
  color: var(--color-ink);
  font-size: 1rem;
  font-weight: 700;
  box-shadow: 0 4px 16px rgb(0 0 0 / 28%);
}

.business-hero-login {
  background: var(--color-soft);
}

.business-hero-login:hover {
  background: white;
}

.business-hero::after {
  position: absolute;
  z-index: -1;
  inset: 0;
  background: rgb(0 0 0 / 46%);
  content: '';
}

.business-inset {
  width: min(100% - clamp(32px, 12vw, 200px), 1360px);
  margin-inline: auto;
  --tile-radius: clamp(12px, 1.55vw, 24px);
  --tile-gap: clamp(8px, 1.35vw, 20px);
}

.business-gallery {
  display: grid;
  grid-template-columns: 1.08fr 1fr 0.9fr;
  grid-auto-rows: clamp(135px, 32vw, 470px);
  gap: var(--tile-gap);
}


.business-showcase {
  display: grid;
  gap: var(--tile-gap);
}

.business-showcase--schedule { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); }
.business-showcase--booking { grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr); }
.business-showcase--visit { grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr); }

.business-poster,
.business-visit-photo {
  min-height: 260px;
}

.business-tile {
  min-width: 0;
  padding: clamp(18px, 3.2vw, 48px);
  border-radius: var(--tile-radius);
  background: #1d1b1b;
}

.business-tile-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: clamp(1.05rem, 2vw, 1.9rem);
  font-weight: 720;
  line-height: 1.12;
  letter-spacing: -0.035em;
}

.business-tile-note {
  color: var(--color-muted);
  font-size: 0.875rem;
}

.business-agenda,
.business-booking,
.business-request,
.business-hours,
.business-address {
  display: grid;
  align-content: center;
  gap: clamp(14px, 2vw, 28px);
}

.business-event {
  display: grid;
  grid-template-columns: minmax(4rem, 0.35fr) minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-line);
}

.business-event-date {
  display: grid;
  font-size: 0.75rem;
}

.business-event-date strong {
  color: var(--color-sand);
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 4vw, 3.8rem);
  line-height: 1;
}

.business-menu-spread {
  display: grid;
  grid-template-columns: minmax(0, 21rem) minmax(0, 24rem);
  justify-content: center;
  align-items: start;
  gap: clamp(20px, 5vw, 72px);
  padding: clamp(20px, 5vw, 72px);
  border-radius: var(--tile-radius);
  background: #211e1d;
}

.business-menu-example:nth-child(2) {
  margin-top: clamp(24px, 4vw, 60px);
}

.business-menu-example img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: clamp(4px, 0.6vw, 9px);
  box-shadow: 0 16px 36px rgb(0 0 0 / 28%);
}

.business-menu-example figcaption {
  margin-top: 12px;
  color: var(--color-soft);
  font-size: 0.875rem;
  font-weight: 650;
}

@media (width < 32rem) {
  .business-menu-spread {
    grid-template-columns: minmax(0, 17rem);
    gap: 28px;
  }

  .business-menu-example:nth-child(2) {
    margin-top: 0;
  }
}

.business-poster {
  background: #1d1b1b;
}

.business-poster :deep(img) {
  object-fit: contain;
}

.business-tile dl > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  padding-block: 10px;
  border-top: 1px solid var(--color-line);
  font-size: 0.875rem;
}

.business-tile dd { font-variant-numeric: tabular-nums; }
.business-request { background: #2b2522; }
.business-visit-photo { grid-row: span 2; }

.business-identity {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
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

.business-registration {
  min-height: clamp(240px, 29vw, 450px);
  background: #242222;
}

.business-registration-content {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 40px 24px;
  text-align: center;
}

.business-registration-content h2 {
  max-width: 20ch;
  margin-bottom: clamp(8px, 1.5vw, 20px);
  font-family: var(--font-display);
  font-size: clamp(1.65rem, 3.2vw, 3.6rem);
  font-weight: 750;
  line-height: 1.08;
  letter-spacing: -0.05em;
  text-wrap: balance;
}

.business-registration-status {
  color: var(--color-soft);
  font-size: 0.875rem;
}

.business-cta {
  min-height: 48px;
  padding: 14px 32px;
  font-size: clamp(14px, 1.15vw, 20px);
  color: var(--color-ink);
}

.business-cta:disabled {
  /* Сохраняем заметность основного CTA до подключения регистрации. */
  opacity: 1;
}

.business-footer {
  display: grid;
  place-items: center;
  min-height: clamp(200px, 28vw, 410px);
  border-top: 1px solid var(--color-line);
}

.business-footer .business-wordmark {
  width: 61%;
}

@media (max-width: 767px) {
  .business-hero {
    min-height: 220px;
    padding-top: 40px;
  }

  .business-hero-actions {
    position: absolute;
    top: max(12px, env(safe-area-inset-top));
    right: max(16px, env(safe-area-inset-right));
    gap: 6px;
    margin: 0;
  }

  .business-hero-actions a {
    min-height: 44px;
    padding-inline: 8px;
    background: transparent;
    color: var(--color-soft);
    font-size: 0.875rem;
    font-weight: 600;
    box-shadow: none;
    text-shadow: 0 1px 5px rgb(0 0 0 / 65%);
  }

  .business-hero-actions a:hover {
    background: transparent;
    color: white;
  }
}

@media (width < 44rem) {
  .business-showcase--schedule,
  .business-showcase--booking,
  .business-showcase--visit {
    grid-template-columns: 1fr;
  }

  .business-visit-photo { grid-row: auto; }
  .business-poster,
  .business-visit-photo { min-height: 190px; }
}
</style>
