<script setup lang="ts">
import { canManageVenue, managedCollectiveSlug, useSession, userProfilePath } from "@entities/session";
import { useVenueCatalog, venueDashboardPath } from "@entities/venue";
import { lockBodyScroll } from "@shared/lib";
import { UiIcon } from "@shared/ui";

const props = defineProps<{ compactOnTablet?: boolean }>();

const { user, logout, profileId } = useSession();
const { getVenue } = useVenueCatalog();
const route = useRoute();
const open = ref(false);
const scrolled = ref(false);
const menuId = useId();
const menuButton = ref<HTMLButtonElement>();
const menu = ref<HTMLElement>();
const accountOpen = ref(false);
const accountMenuId = useId();
const account = ref<HTMLElement>();
const accountButton = ref<HTMLButtonElement>();
let desktop: MediaQueryList | undefined;
let unlockScroll: (() => void) | undefined;

const links = [
  { to: "/", label: "Главная" },
  { to: "/content", label: "Разделы" },
  { to: "/venues", label: "Места" },
  { to: "/events", label: "Афиша" },
  { to: "/collectives", label: "Объединения" },
];
const profilePath = computed(() => userProfilePath(profileId.value));
const collectiveSlug = computed(() => managedCollectiveSlug(user.value));

const managedVenuePath = computed(() => {
  const assignment = user.value?.venueSlug;
  if (!assignment || !canManageVenue(user.value, assignment)) return undefined;
  const venue = getVenue(assignment);
  if (venue) return venueDashboardPath(venue.slug);
});

const isActive = (to: string) => route.path === to || route.path.startsWith(`${to}/`);

const onBreakpointChange = (event: MediaQueryListEvent) => {
  if (event.matches) open.value = false;
};

const closeAccountOutside = (target: EventTarget | null) => {
  if (target instanceof Node && !account.value?.contains(target)) accountOpen.value = false;
};
const onPointerDown = (event: PointerEvent) => closeAccountOutside(event.target);

const closeAccountWithEscape = (event: KeyboardEvent) => {
  if (!accountOpen.value) return;
  event.stopPropagation();
  accountOpen.value = false;
  accountButton.value?.focus();
};

const onMenuKeydown = (event: KeyboardEvent) => {
  if (!open.value) return;
  if (event.key === "Escape") {
    open.value = false;
    menuButton.value?.focus();
    return;
  }
  if (event.key !== "Tab") return;
  const items = menu.value?.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)");
  const last = items?.[items.length - 1];
  if (event.shiftKey && document.activeElement === menuButton.value && last) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    menuButton.value?.focus();
  }
};

const onScroll = () => {
  scrolled.value = window.scrollY > 12;
};
onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  desktop = window.matchMedia(props.compactOnTablet ? "(min-width: 64rem)" : "(min-width: 48rem)");
  desktop.addEventListener("change", onBreakpointChange);
  document.addEventListener("pointerdown", onPointerDown);
});
onBeforeUnmount(() => {
  if (!import.meta.client) return;
  window.removeEventListener("scroll", onScroll);
  desktop?.removeEventListener("change", onBreakpointChange);
  document.removeEventListener("pointerdown", onPointerDown);
  unlockScroll?.();
});

watch(
  () => route.fullPath,
  () => {
    open.value = false;
    accountOpen.value = false;
  },
);
watch(open, (visible) => {
  if (!import.meta.client) return;
  unlockScroll?.();
  unlockScroll = visible ? lockBodyScroll() : undefined;
});
</script>

