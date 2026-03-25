<script setup>
import { computed, onMounted, ref } from 'vue';
import PostCard from '../components/PostCard.vue';
import { usePostsStore } from '../stores/posts';

const postsStore = usePostsStore();

const loading = ref(false);
const errorMessage = ref('');
const page = ref(1);
const limit = 10;

const posts = computed(() => postsStore.feedPosts);
const canLoadMore = computed(() => {
  if (!postsStore.feedMeta) {
    return false;
  }

  return postsStore.feedMeta.page < postsStore.feedMeta.totalPages;
});

const loadFeed = async ({ append = false } = {}) => {
  loading.value = true;
  errorMessage.value = '';

  try {
    await postsStore.fetchFeed({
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
  try {
    await postsStore.toggleLike(post);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleUpdate = async (post, payload) => {
  try {
    await postsStore.updatePost(post.id, payload);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleDelete = async (post) => {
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
  await loadFeed({ append: true });
};

onMounted(async () => {
  page.value = 1;
  await loadFeed();
});
</script>

<template>
  <section class="feed-page">
    <header class="feed-header">
      <h1 class="title-display page-heading">Your Feed</h1>
    </header>

    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

    <div class="feed-list">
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
      Follow writers to populate your feed.
    </p>

    <button v-if="canLoadMore" class="btn btn-secondary load-more" :disabled="loading" @click="handleLoadMore">
      {{ loading ? 'Loading...' : 'Load More' }}
    </button>
  </section>
</template>

<style scoped>
.feed-page {
  display: grid;
  gap: 1rem;
}

.feed-header {
  border-bottom: 1px solid var(--line);
  padding-bottom: 0.7rem;
}

.empty-state {
  padding: 1.2rem 1rem;
  text-align: center;
}

.load-more {
  width: fit-content;
  margin: 0 auto;
}

.feed-list {
  display: grid;
}
</style>
