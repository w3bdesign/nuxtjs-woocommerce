<script setup lang="ts">
import type { Toast } from "~/composables/useToast";

const { toasts, dismiss } = useToast();
const timers = new Map<number, ReturnType<typeof setTimeout>>();

watch(
  toasts,
  (list: Toast[]) => {
    for (const toast of list) {
      if (!timers.has(toast.id)) {
        timers.set(toast.id, setTimeout(() => {
          timers.delete(toast.id);
          dismiss(toast.id);
        }, 4000));
      }
    }
  },
  { deep: true },
);

onBeforeUnmount(() => {
  timers.forEach(clearTimeout);
  timers.clear();
});
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup
      enter-active-class="transition duration-300 ease-out-expo"
      enter-from-class="translate-y-3 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex max-w-md items-center gap-3 rounded-sm px-4 py-3 text-sm shadow-lift"
        :class="toast.tone === 'error' ? 'bg-danger text-white' : 'bg-ink text-paper'"
      >
        <Icon :name="toast.tone === 'error' ? 'lucide:circle-alert' : 'lucide:check'" class="size-4 shrink-0" />
        <span>{{ toast.message }}</span>
        <button type="button" class="ml-2 opacity-70 hover:opacity-100" aria-label="Dismiss" @click="dismiss(toast.id)">
          <Icon name="lucide:x" class="size-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
