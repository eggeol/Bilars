<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { getPostLaneConfig, POST_LANES } from '../constants/postLanes';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

const displayName = computed(
  () => authStore.user?.displayName || authStore.user?.username || 'Writer'
);

const lanes = POST_LANES.map((lane) => ({
  key: lane,
  ...getPostLaneConfig(lane)
}));
</script>

<template>
  <section class="write-home">
    <header class="write-hero card">
      <div class="hero-copy">
        <p class="eyebrow">Writing Lanes</p>
        <h1 class="title-display hero-title">Choose how this post should live on the page.</h1>
        <p class="muted hero-text">
          Pick a lane first. The draft opens on a separate page and the published post keeps that format.
        </p>
      </div>

      <div class="hero-side">
        <span class="writer-chip">Writing as {{ displayName }}</span>
        <p class="muted side-note">Three lanes only: poem, story, and lyrics.</p>
      </div>
    </header>

    <div class="lane-grid">
      <RouterLink
        v-for="lane in lanes"
        :key="lane.key"
        class="lane-card card"
        :class="`lane-card--${lane.key}`"
        :to="{ name: 'write-draft', params: { lane: lane.key } }"
      >
        <span class="lane-preview" aria-hidden="true">
          <span v-if="lane.key === 'story'" class="preview-book">
            <span class="preview-book-page" />
            <span class="preview-book-page preview-book-page-alt" />
          </span>
          <span v-else class="preview-sheet" :class="`preview-sheet--${lane.key}`">
            <span class="preview-ribbon" />
            <span class="preview-line preview-line-title" />
            <span class="preview-line" />
            <span class="preview-line" />
            <span class="preview-line preview-line-short" />
          </span>
        </span>

        <span class="lane-copy">
          <strong class="lane-title title-display">{{ lane.label }}</strong>
          <span class="lane-note">{{ lane.chooserNote }}</span>
          <p class="lane-description">{{ lane.description }}</p>
        </span>

        <span class="lane-action">Open {{ lane.label.toLowerCase() }} draft</span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped>
.write-home {
  display: grid;
  gap: 1.2rem;
}

.write-hero {
  display: flex;
  justify-content: space-between;
  gap: 1.2rem;
  padding: 1.2rem 1.3rem;
  background:
    radial-gradient(circle at top left, rgba(255, 255, 255, 0.94), transparent 34%),
    linear-gradient(135deg, #fbf6ef 0%, #eee1cf 100%);
  box-shadow: 0 18px 36px rgba(90, 64, 49, 0.06);
}

.hero-copy {
  display: grid;
  gap: 0.5rem;
}

.eyebrow {
  margin: 0;
  font-size: 0.74rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #887767;
}

.hero-title {
  margin: 0;
  max-width: 12ch;
  font-size: 3rem;
  line-height: 0.94;
}

.hero-text,
.side-note {
  margin: 0;
  max-width: 44ch;
}

.hero-side {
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

.lane-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.lane-card {
  min-height: 27rem;
  display: grid;
  align-content: start;
  gap: 1rem;
  padding: 1rem;
  transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
}

.lane-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 34px rgba(83, 62, 45, 0.08);
}

.lane-card--poem {
  background: linear-gradient(180deg, #fbf6ef 0%, #fffdfa 100%);
}

.lane-card--story {
  background: linear-gradient(180deg, #f0f5f6 0%, #fffdfa 100%);
}

.lane-card--lyrics {
  background: linear-gradient(180deg, #f7edf1 0%, #fffdfa 100%);
}

.lane-preview {
  min-height: 13rem;
  display: grid;
  place-items: center;
}

.preview-sheet {
  width: 72%;
  aspect-ratio: 4 / 5;
  border-radius: 20px;
  border: 1px solid rgba(97, 71, 55, 0.12);
  padding: 1rem;
  display: grid;
  align-content: start;
  gap: 0.55rem;
  background: linear-gradient(180deg, #ffffff 0%, #f8f0e6 100%);
}

.preview-sheet--lyrics {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(250, 235, 241, 0.95) 100%);
  box-shadow: inset 0 0 0 1px rgba(138, 79, 98, 0.06);
}

.preview-ribbon {
  width: 36%;
  height: 5px;
  border-radius: 999px;
  background: #6f4c3f;
}

.lane-card--story .preview-ribbon {
  background: #44616f;
}

.lane-card--lyrics .preview-ribbon {
  background: #8a4f62;
}

.preview-line {
  height: 10px;
  border-radius: 999px;
  background: rgba(72, 54, 42, 0.12);
}

.preview-line-title {
  width: 74%;
  height: 13px;
}

.preview-line-short {
  width: 52%;
}

.preview-book {
  width: 84%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.8rem;
}

.preview-book-page {
  aspect-ratio: 0.78;
  border-radius: 16px;
  border: 1px solid rgba(68, 97, 111, 0.15);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(236, 244, 246, 0.95) 100%);
  box-shadow: inset -18px 0 22px rgba(68, 97, 111, 0.05);
}

.preview-book-page-alt {
  box-shadow: inset 18px 0 22px rgba(68, 97, 111, 0.05);
}

.lane-copy {
  display: grid;
  gap: 0.3rem;
}

.lane-title {
  font-size: 2rem;
  color: var(--text);
}

.lane-note {
  color: #7c6d62;
  font-size: 0.94rem;
}

.lane-description {
  margin: 0;
  color: #56493f;
}

.lane-action {
  margin-top: auto;
  width: fit-content;
  border-bottom: 1px solid currentColor;
  color: #5a4031;
  font-size: 0.94rem;
}

@media (max-width: 1040px) {
  .lane-grid {
    grid-template-columns: 1fr;
  }

  .lane-card {
    min-height: auto;
    grid-template-columns: 180px minmax(0, 1fr);
    align-items: center;
  }

  .lane-action {
    grid-column: 2;
  }
}

@media (max-width: 760px) {
  .write-hero {
    display: grid;
    grid-template-columns: 1fr;
  }

  .hero-side {
    justify-items: start;
  }

  .hero-title {
    font-size: 2.35rem;
  }

  .lane-card {
    grid-template-columns: 1fr;
  }

  .lane-action {
    grid-column: auto;
  }
}
</style>
