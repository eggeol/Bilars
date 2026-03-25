<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const identifier = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    await authStore.login({
      identifier: identifier.value,
      password: password.value
    });
    router.push({ name: 'feed' });
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <section class="auth-wrap">
    <form class="card auth-card stack" @submit.prevent="handleLogin">
      <h1 class="title-display page-heading">Welcome Back</h1>
      <p class="muted">Return to your literary feed.</p>

      <div class="field">
        <label for="identifier">Email or Username</label>
        <input id="identifier" v-model="identifier" required />
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" required />
      </div>

      <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Signing in...' : 'Login' }}
      </button>

      <p class="muted">
        New here?
        <RouterLink class="link" to="/register">Create an account</RouterLink>
      </p>
    </form>
  </section>
</template>

<style scoped>
.auth-wrap {
  min-height: 70vh;
  display: grid;
  place-items: center;
}

.auth-card {
  width: min(500px, 100%);
  padding: 1.25rem;
}
</style>
