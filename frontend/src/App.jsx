import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import AuthPage from './pages/AuthPage';
import Feed from './pages/Feed';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center muted">Loading…</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage mode="login" />} />
      <Route path="/signup" element={user ? <Navigate to="/" /> : <AuthPage mode="signup" />} />
      {/* The feed is public; posting/liking/commenting prompts login */}
      <Route path="/" element={<Feed />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
