<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';

const route = useRoute();

useSeoMeta({ title: 'Page not found', robots: 'noindex' });
</script>

<template>
  <section class="page">
    <div class="status">
      <h1>404</h1>
      <p>Page not found.</p>
      <p class="muted">Path: {{ route.path }}</p>
      <p><RouterLink to="/" class="chip">← Back to home</RouterLink></p>
    </div>
  </section>
</template>