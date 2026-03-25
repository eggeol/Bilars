<script setup>
import { ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const username = ref('');
const displayName = ref('');
const email = ref('');
const password = ref('');
const bio = ref('');
const profilePictureUrl = ref('');
const loading = ref(false);
const errorMessage = ref('');

const handleRegister = async () => {
  loading.value = true;
  errorMessage.value = '';

  try {
    await authStore.register({
      username: username.value,
      displayName: displayName.value,
      email: email.value,
      password: password.value,
      bio: bio.value,
      profilePictureUrl: profilePictureUrl.value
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
    <form class="card auth-card stack" @submit.prevent="handleRegister">
      <h1 class="title-display page-heading">Create Your Account</h1>
      <p class="muted">Set up your profile and start publishing your words.</p>

      <div class="field">
        <label for="username">Username</label>
        <input id="username" v-model="username" minlength="3" maxlength="30" required />
      </div>

      <div class="field">
        <label for="display-name">Display Name</label>
        <input id="display-name" v-model="displayName" maxlength="100" />
      </div>

      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" required />
      </div>

      <div class="field">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" minlength="8" required />
      </div>

      <div class="field">
        <label for="bio">Bio (Optional)</label>
        <textarea id="bio" v-model="bio" maxlength="1000" />
      </div>

      <div class="field">
        <label for="profile-picture-url">Profile Picture URL (Optional)</label>
        <input id="profile-picture-url" v-model="profilePictureUrl" type="url" />
      </div>

      <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Creating account...' : 'Register' }}
      </button>

      <p class="muted">
        Already have an account?
        <RouterLink class="link" to="/login">Login</RouterLink>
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
  width: min(580px, 100%);
  padding: 1.25rem;
}
</style>
