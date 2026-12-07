<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useConfirmState } from '@/hooks/useConfirm'

const { current, answer } = useConfirmState()
const dialog = ref<HTMLDialogElement | null>(null)

watch(current, async () => {
  await nextTick()
  const el = dialog.value
  if (!el) return
  // read after the tick: two quick changes still end in the state that is current now
  if (current.value && !el.open) el.showModal()
  else if (!current.value && el.open) el.close()
})

// the layout goes away (logout) with a question open: answer "no", so nobody waits forever
onBeforeUnmount(() => answer(false))
</script>

<template>
  <dialog
    ref="dialog"
    class="confirm"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-text"
    @cancel.prevent="answer(false)"
    @click.self="answer(false)"
    @close="current && answer(false)"
  >
    <div v-if="current" class="box">
      <h2 id="confirm-title">{{ current.title }}</h2>
      <p v-if="current.text" id="confirm-text" class="muted">{{ current.text }}</p>
      <div class="buttons">
        <!-- the safe answer has the focus: a stray Enter does not delete anything -->
        <button class="btn cancel" type="button" autofocus @click="answer(false)">Cancel</button>
        <button
          class="btn"
          :class="{ danger: current.danger }"
          type="button"
          @click="answer(true)"
        >
          {{ current.confirmLabel ?? 'OK' }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.confirm {
  /* a modal <dialog> is centered by "margin: auto"; the global reset (* { margin: 0 }) removed it */
  margin: auto;
  width: min(420px, calc(100vw - 2 * var(--space-lg)));
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  background: var(--color-background);
}

.confirm::backdrop {
  background: rgba(0, 0, 0, 0.45);
}

.box {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  padding: var(--space-lg);
}

.box h2,
.box p {
  margin: 0;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-sm);
}

.cancel {
  color: var(--color-text);
  background: var(--color-background-soft);
  border: 1px solid var(--color-border-hover);
}

.btn.danger {
  background: #c0392b;
}

@media (hover: hover) {
  /* the global .btn:hover turns every button green; keep Cancel neutral */
  .cancel:hover:not(:disabled) {
    background: var(--color-background-mute, var(--color-background-soft));
  }

  .btn.danger:hover:not(:disabled) {
    background: #a93226;
  }
}
</style>
