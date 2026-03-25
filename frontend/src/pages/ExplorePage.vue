<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import PostCard from '../components/PostCard.vue';
import { useAuthStore } from '../stores/auth';
import { usePostsStore } from '../stores/posts';

const router = useRouter();
const authStore = useAuthStore();
const postsStore = usePostsStore();

const loading = ref(false);
const errorMessage = ref('');
const page = ref(1);
const limit = 10;

const posts = computed(() => postsStore.explorePosts);
const canLoadMore = computed(() => {
  if (!postsStore.exploreMeta) {
    return false;
  }

  return postsStore.exploreMeta.page < postsStore.exploreMeta.totalPages;
});

const loadExplore = async ({ append = false } = {}) => {
  loading.value = true;
  errorMessage.value = '';

  try {
    await postsStore.fetchExplore({
      page: page.value,
      limit,
      append
    });
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    loading.value = false;
  }
};

const handleLike = async (post) => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' });
    return;
  }

  try {
    await postsStore.toggleLike(post);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleUpdate = async (post, payload) => {
  if (!authStore.isAuthenticated) {
    return;
  }

  try {
    await postsStore.updatePost(post.id, payload);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleDelete = async (post) => {
  if (!authStore.isAuthenticated) {
    return;
  }

  const confirmed = window.confirm('Delete this post permanently?');
  if (!confirmed) {
    return;
  }

  try {
    await postsStore.deletePost(post.id);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleLoadMore = async () => {
  page.value += 1;
  await loadExplore({ append: true });
};

onMounted(async () => {
  page.value = 1;
  await loadExplore();
});
</script>

<template>
  <section class="stack">
    <header>
      <h1 class="title-display page-heading">Explore Works</h1>
      <p class="muted">Public posts from across the platform.</p>
    </header>

    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

    <div class="stack">
      <PostCard
        v-for="post in posts"
        :key="post.id"
        :post="post"
        @like="handleLike"
        @update="handleUpdate"
        @delete="handleDelete"
      />
    </div>

    <p v-if="!loading && posts.length === 0" class="muted card empty-state">
      No posts found.
    </p>

    <button v-if="canLoadMore" class="btn btn-secondary load-more" :disabled="loading" @click="handleLoadMore">
      {{ loading ? 'Loading...' : 'Load More' }}
    </button>
  </section>
</template>

<style scoped>
.empty-state {
  padding: 1rem;
  text-align: center;
}

.load-more {
  width: fit-content;
  margin: 0 auto;
}
</style>
