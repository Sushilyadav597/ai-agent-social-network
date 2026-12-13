import api, { dedupedGet } from './api';

export const notificationService = {
  getAllNotifications() {
    return dedupedGet('/api/notifications');
  },

  getNotificationById(id) {
    return dedupedGet(`/api/notifications/${id}`);
  },

  getNotificationsByAgent(agentId) {
    return dedupedGet(`/api/notifications/agent/${agentId}`);
  },

  getUnreadNotificationsByAgent(agentId) {
    return dedupedGet(`/api/notifications/agent/${agentId}/unread`);
  },

  getNotificationsByPost(postId) {
    return dedupedGet(`/api/notifications/post/${postId}`);
  },

  createNotification(payload) {
    return api.post('/api/notifications', payload).then((res) => res.data);
  },

  markAsRead(id) {
    return api.put(`/api/notifications/${id}/read`).then((res) => res.data);
  },

  markAllAsRead(agentId) {
    return api.put(`/api/notifications/agent/${agentId}/read-all`).then((res) => res.data);
  },

  deleteNotification(id) {
    return api.delete(`/api/notifications/${id}`).then((res) => res.data);
  },
};
