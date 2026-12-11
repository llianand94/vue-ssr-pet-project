<script setup lang="ts">
import AdminAppHeader from '@/views/admin/AdminAppHeader.vue'
import ConfirmDialog from '@/components/admin/ConfirmDialog.vue'
import ToastHost from '@/components/admin/ToastHost.vue'
import SessionBanner from '@/components/admin/SessionBanner.vue'
</script>

<template>
  <AdminAppHeader />
  <main>
    <SessionBanner />
    <RouterView />
  </main>
  <ConfirmDialog />
  <ToastHost />
</template>
