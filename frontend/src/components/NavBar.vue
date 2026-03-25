<script setup>
import { computed } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const profilePath = computed(() =>
  authStore.user ? `/profile/${authStore.user.id}` : '/login'
);

const isFeedActive = computed(() => route.name === 'feed');
const isWriteActive = computed(() => route.name === 'write' || route.name === 'write-draft');
const isProfileActive = computed(() => route.name === 'profile' && route.params.id === String(authStore.user?.id ?? ''));

const handleLogout = async () => {
  await authStore.logout();
  router.push({ name: 'login' });
};
</script>

<template>
  <aside class="sidebar">
    <RouterLink to="/" class="brand-link">
      <span class="brand-badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M5 17.5L8.5 6.5M8.5 6.5C9 5.1 10.5 4.35 11.95 4.8C13.4 5.25 14.2 6.73 13.7 8.1L12.2 12.9M8.5 6.5L15.1 8.6M12.2 12.9L9.3 19.9M12.2 12.9L18.7 14.9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span class="brand title-display">Bilars</span>
    </RouterLink>

    <nav class="menu">
      <RouterLink to="/" class="menu-link" :class="{ 'menu-link-active': isFeedActive }">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 8.5H18M6 12H15M6 15.5H13M5 4.5H19V19.5H5V4.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>Feed</span>
      </RouterLink>

      <RouterLink :to="{ name: 'write' }" class="menu-link" :class="{ 'menu-link-active': isWriteActive }">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M14 5L19 10M8.5 19.5H5V16L14.75 6.25C15.75 5.25 17.25 5.25 18.25 6.25V6.25C19.25 7.25 19.25 8.75 18.25 9.75L8.5 19.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span>Write</span>
      </RouterLink>

      <RouterLink :to="profilePath" class="menu-link" :class="{ 'menu-link-active': isProfileActive }">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z" stroke="currentColor" stroke-width="1.5" />
          <path d="M5 20C5 16.6863 8.13401 14 12 14C15.866 14 19 16.6863 19 20" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
        </svg>
        <span>Profile</span>
      </RouterLink>
    </nav>

    <div class="menu-foot">
      <RouterLink to="/settings" class="foot-link">Settings</RouterLink>
      <button class="logout-link" @click="handleLogout">Logout</button>
    </div>
  </aside>
</template>

<style scoped>
.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  width: fit-content;
}

.brand-badge {
  width: 2.15rem;
  height: 2.15rem;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: #5a4031;
  color: #f4ece3;
}

.brand-badge svg {
  width: 1.2rem;
  height: 1.2rem;
}

.brand {
  font-size: 2.2rem;
  letter-spacing: -0.2px;
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  width: 280px;
  height: 100vh;
  border-right: 1px solid var(--line);
  padding: 1.45rem 1.2rem 1.1rem;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.menu {
  display: grid;
  gap: 0.35rem;
}

.menu-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--muted);
  padding: 0.7rem 0.85rem;
  border-radius: 10px;
  font-size: 1.45rem;
  line-height: 1;
}

.menu-link svg {
  width: 1.1rem;
  height: 1.1rem;
}

.menu-link-active {
  color: var(--text);
  background: #ece7e2;
}

.menu-foot {
  margin-top: auto;
  display: grid;
  gap: 0.35rem;
}

.foot-link,
.logout-link {
  color: var(--muted);
  background: transparent;
  border: 0;
  text-align: left;
  padding: 0.2rem 0.35rem;
  font-size: 0.95rem;
  cursor: pointer;
  width: fit-content;
}

.foot-link:hover,
.logout-link:hover {
  color: var(--text);
}

@media (max-width: 960px) {
  .sidebar {
    width: 100%;
    height: auto;
    border-right: 0;
    border-bottom: 1px solid var(--line);
    padding: 0.9rem 0.8rem;
    gap: 0.85rem;
  }

  .brand {
    font-size: 1.8rem;
  }

  .menu {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .menu-link {
    justify-content: center;
    font-size: 1.2rem;
    padding: 0.65rem 0.5rem;
  }

  .menu-foot {
    margin-top: 0;
    display: flex;
    gap: 0.8rem;
  }
}

@media (max-width: 620px) {
  .menu-link svg {
    display: none;
  }
}
</style>
