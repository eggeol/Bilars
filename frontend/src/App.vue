<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { RouterView } from 'vue-router';
import NavBar from './components/NavBar.vue';
import { useAuthStore } from './stores/auth';

const route = useRoute();
const authStore = useAuthStore();

const showSidebar = computed(() => authStore.isAuthenticated && !route.meta.guestOnly);
const isComposeMode = computed(
  () => showSidebar.value && (route.name === 'write' || route.name === 'write-draft')
);
const contentClass = computed(() =>
  [
    'content-shell',
    showSidebar.value ? 'content-shell--with-sidebar' : 'content-shell--guest',
    isComposeMode.value ? 'content-shell--compose' : null
  ].filter(Boolean)
);
</script>

<template>
  <div class="app-shell" :class="{ 'app-shell--sidebar': showSidebar }">
    <NavBar v-if="showSidebar" />
    <main :class="contentClass">
      <RouterView />
    </main>
  </div>
</template>
