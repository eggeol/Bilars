<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { getPostLaneConfig } from '../constants/postLanes';

const props = defineProps({
  lane: {
    type: String,
    required: true
  },
  displayName: {
    type: String,
    default: 'Writer'
  },
  errorMessage: {
    type: String,
    default: ''
  },
  submitting: {
    type: Boolean,
    default: false
  },
  submitPost: {
    type: Function,
    required: true
  }
});

const title = ref('');
const content = ref('');

const laneConfig = computed(() => getPostLaneConfig(props.lane));
const wordCount = computed(() => {
  const tokens = `${title.value} ${content.value}`.trim().match(/\S+/g);
  return tokens ? tokens.length : 0;
});
const characterCount = computed(() => content.value.length);
const readTimeLabel = computed(() => {
  if (wordCount.value === 0) {
    return 'No read time yet';
  }

  const minutes = Math.max(1, Math.ceil(wordCount.value / 220));
  return `${minutes} min read`;
});
const readinessLabel = computed(() => {
  if (!title.value.trim() && !content.value.trim()) {
    return 'This draft page wakes up once you start writing.';
  }

  if (!title.value.trim()) {
    return 'The piece is there, but it still wants a title.';
  }

  if (wordCount.value < 40) {
    return 'The idea is on the page. Give it a little more body before publishing.';
  }

  return 'The structure is there. When the ending feels earned, send it.';
});

const resetDraft = () => {
  title.value = '';
  content.value = '';
};

const handleSubmit = async () => {
  const payload = {
    title: title.value.trim(),
    content: content.value.trim()
  };

  if (!payload.title || !payload.content) {
    return;
  }

  await props.submitPost(payload);
};
</script>

<template>
  <section class="draft-shell" :class="`draft-shell--${lane}`">
    <header class="draft-header card">
      <div class="draft-copy">
        <p class="eyebrow">{{ laneConfig.draftLabel }}</p>
        <h1 class="title-display draft-title">{{ laneConfig.heading }}</h1>
        <p class="muted draft-text">{{ laneConfig.description }}</p>
      </div>

      <div class="draft-meta">
        <span class="writer-chip">Writing as {{ displayName }}</span>
        <RouterLink :to="{ name: 'write' }" class="change-link">Change writing lane</RouterLink>
      </div>
    </header>

    <section class="draft-layout">
      <form class="draft-card" :class="`draft-card--${lane}`" @submit.prevent="handleSubmit">
        <div class="draft-toolbar">
          <div class="toolbar-meta">
            <span class="lane-chip">{{ laneConfig.label }}</span>
            <span>{{ laneConfig.draftHint }}</span>
          </div>

          <div class="toolbar-actions">
            <button class="btn btn-secondary" type="button" @click="resetDraft">Clear</button>
            <button class="btn btn-primary" type="submit" :disabled="submitting">
              {{ submitting ? 'Publishing...' : 'Publish post' }}
            </button>
          </div>
        </div>

        <div class="draft-page" :class="`draft-page--${lane}`">
          <label class="sr-only" for="title">Title</label>
          <input
            id="title"
            v-model="title"
            class="doc-title"
            :class="`doc-title--${lane}`"
            maxlength="160"
            :placeholder="laneConfig.titlePlaceholder"
            required
            spellcheck="true"
          />

          <p class="doc-prompt">{{ laneConfig.prompt }}</p>

          <label class="sr-only" for="content">Content</label>
          <textarea
            id="content"
            v-model="content"
            class="doc-body"
            :class="`doc-body--${lane}`"
            maxlength="20000"
            :placeholder="laneConfig.contentPlaceholder"
            required
            spellcheck="true"
          />
        </div>

        <div class="draft-status">
          <div class="status-row">
            <span class="status-chip">{{ wordCount }} words</span>
            <span class="status-chip">{{ readTimeLabel }}</span>
            <span class="status-chip">{{ 20000 - characterCount }} chars left</span>
          </div>

          <p v-if="errorMessage" class="error-text draft-error">{{ errorMessage }}</p>
        </div>
      </form>

      <aside class="draft-notes">
        <article class="card note-card">
          <p class="eyebrow">Lane notes</p>
          <ul class="note-list">
            <li v-for="item in laneConfig.guidance" :key="item">{{ item }}</li>
          </ul>
        </article>

        <article class="card note-card">
          <p class="eyebrow">Draft pulse</p>
          <p class="muted note-text">{{ readinessLabel }}</p>
        </article>
      </aside>
    </section>
  </section>
</template>

<style scoped>
.draft-shell {
  display: grid;
  gap: 1.2rem;
  padding-bottom: 1rem;
}

.draft-header {
  display: flex;
  justify-content: space-between;
  gap: 1.2rem;
  padding: 1.15rem 1.25rem;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.95), transparent 34%),
    linear-gradient(135deg, #fbf7f2 0%, #f0e2d4 100%);
  box-shadow: 0 18px 36px rgba(80, 59, 42, 0.06);
}

.draft-shell--story .draft-header {
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.95), transparent 34%),
    linear-gradient(135deg, #f4f8f9 0%, #ddebed 100%);
}

