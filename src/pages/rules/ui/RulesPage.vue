<script setup lang="ts">
useHead({ title: 'Условия демоверсии - Joined' })
</script>

<template>
  <section class="container-x max-w-4xl pt-12 sm:pt-20">
    <h1 class="h-display text-4xl sm:text-6xl">Условия демоверсии</h1>
    <div class="card mt-8 space-y-3 p-6 text-soft sm:p-8">
      <h2 class="text-xl font-medium text-white">Демо-вход и заявки</h2>
      <p>Используйте тестовые данные для входа и проверки форм. Демо-вход не регистрирует аккаунт на сервере.</p>
      <p>Форма бронирования проверяет введённые данные. Отправка заявок заведению, оплата и подтверждение брони недоступны.</p>
      <p>Форма для бизнеса готовит письмо, которое можно отправить из своего почтового клиента.</p>
    </div>
    <div id="privacy" class="card mt-5 scroll-mt-28 space-y-3 p-6 text-soft sm:p-8" tabindex="-1">
      <h2 class="text-xl font-medium text-white">Хранение данных</h2>
      <p>Демо-сессия, город, данные профиля и избранное хранятся в cookies браузера. Сохранённые правки заведений записываются в локальное хранилище браузера.</p>
      <p>Выход завершает демо-сессию. Чтобы удалить локальные данные, очистите данные сайта в настройках браузера.</p>
    </div>
  </section>
</template>
