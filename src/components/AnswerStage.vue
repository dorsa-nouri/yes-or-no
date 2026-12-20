<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
  verdict: { type: Object, default: null },
  errorMessage: { type: String, default: '' },
  question: { type: String, default: '' },
})

const emit = defineEmits(['retry'])

const prefersReducedMotion = ref(false)
let motionQuery

function syncMotionPreference(event) {
  prefersReducedMotion.value = event.matches
}

onMounted(() => {
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  prefersReducedMotion.value = motionQuery.matches
  motionQuery.addEventListener('change', syncMotionPreference)
})

onBeforeUnmount(() => {
  motionQuery?.removeEventListener('change', syncMotionPreference)
})

const mediaLoaded = ref(false)
const mediaFailed = ref(false)

watch(
  () => props.verdict?.image,
  () => {
    mediaLoaded.value = false
    mediaFailed.value = false
  },
)

const VERDICT_THEMES = {
  yes: {
    badge: 'bg-[#15855a] text-white shadow-[0_10px_20px_-12px_#15855a]',
    ring: 'shadow-[0_26px_50px_-26px_rgba(21,133,90,0.45)]',
    panel: 'bg-[linear-gradient(135deg,#0e7a55_0%,#3ccf97_100%)] text-white',
  },
  no: {
    badge: 'bg-[#d1435b] text-white shadow-[0_10px_20px_-12px_#d1435b]',
    ring: 'shadow-[0_26px_50px_-26px_rgba(209,67,91,0.45)]',
    panel: 'bg-[linear-gradient(135deg,#ad2c45_0%,#ff7d8f_100%)] text-white',
  },
  maybe: {
    badge: 'bg-[#d99a1f] text-[#2f1e00] shadow-[0_10px_20px_-12px_#d99a1f]',
    ring: 'shadow-[0_26px_50px_-26px_rgba(217,154,31,0.45)]',
    panel: 'bg-[linear-gradient(135deg,#e3a72e_0%,#ffe08a_100%)] text-[#2f1e00]',
  },
}

const answer = computed(() => props.verdict?.answer ?? '')
const answerLabel = computed(() => answer.value.toUpperCase())
const verdictTheme = computed(() => VERDICT_THEMES[answer.value] ?? VERDICT_THEMES.maybe)
const echo = computed(() => props.question || 'The oracle has spoken')
const showAnimatedGif = computed(() => !prefersReducedMotion.value && !mediaFailed.value)
const imageAlt = computed(() => `Animated GIF for: ${answer.value}`)
</script>

