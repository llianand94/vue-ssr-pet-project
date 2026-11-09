<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';

const route = useRoute();

useSeoMeta({ title: 'Page not found', robots: 'noindex' });
</script>

<template>
  <section>
    <h1>404</h1>
    <p>Page not found.</p>
    <p>Path: {{ route.path }}</p>
  </section>
</template>