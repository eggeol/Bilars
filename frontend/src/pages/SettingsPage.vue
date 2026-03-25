<script setup>
import { onMounted, ref } from 'vue';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

const displayName = ref('');
const bio = ref('');
const profilePictureUrl = ref('');
const loading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const loadInitialData = () => {
  if (!authStore.user) {
    return;
  }

  displayName.value = authStore.user.displayName || '';
  bio.value = authStore.user.bio || '';
  profilePictureUrl.value = authStore.user.profilePictureUrl || '';
};

const handleSave = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    await authStore.updateProfile({
      displayName: displayName.value,
      bio: bio.value,
      profilePictureUrl: profilePictureUrl.value
    });
    successMessage.value = 'Profile updated successfully.';
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    loading.value = false;
  }
};

onMounted(loadInitialData);
</script>

<template>
  <section class="stack">
    <header>
      <h1 class="title-display page-heading">Profile Settings</h1>
      <p class="muted">Update your public profile details.</p>
    </header>

    <form class="card settings-form stack" @submit.prevent="handleSave">
      <div class="field">
        <label for="display-name">Display Name</label>
        <input id="display-name" v-model="displayName" maxlength="100" required />
      </div>

      <div class="field">
        <label for="bio">Bio</label>
        <textarea id="bio" v-model="bio" maxlength="1000" />
      </div>

      <div class="field">
        <label for="profile-picture-url">Profile Picture URL</label>
        <input id="profile-picture-url" v-model="profilePictureUrl" type="url" />
      </div>

      <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
      <p v-if="successMessage" class="success-text">{{ successMessage }}</p>

      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Saving...' : 'Save Changes' }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.settings-form {
  max-width: 680px;
  padding: 1.15rem;
}
</style>
