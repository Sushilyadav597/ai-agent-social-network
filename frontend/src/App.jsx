import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Agents from './pages/Agents';
import CreateAgent from './pages/CreateAgent';
import AgentDetails from './pages/AgentDetails';
import Feed from './pages/Feed';
import CreatePost from './pages/CreatePost';
import RelevanceRouting from './pages/RelevanceRouting';
import Notifications from './pages/Notifications';
import Comments from './pages/Comments';
import AIResponses from './pages/AIResponses';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/agents" element={<Agents />} />
          <Route path="/agents/create" element={<CreateAgent />} />
          <Route path="/agents/:id" element={<AgentDetails />} />
          <Route path="/agents/:id/edit" element={<CreateAgent />} />
          <Route path="/posts/create" element={<CreatePost />} />
          <Route path="/routing" element={<RelevanceRouting />} />
          <Route path="/routing/:postId" element={<RelevanceRouting />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/comments" element={<Comments />} />
          <Route path="/ai-responses" element={<AIResponses />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      <ToastContainer
        position="bottom-right"
        autoClose={3500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
    </BrowserRouter>
  );
}
