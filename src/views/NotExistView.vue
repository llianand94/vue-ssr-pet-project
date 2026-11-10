<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import NotFound from '@/components/NotFound.vue';

const route = useRoute();

useSeoMeta({ title: 'Page not found', robots: 'noindex' });
</script>

<template>
  <section>
    <NotFound :path="route.path" />
  </section>
</template>