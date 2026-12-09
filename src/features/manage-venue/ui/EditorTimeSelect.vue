<script setup lang='ts'>
defineProps<{ label: string; disabled?: boolean }>();
const model = defineModel<string>({ required: true });

const updateTime = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const digits = input.value.replace(/\D/g, '').slice(0, 4);
  const time = digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
  model.value = time;
  if (input.value !== time) input.value = time;
};
</script>

<template>
  <label class="block min-w-0">
    <span class="sr-only">{{ label }}</span>
    <input
      :value="model"
      :disabled="disabled"
      type="text"
      inputmode="numeric"
      maxlength="5"
      placeholder="ЧЧ:ММ"
      autocomplete="off"
      class="field min-h-11 min-w-0 px-2! text-center tabular-nums disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
      @input="updateTime"
    />
  </label>
</template>
