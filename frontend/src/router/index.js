import { createRouter, createWebHistory } from 'vue-router';
import ExplorePage from '../pages/ExplorePage.vue';
import FeedPage from '../pages/FeedPage.vue';
import LoginPage from '../pages/LoginPage.vue';
import PostDetailPage from '../pages/PostDetailPage.vue';
import ProfilePage from '../pages/ProfilePage.vue';
import RegisterPage from '../pages/RegisterPage.vue';
import SettingsPage from '../pages/SettingsPage.vue';
import WriteDraftPage from '../pages/WriteDraftPage.vue';
import WriteLanePage from '../pages/WriteLanePage.vue';
import { useAuthStore } from '../stores/auth';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: { guestOnly: true }
  },
  {
    path: '/register',
    name: 'register',
    component: RegisterPage,
    meta: { guestOnly: true }
  },
  {
    path: '/',
    name: 'feed',
    component: FeedPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/write',
    name: 'write',
    component: WriteLanePage,
    meta: { requiresAuth: true }
  },
  {
    path: '/write/:lane',
    name: 'write-draft',
    component: WriteDraftPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/explore',
    name: 'explore',
    component: ExplorePage
  },
  {
    path: '/profile/:id',
    name: 'profile',
    component: ProfilePage
  },
  {
    path: '/settings',
    name: 'settings',
    component: SettingsPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/post/:id',
    name: 'post-detail',
    component: PostDetailPage
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  await authStore.initializeAuth();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login' };
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'feed' };
  }

  return true;
});

export default router;
