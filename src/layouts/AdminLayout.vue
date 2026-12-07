<script setup lang="ts">
import AdminAppHeader from '@/views/admin/AdminAppHeader.vue'
import ConfirmDialog from '@/components/admin/ConfirmDialog.vue'

</script>

<template>
  <AdminAppHeader />
  <main>
    <RouterView />
  </main>
  <ConfirmDialog />
</template>
