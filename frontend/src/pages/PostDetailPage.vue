<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import PostCard from '../components/PostCard.vue';
import { useAuthStore } from '../stores/auth';
import { usePostsStore } from '../stores/posts';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const postsStore = usePostsStore();

const loading = ref(false);
const commentLoading = ref(false);
const commentText = ref('');
const errorMessage = ref('');

const post = computed(() => postsStore.activePost);
const comments = computed(() => postsStore.comments);

const loadPostData = async () => {
  const postId = Number(route.params.id);
  loading.value = true;
  errorMessage.value = '';

  try {
    await Promise.all([postsStore.fetchPost(postId), postsStore.fetchComments(postId)]);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    loading.value = false;
  }
};

const handleLike = async (targetPost) => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' });
    return;
  }

  try {
    await postsStore.toggleLike(targetPost);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleUpdate = async (targetPost, payload) => {
  try {
    await postsStore.updatePost(targetPost.id, payload);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleDelete = async (targetPost) => {
  const confirmed = window.confirm('Delete this post permanently?');
  if (!confirmed) {
    return;
  }

  try {
    await postsStore.deletePost(targetPost.id);
    router.push({ name: 'feed' });
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleCommentSubmit = async () => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' });
    return;
  }

  if (!commentText.value.trim()) {
    return;
  }

  commentLoading.value = true;
  errorMessage.value = '';
  try {
    await postsStore.addComment(Number(route.params.id), commentText.value);
    commentText.value = '';
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    commentLoading.value = false;
  }
};

const handleCommentDelete = async (commentId) => {
  const confirmed = window.confirm('Delete this comment?');
  if (!confirmed) {
    return;
  }

  try {
    await postsStore.deleteComment(commentId, Number(route.params.id));
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

watch(
  () => route.params.id,
  async () => {
    await loadPostData();
  }
);

onMounted(async () => {
  await loadPostData();
});
</script>

<template>
  <section class="stack">
    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
    <p v-if="loading" class="muted">Loading post...</p>

    <PostCard
      v-if="post"
      :post="post"
      @like="handleLike"
      @update="handleUpdate"
      @delete="handleDelete"
    />

    <section class="card comments">
      <h2 class="title-display">Comments</h2>

      <form class="stack" @submit.prevent="handleCommentSubmit">
        <div class="field">
          <label for="comment">Add Comment</label>
          <textarea id="comment" v-model="commentText" maxlength="2000" required />
        </div>
        <button class="btn btn-primary" type="submit" :disabled="commentLoading">
          {{ commentLoading ? 'Posting...' : 'Post Comment' }}
        </button>
      </form>

      <div class="stack section">
        <article v-for="comment in comments" :key="comment.id" class="comment-item">
          <div class="comment-head">
            <RouterLink class="link" :to="`/profile/${comment.author.id}`">
              {{ comment.author.displayName || comment.author.username }}
            </RouterLink>
            <span class="muted">{{ new Date(comment.createdAt).toLocaleString() }}</span>
          </div>
          <p>{{ comment.content }}</p>
          <button v-if="comment.canDelete" class="btn btn-danger" @click="handleCommentDelete(comment.id)">
            Delete
          </button>
        </article>

        <p v-if="comments.length === 0" class="muted">No comments yet.</p>
      </div>
    </section>
  </section>
</template>

<style scoped>
.comments {
  padding: 1.1rem;
}

.comments h2 {
  margin-top: 0;
}

.comment-item {
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 0.8rem;
  background: #fffdfa;
}

.comment-head {
  display: flex;
  justify-content: space-between;
  gap: 0.8rem;
}

.comment-item p {
  margin: 0.45rem 0 0.6rem;
  white-space: pre-wrap;
}
</style>
