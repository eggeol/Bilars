<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import PostCard from '../components/PostCard.vue';
import api from '../services/api';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const profile = ref(null);
const posts = ref([]);
const postsMeta = ref(null);
const followers = ref([]);
const following = ref([]);

const loading = ref(false);
const followLoading = ref(false);
const postsLoading = ref(false);
const errorMessage = ref('');
const postsPage = ref(1);
const postsLimit = 10;

const isOwnProfile = computed(
  () => authStore.isAuthenticated && profile.value && Number(profile.value.id) === Number(authStore.user.id)
);

const canLoadMorePosts = computed(() => {
  if (!postsMeta.value) {
    return false;
  }

  return postsMeta.value.page < postsMeta.value.totalPages;
});

const loadFollowLists = async (userId) => {
  const [followersRes, followingRes] = await Promise.all([
    api.get(`/users/${userId}/followers`, { params: { page: 1, limit: 10 } }),
    api.get(`/users/${userId}/following`, { params: { page: 1, limit: 10 } })
  ]);
  followers.value = followersRes.data.data.users;
  following.value = followingRes.data.data.users;
};

const loadProfileData = async ({ resetPosts = true } = {}) => {
  const userId = route.params.id;
  loading.value = true;
  errorMessage.value = '';

  if (resetPosts) {
    postsPage.value = 1;
  }

  try {
    const [profileRes, postsRes] = await Promise.all([
      api.get(`/users/${userId}`),
      api.get(`/users/${userId}/posts`, {
        params: { page: postsPage.value, limit: postsLimit }
      })
    ]);

    profile.value = profileRes.data.data.user;
    posts.value = resetPosts ? postsRes.data.data.posts : [...posts.value, ...postsRes.data.data.posts];
    postsMeta.value = postsRes.data.meta;
    await loadFollowLists(userId);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    loading.value = false;
  }
};

const toggleFollow = async () => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' });
    return;
  }

  if (!profile.value || isOwnProfile.value) {
    return;
  }

  followLoading.value = true;
  try {
    if (profile.value.isFollowing) {
      await api.delete(`/users/${profile.value.id}/follow`);
      profile.value.isFollowing = false;
      profile.value.followersCount = Math.max(profile.value.followersCount - 1, 0);
    } else {
      await api.post(`/users/${profile.value.id}/follow`);
      profile.value.isFollowing = true;
      profile.value.followersCount += 1;
    }

    await loadFollowLists(profile.value.id);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  } finally {
    followLoading.value = false;
  }
};

const handleLike = async (post) => {
  if (!authStore.isAuthenticated) {
    router.push({ name: 'login' });
    return;
  }

  try {
    const response = post.likedByMe
      ? await api.delete(`/posts/${post.id}/like`)
      : await api.post(`/posts/${post.id}/like`);
    Object.assign(post, response.data.data);
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const handleUpdate = async (post, payload) => {
  try {
    const response = await api.put(`/posts/${post.id}`, payload);
    const updatedPost = response.data.data.post;
    posts.value = posts.value.map((item) => (item.id === post.id ? updatedPost : item));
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
    await api.delete(`/posts/${post.id}`);
    posts.value = posts.value.filter((item) => item.id !== post.id);
    if (profile.value && profile.value.postCount > 0) {
      profile.value.postCount -= 1;
    }
  } catch (error) {
    errorMessage.value = error.normalizedMessage;
  }
};

const loadMorePosts = async () => {
  if (!canLoadMorePosts.value) {
    return;
  }

  postsLoading.value = true;
  postsPage.value += 1;
  await loadProfileData({ resetPosts: false });
  postsLoading.value = false;
};

watch(
  () => route.params.id,
  async () => {
    await loadProfileData();
  }
);

onMounted(async () => {
  await loadProfileData();
});
</script>

<template>
  <section class="stack">
    <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

    <article v-if="profile" class="card profile">
      <div class="profile-head">
        <div>
          <h1 class="title-display page-heading">{{ profile.displayName || profile.username }}</h1>
          <p class="muted">@{{ profile.username }}</p>
          <p class="bio">{{ profile.bio || 'No bio yet.' }}</p>
        </div>

        <div class="inline">
          <button
            v-if="!isOwnProfile"
            class="btn"
            :class="profile.isFollowing ? 'btn-secondary' : 'btn-primary'"
            :disabled="followLoading"
            @click="toggleFollow"
          >
            {{ followLoading ? 'Please wait...' : profile.isFollowing ? 'Unfollow' : 'Follow' }}
          </button>

          <RouterLink v-if="isOwnProfile" class="btn btn-secondary" to="/settings">Edit Profile</RouterLink>
        </div>
      </div>

      <div class="inline counts muted">
        <span>{{ profile.postCount }} posts</span>
        <span>{{ profile.followersCount }} followers</span>
        <span>{{ profile.followingCount }} following</span>
      </div>
    </article>

    <section class="follow-grid">
      <article class="card follow-card">
        <h2 class="title-display">Followers</h2>
        <ul>
          <li v-for="user in followers" :key="`follower-${user.id}`">
            <RouterLink class="link" :to="`/profile/${user.id}`">{{ user.displayName || user.username }}</RouterLink>
          </li>
          <li v-if="followers.length === 0" class="muted">No followers yet.</li>
        </ul>
      </article>

      <article class="card follow-card">
        <h2 class="title-display">Following</h2>
        <ul>
          <li v-for="user in following" :key="`following-${user.id}`">
            <RouterLink class="link" :to="`/profile/${user.id}`">{{ user.displayName || user.username }}</RouterLink>
          </li>
          <li v-if="following.length === 0" class="muted">Not following anyone yet.</li>
        </ul>
      </article>
    </section>

    <section class="stack section">
      <h2 class="title-display">Posts</h2>
      <p v-if="loading" class="muted">Loading profile...</p>

      <PostCard
        v-for="post in posts"
        :key="post.id"
        :post="post"
        @like="handleLike"
        @update="handleUpdate"
        @delete="handleDelete"
      />

      <p v-if="!loading && posts.length === 0" class="card muted empty-state">No posts yet.</p>

      <button
        v-if="canLoadMorePosts"
        class="btn btn-secondary load-more"
        :disabled="postsLoading"
        @click="loadMorePosts"
      >
        {{ postsLoading ? 'Loading...' : 'Load More Posts' }}
      </button>
    </section>
  </section>
</template>

<style scoped>
.profile {
  padding: 1.2rem;
  display: grid;
  gap: 1rem;
}

.profile-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.bio {
  white-space: pre-wrap;
  margin: 0.6rem 0 0;
}

.counts {
  gap: 1rem;
}

.follow-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.follow-card {
  padding: 1rem;
}

.follow-card h2 {
  margin-top: 0;
}

.follow-card ul {
  margin: 0.4rem 0 0;
  padding-left: 1rem;
}

.empty-state {
  text-align: center;
  padding: 1rem;
}

.load-more {
  width: fit-content;
  margin: 0 auto;
}

@media (max-width: 780px) {
  .profile-head {
    flex-direction: column;
  }

  .follow-grid {
    grid-template-columns: 1fr;
  }
}
</style>
