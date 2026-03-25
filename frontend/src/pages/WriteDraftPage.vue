<script setup>
import { computed, ref, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PostComposer from '../components/PostComposer.vue';
import { isValidPostLane } from '../constants/postLanes';
import { useAuthStore } from '../stores/auth';
import { usePostsStore } from '../stores/posts';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const postsStore = usePostsStore();

const posting = ref(false);
const errorMessage = ref('');

const lane = computed(() => String(route.params.lane || ''));
const displayName = computed(
  () => authStore.user?.displayName || authStore.user?.username || 'Writer'
);

watchEffect(() => {
  if (lane.value && !isValidPostLane(lane.value)) {
    router.replace({ name: 'write' });
  }
});

const handleCreatePost = async (payload) => {
  posting.value = true;
  errorMessage.value = '';

  try {
    const createdPost = await postsStore.createPost({
      ...payload,
      lane: lane.value
    });

    await router.push({
      name: 'post-detail',
      params: { id: createdPost.id }
    });

    return createdPost;
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
    return null;
  } finally {
    posting.value = false;
  }
};
</script>

<template>
  <section class="write-draft-page">
    <PostComposer
      v-if="isValidPostLane(lane)"
      :lane="lane"
      :display-name="displayName"
      :error-message="errorMessage"
      :submitting="posting"
      :submit-post="handleCreatePost"
    />
  </section>
</template>

<style scoped>
.write-draft-page {
  display: grid;
}
</style>
