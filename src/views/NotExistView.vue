<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section>
    <h1>404</h1>
    <p>Page not found.</p>
    <p>Path: {{ route.path }}</p>
  </section>
</template>