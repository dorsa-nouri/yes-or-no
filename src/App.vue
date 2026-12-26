<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useYesNo } from './composables/useYesNo.js'
import QuestionForm from './components/QuestionForm.vue'
import AnswerStage from './components/AnswerStage.vue'

const suggestions = ['Pizza tonight?', 'Ship it?', 'Take a break?']

const question = ref('')
const askedQuestion = ref('')
const pointer = ref({ x: 50, y: 35, active: false })
const { status, verdict, errorMessage, ask, reset } = useYesNo()

let rafId = 0
let targetX = 50
let targetY = 35

function handlePointerMove(event) {
  targetX = (event.clientX / window.innerWidth) * 100
  targetY = (event.clientY / window.innerHeight) * 100
  pointer.value.active = true

  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      pointer.value.x = targetX
      pointer.value.y = targetY
      rafId = 0
    })
  }
}

function handlePointerLeave() {
  pointer.value.active = false
}

onMounted(() => {
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('pointerleave', handlePointerLeave)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerleave', handlePointerLeave)
  if (rafId) cancelAnimationFrame(rafId)
})

function submitQuestion() {
  const trimmed = question.value.trim()
  if (!trimmed) {
    if (status.value === 'answer') {
      askedQuestion.value = ''
      reset()
    }
    return
  }
  askedQuestion.value = trimmed
  ask()
}

function retry() {
  ask()
}
</script>

<template>
  <div
    class="relative isolate flex min-h-screen flex-col items-center overflow-hidden px-3.5 pt-6 pb-6 sm:px-5 sm:pt-[clamp(28px,5.5vh,60px)] sm:pb-8"
  >
    <div
      class="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-500"
      :class="pointer.active ? 'opacity-100' : 'opacity-0'"
      :style="{
        background: `radial-gradient(420px circle at ${pointer.x}% ${pointer.y}%, var(--accent-soft), transparent 70%)`,
      }"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute -top-[140px] -left-[100px] -z-10 h-[300px] w-[300px] rounded-full bg-[var(--glow-violet)] blur-[70px] sm:-top-[200px] sm:-left-[140px] sm:h-[520px] sm:w-[520px] sm:blur-[90px]"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute top-[100px] -right-[110px] -z-10 h-[260px] w-[260px] rounded-full bg-[var(--glow-peach)] blur-[70px] sm:top-[120px] sm:-right-[160px] sm:h-[440px] sm:w-[440px] sm:blur-[90px]"
      aria-hidden="true"
    ></div>
    <div
      class="pointer-events-none absolute -bottom-[140px] left-[10%] -z-10 h-[280px] w-[280px] rounded-full bg-[var(--glow-mint)] blur-[70px] sm:-bottom-[220px] sm:left-[18%] sm:h-[460px] sm:w-[460px] sm:blur-[90px]"
      aria-hidden="true"
    ></div>

    <header class="mb-4 max-w-[680px] text-center sm:mb-6">
      <p
        class="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[var(--chip-border)] bg-[var(--chip)] px-3 py-1 text-[0.68rem] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase backdrop-blur-sm sm:mb-3.5 sm:px-3.5 sm:py-1.5 sm:text-[0.72rem]"
      >
        <span
          class="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_0_4px_var(--accent-soft)]"
          aria-hidden="true"
        ></span>
        The yes or no oracle
      </p>
      <h1
        class="mb-2.5 font-serif text-[2.15rem] leading-[1.04] font-semibold tracking-[-0.035em] sm:mb-3 sm:text-[clamp(2.5rem,5.6vw,3.7rem)] sm:leading-[1.02]"
      >
        When in doubt, <em class="italic text-[var(--accent)]">ask.</em>
      </h1>
      <p class="mx-auto max-w-[44ch] text-[0.94rem] text-[var(--muted)] sm:text-[1.02rem]">
        A tiny oracle for life's yes-or-no moments. Type a question and get a verdict in
        motion.
      </p>
    </header>

    <main
      class="relative w-full max-w-[640px] rounded-[22px] border border-[var(--card-border)] bg-[var(--card)] p-3.5 shadow-[var(--shadow-card)] backdrop-blur-[18px] sm:rounded-[30px] sm:p-5"
    >
      <AnswerStage
        :status="status"
        :verdict="verdict"
        :error-message="errorMessage"
        :question="askedQuestion"
        @retry="retry"
      />
      <QuestionForm
        v-model="question"
        :loading="status === 'loading'"
        :has-verdict="status === 'answer'"
        :suggestions="suggestions"
        @ask="submitQuestion"
      />
    </main>
  </div>
</template>
