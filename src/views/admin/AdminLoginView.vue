<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const formState = ref({ email: '', password: '' })
const loading = ref(false)
const error = ref<string | null>()

async function onSubmit() {
  loading.value = true;
  error.value = null;
  try {
    const res = await auth.login(formState.value)
    if (!res) throw new Error("invalid login creds")
    const raw = router.currentRoute.value.query.redirect
    const target = typeof raw === 'string' && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/admin'
    router.push(target)
  } catch (e) {
    console.error(e);
    error.value = (e as Error).message
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <form @submit.prevent="onSubmit">
    <h2>Admin login</h2>
    <label for="email">Email <input id="email" v-model="formState.email" type="email" placeholder="Enter email"
        required /></label>
    <label for="password">Password <input id="password" v-model="formState.password" type="password"
        placeholder="Enter password" required /></label>
    <p v-if="error" role="alert">{{ error }}</p>
    <button type="submit" :disabled="loading">{{ loading ? "Loading..." : "Login" }}</button>
  </form>
</template>