<script setup lang="ts">
import { useToastState } from '@/hooks/useToast'

const { toasts, dismiss } = useToastState()
</script>

<template>
  <!-- polite live region: a screen reader says the message without interrupting -->
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="t.kind">
        <span class="icon" aria-hidden="true">{{ t.kind === 'success' ? '✓' : '!' }}</span>
        <span class="text">{{ t.text }}</span>
        <button class="close" type="button" aria-label="Dismiss" @click="dismiss(t.id)">×</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  /* bottom center; the stack grows upward, the newest message is the lowest */
  position: fixed;
  bottom: var(--space-lg);
  right: 0;
  left: 0;
  margin-inline: auto;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  width: min(360px, calc(100vw - 2 * var(--space-md)));
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 10px 12px;
  border: 1px solid var(--color-border-hover);
  border-left-width: 4px;
  border-radius: var(--radius);
  background: var(--color-background);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
  pointer-events: auto;
}

.toast.success {
  border-left-color: hsla(160, 100%, 30%, 1);
}

.toast.error {
  border-left-color: #c0392b;
}

.icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 0.8rem;
  font-weight: 700;
  color: #fff;
}

.success .icon {
  background: hsla(160, 100%, 30%, 1);
}

.error .icon {
  background: #c0392b;
}

.text {
  flex: 1;
  min-width: 0;
}

.close {
  flex: none;
  padding: 0 6px;
  border: 0;
  background: none;
  color: var(--color-text-muted);
  font: inherit;
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-active,
  .toast-leave-active {
    transition: none;
  }
}
</style>
