<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { getPostLaneConfig, isValidPostLane } from '../constants/postLanes';

const props = defineProps({
  post: {
    type: Object,
    required: true
  },
  interactive: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['like', 'delete', 'update']);

const isEditing = ref(false);
const editTitle = ref('');
const editContent = ref('');

const postLane = computed(() => (isValidPostLane(props.post.lane) ? props.post.lane : 'poem'));
const laneConfig = computed(() => getPostLaneConfig(postLane.value));

const relativeDate = computed(() => {
  const value = new Date(props.post.createdAt);
  if (Number.isNaN(value.getTime())) {
    return '';
  }

  const diffMs = value.getTime() - Date.now();
  const divisions = [
    ['year', 1000 * 60 * 60 * 24 * 365],
    ['month', 1000 * 60 * 60 * 24 * 30],
    ['day', 1000 * 60 * 60 * 24],
    ['hour', 1000 * 60 * 60],
    ['minute', 1000 * 60]
  ];
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  for (const [unit, ms] of divisions) {
    if (Math.abs(diffMs) >= ms || unit === 'minute') {
      return formatter.format(Math.round(diffMs / ms), unit);
    }
  }

  return 'just now';
});

const postTags = computed(() => {
  const tokens = `${props.post.title} ${props.post.content}`
    .toLowerCase()
    .match(/[a-z0-9]+/g);

  if (!tokens || tokens.length === 0) {
    return [laneConfig.value.label.toLowerCase()];
  }

  const ignored = new Set([
    'with',
    'from',
    'that',
    'this',
    'have',
    'your',
    'what',
    'when',
    'where',
    'were',
    'there',
    'which',
    'would',
    'could',
    'about',
    'their',
    'after',
    'before',
    'into',
    'over',
    'under',
    'the',
    'and'
  ]);

  const unique = [laneConfig.value.label.toLowerCase()];
  for (const token of tokens) {
    if (token.length < 4 || ignored.has(token) || unique.includes(token)) {
      continue;
    }

    unique.push(token);
    if (unique.length === 3) {
      break;
    }
  }

  return unique;
});

const storyParagraphs = computed(() => {
  const paragraphs = props.post.content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return paragraphs.length ? paragraphs : [props.post.content];
});

const authorName = computed(() => props.post.author.displayName || props.post.author.username);

const beginEdit = () => {
  editTitle.value = props.post.title;
  editContent.value = props.post.content;
  isEditing.value = true;
};

const cancelEdit = () => {
  isEditing.value = false;
};

const submitEdit = () => {
  emit('update', props.post, {
    title: editTitle.value.trim(),
    content: editContent.value.trim()
  });
  isEditing.value = false;
};
</script>

<template>
  <article class="post" :class="`post--${postLane}`">
    <div class="post-head">
      <RouterLink :to="`/profile/${post.author.id}`" class="avatar">
        <img v-if="post.author.profilePictureUrl" :src="post.author.profilePictureUrl" :alt="authorName" />
        <span v-else>{{ authorName.slice(0, 1).toUpperCase() }}</span>
      </RouterLink>

      <div class="author-meta">
        <RouterLink :to="`/profile/${post.author.id}`" class="author">
          {{ authorName }}
        </RouterLink>

        <div class="muted handle">
          @{{ post.author.username }} / {{ relativeDate }} / {{ laneConfig.label }}
        </div>
      </div>

      <button class="ghost-icon" type="button" aria-label="Bookmark post">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7 4.5H17V20L12 16.8L7 20V4.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <div v-if="!isEditing" class="post-main">
      <span class="lane-chip" :class="`lane-chip--${postLane}`">{{ laneConfig.label }}</span>
      <RouterLink :to="`/post/${post.id}`" class="title-display post-title link">
        {{ post.title }}
      </RouterLink>

      <div class="post-frame" :class="`post-frame--${postLane}`">
        <div v-if="postLane === 'story'" class="story-body">
          <p v-for="(paragraph, index) in storyParagraphs" :key="`${post.id}-${index}`">
            {{ paragraph }}
          </p>
        </div>
        <p v-else class="post-content" :class="`post-content--${postLane}`">{{ post.content }}</p>
      </div>
    </div>

    <form v-else class="edit-form" @submit.prevent="submitEdit">
      <div class="field">
        <label for="edit-title">Title</label>
        <input id="edit-title" v-model="editTitle" maxlength="160" required />
      </div>

      <div class="field">
        <label for="edit-content">Content</label>
        <textarea id="edit-content" v-model="editContent" maxlength="20000" required />
      </div>

      <div class="inline">
        <button class="btn btn-primary" type="submit">Save</button>
        <button class="btn btn-secondary" type="button" @click="cancelEdit">Cancel</button>
      </div>
    </form>

    <div v-if="!isEditing" class="tags">
      <span v-for="tag in postTags" :key="`${post.id}-${tag}`">#{{ tag }}</span>
    </div>

    <div class="actions">
      <button class="action-link" :disabled="!interactive" @click="emit('like', post)">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 20C12 20 4.5 15.6 4.5 9.7C4.5 7.1 6.5 5 9 5C10.6 5 11.8 5.8 12.5 7C13.2 5.8 14.4 5 16 5C18.5 5 20.5 7.1 20.5 9.7C20.5 15.6 13 20 13 20H12Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
        <span>{{ post.likeCount }}</span>
      </button>

      <RouterLink :to="`/post/${post.id}`" class="action-link">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 12C4 7.8 7.6 4.5 12 4.5C16.4 4.5 20 7.8 20 12C20 16.2 16.4 19.5 12 19.5C11 19.5 10 19.3 9.1 18.9L5.5 20L6.4 16.8C4.9 15.6 4 13.9 4 12Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
        <span>{{ post.commentCount }}</span>
      </RouterLink>

      <button class="action-link action-link-share" type="button">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7.5 13.5L16.5 18.5M16.5 5.5L7.5 10.5M6 12C7.10457 12 8 11.1046 8 10C8 8.89543 7.10457 8 6 8C4.89543 8 4 8.89543 4 10C4 11.1046 4.89543 12 6 12ZM18 7.5C19.1046 7.5 20 6.60457 20 5.5C20 4.39543 19.1046 3.5 18 3.5C16.8954 3.5 16 4.39543 16 5.5C16 6.60457 16.8954 7.5 18 7.5ZM18 20.5C19.1046 20.5 20 19.6046 20 18.5C20 17.3954 19.1046 16.5 18 16.5C16.8954 16.5 16 17.3954 16 18.5C16 19.6046 16.8954 20.5 18 20.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <template v-if="post.canEdit && interactive && !isEditing">
        <button class="action-edit" @click="beginEdit">Edit</button>
        <button class="action-delete" @click="emit('delete', post)">Delete</button>
      </template>
    </div>
  </article>
</template>

<style scoped>
.post {
  padding: 1.25rem 0 1rem;
  display: grid;
  gap: 0.8rem;
  border-bottom: 1px solid var(--line);
}

.post-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.avatar {
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 999px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: #dfd8d0;
  color: #473a31;
  font-size: 1rem;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-meta {
  display: grid;
  gap: 0.08rem;
}

.author {
  font-family: var(--font-body);
  font-size: 1.3rem;
  font-weight: 600;
}

.handle {
  font-size: 1.02rem;
}

.post-main {
  margin-left: 3.3rem;
  display: grid;
  gap: 0.65rem;
}

.lane-chip {
  width: fit-content;
  border-radius: 999px;
  padding: 0.22rem 0.6rem;
  font-size: 0.77rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid #e0d2c5;
  background: #f9f1e7;
  color: #6b4a3c;
}

.lane-chip--story {
  background: #e8f1f3;
  border-color: #c5d8dd;
  color: #44616f;
}

.lane-chip--lyrics {
  background: #f6e8ed;
  border-color: #e3cad4;
  color: #8a4f62;
}

.post-title {
  font-size: 2rem;
  width: fit-content;
  color: var(--text);
}

.post-frame {
  width: 100%;
  border: 1px solid #eadfd4;
  background: #fffdfa;
  box-shadow: 0 14px 28px rgba(91, 67, 50, 0.05);
}

.post-frame--poem {
  max-width: 24rem;
  min-height: 20rem;
  border-radius: 26px;
  padding: 1.9rem 1.55rem;
  background: linear-gradient(180deg, #fffdfa 0%, #f8efe5 100%);
  display: grid;
  align-content: center;
}

.post-frame--story {
  max-width: 100%;
  border-radius: 18px;
  padding: 1.6rem 1.8rem;
  background: linear-gradient(180deg, #fffefc 0%, #eef5f6 100%);
}

.post-frame--lyrics {
  max-width: 26rem;
  border-radius: 24px;
  padding: 1.7rem 1.45rem;
  background: linear-gradient(180deg, #fffdfc 0%, #f6e9ee 100%);
  border-left: 4px solid #8a4f62;
}

.post-content {
  white-space: pre-wrap;
  margin: 0;
  color: #3f362f;
}

.post-content--poem {
  text-align: center;
  font-size: 1.25rem;
  line-height: 2rem;
}

.post-content--lyrics {
  font-size: 1.12rem;
  line-height: 1.95rem;
  letter-spacing: 0.01em;
}

.story-body {
  display: grid;
  gap: 1rem;
}

.story-body p {
  margin: 0;
  white-space: pre-wrap;
  font-size: 1.08rem;
  line-height: 1.95rem;
  text-align: justify;
  text-indent: 1.25rem;
  color: #32424a;
}

.story-body p:first-child::first-letter {
  float: left;
  font-family: var(--font-display);
  font-size: 3.1rem;
  line-height: 0.9;
  padding-right: 0.35rem;
  color: #44616f;
  text-indent: 0;
}

.tags {
  margin-left: 3.3rem;
  display: flex;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.tags span {
  border: 1px solid #e6dfd8;
  background: #f6f2ee;
  color: #8a7b6e;
  border-radius: 5px;
  padding: 0.16rem 0.45rem;
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.actions {
  display: flex;
  align-items: center;
  gap: 1.05rem;
  flex-wrap: wrap;
  margin-left: 3.3rem;
}

.edit-form {
  background: #faf7f3;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  padding: 0.8rem;
  margin-left: 3.3rem;
  display: grid;
  gap: 0.8rem;
}

.ghost-icon {
  margin-left: auto;
  background: transparent;
  border: 0;
  color: var(--muted);
  padding: 0.2rem;
  cursor: pointer;
}

.ghost-icon svg {
  width: 1.05rem;
  height: 1.05rem;
}

.action-link {
  border: 0;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  font-size: 1rem;
  cursor: pointer;
  padding: 0;
}

.action-link svg {
  width: 1.08rem;
  height: 1.08rem;
}

.action-link-share {
  margin-left: auto;
}

.action-edit,
.action-delete {
  border: 0;
  background: transparent;
  padding: 0;
  font-size: 0.93rem;
  cursor: pointer;
}

.action-edit {
  color: var(--muted);
}

.action-delete {
  color: var(--danger);
}

@media (max-width: 640px) {
  .post-main,
  .tags,
  .actions,
  .edit-form {
    margin-left: 0;
  }

  .post-frame--poem,
  .post-frame--lyrics {
    max-width: 100%;
  }
}
</style>
