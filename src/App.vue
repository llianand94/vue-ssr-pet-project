<script setup lang="ts">
import { useHead } from '@unhead/vue'

const SITE = 'Parts catalog'
// default title; pages override `title` and get the suffix from the template
useHead({
  title: SITE,
  titleTemplate: (title) => (!title || title === SITE ? SITE : `${title} · ${SITE}`),
})
</script>

<template>
  <RouterView />
</template>