<template>
  <header class="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4" @keydown="onMenuKeydown">
    <!-- Минималистичная шапка: название слева, ссылки простым текстом справа, без кнопок и капсулы.
         Над первым экраном без фона; при прокрутке - лёгкая тёмная размытая подложка, чтобы текст читался.
         Высота и отступы прежние (h-16 + pt-3/sm:pt-4): страницы, заезжающие под шапку, сдвинуты ровно на неё -->
    <div
      class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 rounded-2xl px-4 transition-[background-color,backdrop-filter] duration-500 sm:px-5"
      :class="scrolled ? 'bg-ink/60 backdrop-blur-xl' : ''"
    >
      <!-- Название без иконки, обычными буквами - как «Joined©» на главной -->
      <NuxtLink to="/" class="text-2xl font-medium tracking-[-0.04em] transition-opacity duration-300 hover:opacity-70" aria-label="Joined - на главную"
        >Joined</NuxtLink
      >

      <div class="flex items-center gap-4 xl:gap-7">
        <nav class="hidden items-center gap-4 text-base xl:gap-7" :class="compactOnTablet ? 'lg:flex' : 'md:flex'" aria-label="Основная навигация">
          <NuxtLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            class="transition-colors"
            :class="isActive(l.to) ? 'text-white' : 'text-white/70 hover:text-white'"
          >
            {{ l.label }}
          </NuxtLink>
          <NuxtLink v-if="!user" to="/login" class="transition-colors" :class="isActive('/login') ? 'text-white' : 'text-white/70 hover:text-white'">
            Войти
          </NuxtLink>
        </nav>

        <div v-if="user" ref="account" class="relative" @focusout="closeAccountOutside($event.relatedTarget)" @keydown.esc="closeAccountWithEscape">
          <button
            ref="accountButton"
            type="button"
            class="flex min-h-11 items-center gap-1.5 whitespace-nowrap text-sm text-white/80 transition-colors hover:text-white sm:text-base"
            :aria-expanded="accountOpen"
            :aria-controls="accountOpen ? accountMenuId : undefined"
            @click="
              open = false;
              accountOpen = !accountOpen;
            "
          >
            Профиль
            <UiIcon name="chevron-down" :size="16" />
          </button>
          <nav
            v-if="accountOpen"
            :id="accountMenuId"
            aria-label="Профиль"
            class="card glass-neutral absolute -right-13 top-full mt-2 grid w-52 gap-1 rounded-xl p-1.5"
            :class="compactOnTablet ? 'lg:right-0' : 'md:right-0'"
          >
            <NuxtLink
              :to="{ path: profilePath, hash: '#favorites' }"
              class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-white/10"
              @click="accountOpen = false"
            >
              <UiIcon name="heart" :size="16" /> Избранное
            </NuxtLink>
            <NuxtLink
              :to="{ path: profilePath, hash: '#settings' }"
              class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-white/10"
              @click="accountOpen = false"
            >
              <UiIcon name="settings" :size="16" /> Настройки
            </NuxtLink>
            <NuxtLink
              v-if="managedVenuePath"
              :to="managedVenuePath"
              class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-white/10"
              @click="accountOpen = false"
            >
              <UiIcon name="pin" :size="16" /> Кабинет заведения
            </NuxtLink>
            <NuxtLink
              v-if="collectiveSlug"
              :to="`/collectives/${collectiveSlug}`"
              class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm hover:bg-white/10"
              @click="accountOpen = false"
            >
              <UiIcon name="users" :size="16" /> Объединение
            </NuxtLink>
            <button
              type="button"
              class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-muted hover:bg-white/10 hover:text-white"
              @click="
                accountOpen = false;
                logout();
              "
            >
              <UiIcon name="logout" :size="16" /> Выйти
            </button>
          </nav>
        </div>

        <button
          ref="menuButton"
          type="button"
          class="-mr-1 grid size-10 place-items-center text-white/80 transition-colors hover:text-white"
          :class="compactOnTablet ? 'lg:hidden' : 'md:hidden'"
          :aria-expanded="open"
          :aria-controls="open ? menuId : undefined"
          aria-label="Меню"
          @click="
            accountOpen = false;
            open = !open;
            menuButton?.focus();
          "
        >
          <UiIcon :name="open ? 'x' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <!-- Подложка под мобильным меню: затемняет экран, тап вне меню закрывает его -->
    <Transition
      enter-active-class="transition duration-300"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 -z-10 bg-black/60 backdrop-blur-sm"
        :class="compactOnTablet ? 'lg:hidden' : 'md:hidden'"
        aria-hidden="true"
        @click="open = false"
      />
    </Transition>

    <!-- Мобильное меню: стеклянный лист -->
    <Transition
      enter-active-class="transition duration-400 ease-[var(--ease-liquid)]"
      enter-from-class="opacity-0 -translate-y-3 scale-[0.98]"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="open"
        :id="menuId"
        ref="menu"
        class="glass-strong fixed inset-x-3 top-[5.25rem] max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[2rem] p-3"
        :class="compactOnTablet ? 'lg:hidden' : 'md:hidden'"
      >
        <nav class="flex flex-col">
          <NuxtLink
            v-for="l in links"
            :key="l.to"
            :to="l.to"
            class="flex items-center rounded-lg px-4 py-3.5 text-xl font-medium tracking-tight transition-colors"
            :class="isActive(l.to) ? 'bg-soft text-ink' : 'text-white/75 hover:bg-white/10'"
          >
            {{ l.label }}
          </NuxtLink>

          <div v-if="!user" class="mt-6 flex flex-col gap-2 px-1 pb-1">
            <NuxtLink to="/login" class="btn-primary py-4">Войти</NuxtLink>
            <NuxtLink to="/register" class="btn-dark py-4">Регистрация</NuxtLink>
          </div>
        </nav>
      </div>
    </Transition>
  </header>
</template>
