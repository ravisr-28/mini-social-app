import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

const LIMIT = 10;

export default function Feed() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const sentinel = useRef();

  const loadPage = useCallback(async (p) => {
    setLoading(true);
    setError('');
    try {
      const data = await api(`/posts?page=${p}&limit=${LIMIT}`);
      // de-duplicate in case new posts shifted the pages
      setPosts((prev) => {
        const seen = new Set(prev.map((x) => x._id));
        return [...prev, ...data.posts.filter((x) => !seen.has(x._id))];
      });
      setHasMore(data.hasMore);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  // Infinite scroll: load next page when the sentinel enters the viewport
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loading) loadPage(page + 1);
      },
      { rootMargin: '300px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loading, page, loadPage]);

  const replacePost = (updated) => setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

  const requireLogin = () => {
    if (!user) {
      navigate('/login');
      return true;
    }
    return false;
  };

  const handleLike = async (id) => {
    if (requireLogin()) return;
    // optimistic update so the UI reacts instantly
    const before = posts.find((p) => p._id === id);
    const liked = before.likes.some((l) => l.user === user.id);
    replacePost({
      ...before,
      likes: liked
        ? before.likes.filter((l) => l.user !== user.id)
        : [...before.likes, { user: user.id, username: user.username }],
    });
    try {
      replacePost(await api(`/posts/${id}/like`, { method: 'POST' }));
    } catch {
      replacePost(before); // roll back
    }
  };

  const handleComment = async (id, text) => {
    if (requireLogin()) return;
    try {
      replacePost(await api(`/posts/${id}/comments`, { method: 'POST', body: { text } }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <nav className="topbar">
        <h1 className="logo">Social</h1>
        <div className="row">
          {user ? (
            <>
              <span className="chip">@{user.username}</span>
              <button className="btn outline small-btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="btn outline small-btn" to="/login">Log in</Link>
              <Link className="btn primary small-btn" to="/signup">Sign up</Link>
            </>
          )}
        </div>
      </nav>

      <main className="container">
        {user ? (
          <CreatePost onCreated={(p) => setPosts((prev) => [p, ...prev])} />
        ) : (
          <div className="card guest">
            <strong>Join the conversation</strong>
            <span className="muted"> — <Link to="/login">log in</Link> or <Link to="/signup">sign up</Link> to post, like and comment.</span>
          </div>
        )}

        {posts.map((p) => (
          <PostCard key={p._id} post={p} currentUser={user} onLike={handleLike} onComment={handleComment} />
        ))}

        {error && <div className="error center">{error}</div>}
        {!loading && !posts.length && !error && <div className="muted center">No posts yet. Be the first!</div>}
        {loading && (
          <div className="muted center">
            {posts.length ? 'Loading…' : 'Waking up the server, the first load can take up to a minute…'}
          </div>
        )}
        {!hasMore && posts.length > 0 && <div className="muted center small">You're all caught up 🎉</div>}
        <div ref={sentinel} style={{ height: 1 }} />
      </main>
    </>
  );
}
