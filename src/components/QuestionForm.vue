<script setup>
import { computed } from 'vue'

const props = defineProps({
  loading: { type: Boolean, default: false },
  hasVerdict: { type: Boolean, default: false },
  suggestions: { type: Array, default: () => [] },
})

const emit = defineEmits(['ask'])

const question = defineModel({ type: String, default: '' })

const buttonLabel = computed(() => {
  if (props.loading) return 'Asking'
  return props.hasVerdict && !question.value.trim() ? 'Ask again' : 'Ask'
})

function submit() {
  if (props.loading) return
  emit('ask')
}

function pickSuggestion(text) {
  if (props.loading) return
  question.value = text
  emit('ask')
}
</script>

<template>
  <form class="mt-3.5" @submit.prevent="submit">
    <label class="sr-only" for="oracle-question">Your question</label>

    <div
      class="flex flex-col items-stretch gap-2 rounded-[16px] border border-[var(--field-border)] bg-[var(--field)] p-1.5 transition-[border-color,box-shadow] duration-200 focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_4px_var(--accent-soft)] sm:flex-row sm:items-center sm:rounded-[18px] sm:pl-[18px]"
    >
      <input
        id="oracle-question"
        v-model="question"
        class="min-w-0 flex-1 border-0 bg-transparent px-2.5 py-2 text-[0.96rem] outline-none placeholder:text-[var(--placeholder)] sm:px-0 sm:py-2.5 sm:text-[0.98rem]"
        type="text"
        name="question"
        maxlength="140"
        autocomplete="off"
        placeholder="Should I order pizza tonight?"
      />
      <button
        class="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border-0 bg-[var(--btn-bg)] px-4 py-2.5 text-[0.92rem] font-semibold tracking-[-0.005em] whitespace-nowrap text-[var(--btn-ink)] transition-[background-color,transform,box-shadow,opacity] duration-200 hover:enabled:-translate-y-px hover:enabled:bg-[var(--btn-hover)] hover:enabled:shadow-[0_10px_20px_-12px_var(--accent)] active:enabled:translate-y-0 disabled:cursor-progress disabled:opacity-70 sm:w-auto sm:rounded-[13px] sm:px-[18px] sm:py-3"
        type="submit"
        :disabled="loading"
      >
        <span>{{ buttonLabel }}</span>
        <svg
          v-if="!loading"
          viewBox="0 0 20 20"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M4 10h12M11 5l5 5-5 5" />
        </svg>
        <span
          v-else
          class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
          aria-hidden="true"
        ></span>
      </button>
    </div>

    <div
      v-if="suggestions.length && !loading && !hasVerdict"
      class="mt-3 flex flex-wrap items-center gap-2 px-1"
    >
      <span
        class="mr-0.5 text-[0.72rem] font-semibold tracking-[0.12em] text-[var(--muted)] uppercase"
      >
        Try
      </span>
      <button
        v-for="text in suggestions"
        :key="text"
        class="cursor-pointer rounded-full border border-[var(--chip-border)] bg-[var(--chip)] px-3 py-1.5 text-[0.82rem] text-[var(--muted)] transition-[color,border-color,transform] duration-200 hover:-translate-y-px hover:border-[var(--accent)] hover:text-[var(--ink)]"
        type="button"
        @click="pickSuggestion(text)"
      >
        {{ text }}
      </button>
    </div>
  </form>
</template>
