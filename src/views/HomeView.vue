<script setup lang="ts">
import SearchForm from '@/components/SearchForm.vue'
import VehicleSelect from '@/components/VehicleSelect.vue'
</script>

<template>
  <section>
    <h1>Home</h1>
    <SearchForm />

    <h2>Find parts for your car</h2>
    <VehicleSelect />
  </section>
</template>