<template>
  <div class="flex min-h-[240px] flex-col justify-center px-1 pt-2 pb-1 sm:min-h-[330px] sm:px-2.5 sm:pt-3.5 sm:pb-1.5">
    <!-- Empty state -->
    <div v-if="status === 'idle'" class="flex flex-col items-center px-2 pt-4 pb-3 text-center sm:px-3 sm:pt-[22px] sm:pb-[18px]">
      <div
        class="mb-4 grid h-[74px] w-[74px] animate-[float_4.5s_ease-in-out_infinite] place-items-center rounded-full bg-[radial-gradient(circle_at_32%_26%,#c3b6ff_0%,#7560f5_52%,#4734c9_100%)] shadow-[0_22px_42px_-14px_rgba(91,70,224,0.65),inset_0_2px_6px_rgba(255,255,255,0.45)] sm:mb-5 sm:h-[92px] sm:w-[92px]"
        aria-hidden="true"
      >
        <span class="-translate-y-0.5 font-serif text-[2.2rem] leading-none font-semibold italic text-white sm:text-[2.7rem]">
          ?
        </span>
      </div>
      <p class="mb-1.5 text-[1.15rem] font-semibold tracking-[-0.01em] sm:text-[1.25rem]">What's on your mind?</p>
      <p class="max-w-[40ch] text-[0.9rem] text-[var(--muted)] sm:text-[0.95rem]">
        Ask anything with a yes or no answer. The oracle replies with a GIF instead of a
        lecture.
      </p>
    </div>

    <!-- Waiting for the API -->
    <div v-else-if="status === 'loading'" class="flex flex-col gap-3.5" role="status" aria-live="polite">
      <p v-if="question" class="text-center text-[0.95rem] break-words text-[var(--muted)]">
        {{ question }}
      </p>
      <div class="relative isolate aspect-[4/3] max-h-[290px] w-full overflow-hidden rounded-[16px] bg-[var(--media-bg)] sm:aspect-[16/10] sm:rounded-[20px]">
        <div
          class="absolute inset-0 animate-[shimmer_1.5s_linear_infinite] bg-[linear-gradient(100deg,var(--skeleton-a)_30%,var(--skeleton-b)_50%,var(--skeleton-a)_70%)] bg-[length:200%_100%]"
          aria-hidden="true"
        ></div>
      </div>
      <p class="flex items-center justify-center text-[0.9rem] text-[var(--muted)]">
        Consulting the oracle<span class="inline-flex gap-0.5" aria-hidden="true">
          <i class="animate-[blink_1.2s_ease-in-out_infinite] not-italic">.</i>
          <i class="animate-[blink_1.2s_ease-in-out_0.2s_infinite] not-italic">.</i>
          <i class="animate-[blink_1.2s_ease-in-out_0.4s_infinite] not-italic">.</i>
        </span>
      </p>
    </div>

    <!-- API or network error -->
    <div v-else-if="status === 'error'" class="flex flex-col items-center gap-1 px-3.5 pt-[30px] pb-[26px] text-center" role="alert">
      <div
        class="mb-3 grid h-[52px] w-[52px] place-items-center rounded-full bg-[rgba(209,67,91,0.14)] font-serif text-[1.6rem] font-bold italic text-[#d1435b]"
        aria-hidden="true"
      >
        !
      </div>
      <p class="text-[1.15rem] font-semibold">The oracle went quiet</p>
      <p class="max-w-[36ch] text-[0.95rem] text-[var(--muted)]">
        {{ errorMessage || 'Could not reach the oracle. Try again.' }}
      </p>
      <button
        class="mt-[18px] inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--field-border)] bg-[var(--field)] px-[18px] py-2.5 text-[0.9rem] font-semibold transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:border-[var(--accent)] hover:shadow-[0_8px_18px_-10px_var(--accent)]"
        type="button"
        @click="emit('retry')"
      >
        <svg
          viewBox="0 0 20 20"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M16 10a6 6 0 1 1-1.8-4.3M16 4v4h-4" />
        </svg>
        Try again
      </button>
    </div>

    <!-- Verdict -->
    <div v-else-if="verdict" class="flex flex-col gap-3.5" role="status" aria-live="polite">
      <div class="flex flex-wrap items-center gap-3 px-0.5">
        <span
          class="inline-flex items-center justify-center rounded-full px-[15px] py-[7px] font-mono text-[0.78rem] font-bold tracking-[0.16em] uppercase"
          :class="verdictTheme.badge"
        >
          {{ answerLabel }}
        </span>
        <p class="text-[0.95rem] break-words text-[var(--muted)]">{{ echo }}</p>
      </div>

      <div
        class="relative isolate aspect-[4/3] max-h-[290px] w-full overflow-hidden rounded-[16px] bg-[var(--media-bg)] sm:aspect-[16/10] sm:rounded-[20px]"
        :class="verdictTheme.ring"
      >
        <img
          v-if="showAnimatedGif"
          class="absolute inset-0 h-full w-full object-cover transition-opacity duration-350"
          :class="mediaLoaded ? 'opacity-100' : 'opacity-0'"
          :src="verdict.image"
          :alt="imageAlt"
          decoding="async"
          @load="mediaLoaded = true"
          @error="mediaFailed = true"
        />
        <div
          v-if="showAnimatedGif && !mediaLoaded"
          class="absolute inset-0 animate-[shimmer_1.5s_linear_infinite] bg-[linear-gradient(100deg,var(--skeleton-a)_30%,var(--skeleton-b)_50%,var(--skeleton-a)_70%)] bg-[length:200%_100%]"
          aria-hidden="true"
        ></div>
        <div
          v-if="!showAnimatedGif"
          class="absolute inset-0 grid place-items-center"
          :class="verdictTheme.panel"
          aria-hidden="true"
        >
          <span
            class="font-serif text-[clamp(3rem,11vw,5.2rem)] font-semibold tracking-[-0.02em] italic drop-shadow-[0_12px_30px_rgba(0,0,0,0.18)]"
          >
            {{ answerLabel }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
