<script setup lang="ts">
// a thin moving line: the content next to it is being refreshed.
// Its room is always reserved, so the page does not jump when it appears
defineProps<{ busy: boolean }>()
</script>

<template>
  <div class="progress" :class="{ on: busy }" :role="busy ? 'progressbar' : undefined" :aria-label="busy ? 'Loading' : undefined"></div>
</template>

<style scoped>
.progress {
  position: relative;
  height: 3px;
  overflow: hidden;
  border-radius: 999px;
}

.progress.on {
  background: var(--color-background-mute);
}

.progress.on::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 35%;
  border-radius: inherit;
  background: hsla(160, 100%, 30%, 1);
  animation: slide 1.1s ease-in-out infinite;
}

@keyframes slide {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(300%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .progress.on::before {
    width: 100%;
    animation: none;
    opacity: 0.6;
  }
}
</style>