.draft-shell--lyrics .draft-header {
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.95), transparent 34%),
    linear-gradient(135deg, #fbf4f7 0%, #eedbe3 100%);
}

.draft-copy {
  display: grid;
  gap: 0.45rem;
}

.eyebrow {
  margin: 0;
  font-size: 0.74rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #887767;
}

.draft-title {
  margin: 0;
  max-width: 12ch;
  font-size: 3rem;
  line-height: 0.94;
}

.draft-text,
.note-text {
  margin: 0;
  max-width: 50ch;
}

.draft-meta {
  display: grid;
  justify-items: end;
  align-content: start;
  gap: 0.75rem;
}

.writer-chip {
  border: 1px solid #ded1c2;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #5a4031;
  padding: 0.45rem 0.8rem;
  font-size: 0.9rem;
}

.change-link {
  color: var(--accent);
  border-bottom: 1px solid currentColor;
  font-size: 0.94rem;
}

.draft-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 290px;
  gap: 1.15rem;
  align-items: start;
}

.draft-card {
  border: 1px solid #e1d7cd;
  border-radius: 22px;
  overflow: hidden;
  background: #fffdfa;
  box-shadow: 0 28px 56px rgba(82, 61, 44, 0.1);
}

.draft-card--poem {
  background: linear-gradient(180deg, #f8f1e8 0%, #fffdfb 13%, #fffdfb 100%);
}

.draft-card--story {
  background: linear-gradient(180deg, #eef5f6 0%, #fffefb 13%, #fffefb 100%);
}

.draft-card--lyrics {
  background: linear-gradient(180deg, #f6edf1 0%, #fffdfb 13%, #fffdfb 100%);
}

.draft-toolbar {
  padding: 0.9rem 1rem;
  border-bottom: 1px solid #e7ddd3;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.toolbar-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  align-items: center;
  color: #7b6b60;
  font-size: 0.84rem;
}

.lane-chip,
.status-chip {
  border-radius: 999px;
  padding: 0.28rem 0.58rem;
}

.lane-chip {
  border: 1px solid #ddd0c1;
  background: #fff;
  color: #5a4031;
  font-weight: 600;
}

.toolbar-actions {
  display: flex;
  gap: 0.6rem;
}

.draft-page {
  min-height: 720px;
  padding: 1.9rem 2.4rem 1.55rem;
  display: grid;
  align-content: start;
}

.draft-page--poem,
.draft-page--lyrics {
  justify-items: center;
}

.doc-title,
.doc-body {
  width: 100%;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--text);
}

.doc-title::placeholder,
.doc-body::placeholder {
  color: #b4a79a;
}

.doc-title:focus,
.doc-body:focus {
  outline: none;
}

.doc-title {
  font-family: var(--font-display);
  letter-spacing: -0.02em;
}

.doc-title--poem,
.doc-title--lyrics {
  max-width: 26rem;
  text-align: center;
  font-size: 3.3rem;
  line-height: 0.96;
}

.doc-title--story {
  font-size: 3.4rem;
  line-height: 0.96;
}

.doc-prompt {
  margin: 0.85rem 0 1rem;
  max-width: 58ch;
  color: #8a7a6e;
}

.doc-body {
  resize: vertical;
  font-size: 1.12rem;
}

.doc-body--poem {
  max-width: 19rem;
  min-height: 32rem;
  line-height: 2.05rem;
  text-align: center;
}

.doc-body--story {
  min-height: 32rem;
  line-height: 2rem;
}

.doc-body--lyrics {
  max-width: 23rem;
  min-height: 32rem;
  line-height: 2rem;
  letter-spacing: 0.01em;
}

.draft-status {
  display: grid;
  gap: 0.55rem;
  padding: 0.85rem 1rem 1rem;
  border-top: 1px solid #ece3db;
}

.status-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.status-chip {
  background: #f7efe6;
  border: 1px solid #e4d7c7;
  color: #6f5f53;
  font-size: 0.84rem;
}

.draft-error {
  margin: 0;
}

.draft-notes {
  display: grid;
  gap: 1rem;
  position: sticky;
  top: 1rem;
}

.note-card {
  display: grid;
  gap: 0.7rem;
  padding: 1rem 1rem 1.1rem;
  background: linear-gradient(180deg, #fbf6f0 0%, #f3eadf 100%);
}

.note-list {
  margin: 0;
  padding-left: 1.1rem;
  display: grid;
  gap: 0.45rem;
  color: #56493f;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

@media (max-width: 1040px) {
  .draft-layout {
    grid-template-columns: 1fr;
  }

  .draft-notes {
    position: static;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .draft-header,
  .draft-toolbar {
    display: grid;
    grid-template-columns: 1fr;
  }

  .draft-meta {
    justify-items: start;
  }

  .draft-page {
    min-height: auto;
    padding: 1.35rem 1.15rem 1.2rem;
  }

  .draft-title,
  .doc-title--poem,
  .doc-title--story,
  .doc-title--lyrics {
    font-size: 2.45rem;
  }
}

@media (max-width: 640px) {
  .draft-notes {
    grid-template-columns: 1fr;
  }

  .toolbar-actions {
    width: 100%;
  }

  .toolbar-actions .btn {
    flex: 1;
  }
}
</style>
