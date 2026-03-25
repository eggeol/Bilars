import { defineStore } from 'pinia';
import api from '../services/api';

const applyPostPatch = (post, patch) => {
  post.likeCount = patch.likeCount;
  post.likedByMe = patch.likedByMe;
};

export const usePostsStore = defineStore('posts', {
  state: () => ({
    feedPosts: [],
    explorePosts: [],
    activePost: null,
    comments: [],
    feedMeta: null,
    exploreMeta: null,
    commentsMeta: null
  }),
  actions: {
    async fetchFeed({ page = 1, limit = 10, append = false } = {}) {
      const response = await api.get('/posts/feed', { params: { page, limit } });
      const posts = response.data.data.posts;
      this.feedPosts = append ? [...this.feedPosts, ...posts] : posts;
      this.feedMeta = response.data.meta;
      return posts;
    },

    async fetchExplore({ page = 1, limit = 10, append = false } = {}) {
      const response = await api.get('/posts/explore', { params: { page, limit } });
      const posts = response.data.data.posts;
      this.explorePosts = append ? [...this.explorePosts, ...posts] : posts;
      this.exploreMeta = response.data.meta;
      return posts;
    },

    async fetchPost(postId) {
      const response = await api.get(`/posts/${postId}`);
      this.activePost = response.data.data.post;
      return this.activePost;
    },

    async createPost(payload) {
      const response = await api.post('/posts', payload);
      const post = response.data.data.post;
      this.feedPosts = [post, ...this.feedPosts];
      return post;
    },

    async updatePost(postId, payload) {
      const response = await api.put(`/posts/${postId}`, payload);
      const post = response.data.data.post;
      this.feedPosts = this.feedPosts.map((item) => (item.id === post.id ? post : item));
      this.explorePosts = this.explorePosts.map((item) => (item.id === post.id ? post : item));
      if (this.activePost?.id === post.id) {
        this.activePost = post;
      }
      return post;
    },

    async deletePost(postId) {
      await api.delete(`/posts/${postId}`);
      this.feedPosts = this.feedPosts.filter((post) => post.id !== postId);
      this.explorePosts = this.explorePosts.filter((post) => post.id !== postId);
      if (this.activePost?.id === postId) {
        this.activePost = null;
      }
    },

    async toggleLike(post) {
      if (!post.likedByMe) {
        const response = await api.post(`/posts/${post.id}/like`);
        applyPostPatch(post, response.data.data);
      } else {
        const response = await api.delete(`/posts/${post.id}/like`);
        applyPostPatch(post, response.data.data);
      }

      if (this.activePost?.id === post.id) {
        this.activePost.likedByMe = post.likedByMe;
        this.activePost.likeCount = post.likeCount;
      }
    },

    async fetchComments(postId, { page = 1, limit = 20 } = {}) {
      const response = await api.get(`/posts/${postId}/comments`, { params: { page, limit } });
      this.comments = response.data.data.comments;
      this.commentsMeta = response.data.meta;
      return this.comments;
    },

    async addComment(postId, content) {
      const response = await api.post(`/posts/${postId}/comments`, { content });
      const comment = response.data.data.comment;
      this.comments = [...this.comments, comment];
      if (this.activePost?.id === postId) {
        this.activePost.commentCount += 1;
      }
      return comment;
    },

    async deleteComment(commentId, postId) {
      await api.delete(`/posts/comments/${commentId}`);
      this.comments = this.comments.filter((comment) => comment.id !== commentId);
      if (this.activePost?.id === postId && this.activePost.commentCount > 0) {
        this.activePost.commentCount -= 1;
      }
    }
  }
});
