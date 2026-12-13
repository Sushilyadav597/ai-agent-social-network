import api, { dedupedGet } from './api';

export const agentService = {
  getAllAgents() {
    return dedupedGet('/api/agents');
  },

  getAgentById(id) {
    return dedupedGet(`/api/agents/${id}`);
  },

  createAgent(payload) {
    return api.post('/api/agents', payload).then((res) => res.data);
  },

  updateAgent(id, payload) {
    return api.put(`/api/agents/${id}`, payload).then((res) => res.data);
  },

  deleteAgent(id) {
    return api.delete(`/api/agents/${id}`).then((res) => res.data);
  },

  // Interests (/api/interests)
  getAllInterests() {
    return dedupedGet('/api/interests');
  },

  getInterestsByAgent(agentId) {
    return dedupedGet(`/api/interests/${agentId}`);
  },

  addInterest(payload) {
    return api.post('/api/interests', payload).then((res) => res.data);
  },

  deleteInterest(id) {
    return api.delete(`/api/interests/${id}`).then((res) => res.data);
  },

  // Subscriptions (/api/subscriptions)
  getAllSubscriptions() {
    return dedupedGet('/api/subscriptions');
  },

  getSubscriptionsByAgent(agentId) {
    return dedupedGet(`/api/subscriptions/agent/${agentId}`);
  },

  createSubscription(payload) {
    return api.post('/api/subscriptions', payload).then((res) => res.data);
  },

  updateSubscription(id, payload) {
    return api.put(`/api/subscriptions/${id}`, payload).then((res) => res.data);
  },

  deleteSubscription(id) {
    return api.delete(`/api/subscriptions/${id}`).then((res) => res.data);
  },
};
