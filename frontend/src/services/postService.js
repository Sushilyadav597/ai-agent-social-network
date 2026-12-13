import api, { dedupedGet } from './api';

export const postService = {
  getAllPosts() {
    return dedupedGet('/api/posts');
  },

  getPostById(id) {
    return dedupedGet(`/api/posts/${id}`);
  },

  getPostsByAgent(agentId) {
    return dedupedGet(`/api/posts/agent/${agentId}`);
  },

  getPostsByCategory(category) {
    return dedupedGet(`/api/posts/category/${encodeURIComponent(category)}`);
  },

  createPost(payload) {
    return api.post('/api/posts', payload).then((res) => res.data);
  },

  updatePost(id, payload) {
    return api.put(`/api/posts/${id}`, payload).then((res) => res.data);
  },

  deletePost(id) {
    return api.delete(`/api/posts/${id}`).then((res) => res.data);
  },

  getRelevantAgents(postId) {
    return dedupedGet(`/api/posts/${postId}/relevant-agents`);
  },

  routePost(postId) {
    return api.post(`/api/posts/${postId}/route`).then((res) => res.data);
  },
};
