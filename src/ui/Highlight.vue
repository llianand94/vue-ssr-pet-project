<script setup lang="ts">
import { computed } from 'vue'
import { findInNumber } from '@/utils/partNumber'

// the typed query marked inside a text. `number`: the text is a part number, matched the way
// the API does (case, spaces, dashes and slashes do not matter). Rendered as text, never as HTML
const props = defineProps<{ text: string; query?: string; number?: boolean }>()

const segments = computed(() => {
  const q = props.query?.trim()
  const range = q ? (props.number ? findInNumber(props.text, q) : findInText(props.text, q)) : null
  if (!range) return [{ text: props.text, hit: false }]
  const [from, to] = range
  return [
    { text: props.text.slice(0, from), hit: false },
    { text: props.text.slice(from, to), hit: true },
    { text: props.text.slice(to), hit: false },
  ].filter((s) => s.text)
})

// a name is searched as typed, ignoring case
function findInText(text: string, q: string): [number, number] | null {
  const at = text.toLowerCase().indexOf(q.toLowerCase())
  return at === -1 ? null : [at, at + q.length]
}
</script>

<template>
  <template v-for="(s, i) in segments" :key="i"><mark v-if="s.hit">{{ s.text }}</mark><template v-else>{{ s.text }}</template></template>
</template>

<style scoped>
mark {
  padding: 0 2px;
  border-radius: 3px;
  color: inherit;
  background: hsla(160, 100%, 37%, 0.25);
}
</style>
