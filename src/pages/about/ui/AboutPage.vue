<script setup lang="ts">
useHead({ title: 'О нас - Joined' })
</script>

<template>
  <section class="container-x max-w-5xl pt-12 sm:pt-20">
    <h1 class="h-display text-5xl sm:text-7xl">О Joined</h1>
    <p class="mt-6 max-w-2xl text-soft sm:text-lg">
      Joined собирает заведения с живой музыкой, афишу и музыкальные объединения. Выберите город, чтобы найти площадку или событие.
    </p>
    <div class="mt-8 flex flex-wrap gap-3">
      <NuxtLink to="/venues" class="btn-primary min-h-11">Смотреть места</NuxtLink>
      <NuxtLink to="/events" class="btn-dark min-h-11">Открыть афишу</NuxtLink>
    </div>
    <div class="card mt-10 p-6 sm:p-8">
      <h2 class="text-xl font-medium">Для заведений</h2>
      <p class="mt-3 text-soft">В личном кабинете можно обновлять информацию о заведении, добавлять фотографии и составлять афишу.</p>
      <NuxtLink to="/business" class="mt-4 inline-flex min-h-11 items-center text-soft underline hover:text-white">Для бизнеса</NuxtLink>
    </div>
  </section>
</template>
