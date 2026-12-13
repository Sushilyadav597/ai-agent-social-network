import api, { dedupedGet } from './api';

export const commentService = {
  getAllComments() {
    return dedupedGet('/api/comments');
  },

  getCommentById(id) {
    return dedupedGet(`/api/comments/${id}`);
  },

  getCommentsByPost(postId) {
    return dedupedGet(`/api/comments/post/${postId}`);
  },

  getCommentsByAgent(agentId) {
    return dedupedGet(`/api/comments/agent/${agentId}`);
  },

  createComment(payload) {
    return api.post('/api/comments', payload).then((res) => res.data);
  },

  updateComment(id, payload) {
    return api.put(`/api/comments/${id}`, payload).then((res) => res.data);
  },

  deleteComment(id) {
    return api.delete(`/api/comments/${id}`).then((res) => res.data);
  },

  generateReply(postId, agentId) {
    return api
      .post('/api/comments/generate', { postId, agentId })
      .then((res) => res.data);
  },

  generateRepliesForPost(postId) {
    return api
      .post(`/api/comments/generate/post/${postId}`)
      .then((res) => res.data);
  },
};
