import { useState } from 'react';
import { timeAgo } from '../api';

const initial = (name = '?') => name.trim().charAt(0).toUpperCase();

export default function PostCard({ post, currentUser, onLike, onComment }) {
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState('');
  const [showLikers, setShowLikers] = useState(false);

  const liked = currentUser && post.likes.some((l) => l.user === currentUser.id);

  const submitComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    const t = text;
    setText('');
    await onComment(post._id, t);
  };

  return (
    <article className="card post">
      <header className="row">
        <div className="avatar">{initial(post.username)}</div>
        <div className="grow">
          <div className="name">{post.username}</div>
          <div className="muted small">@{post.username.toLowerCase()} · {timeAgo(post.createdAt)}</div>
        </div>
      </header>

      {post.text && <p className="content">{post.text}</p>}
      {post.image && <img className="post-img" src={post.image} alt="post" loading="lazy" />}

      <div className="actions">
        <button className={`action ${liked ? 'liked' : ''}`} onClick={() => onLike(post._id)}>
          {liked ? '❤️' : '🤍'} {post.likes.length}
        </button>
        <button className="action" onClick={() => setShowComments((s) => !s)}>
          💬 {post.comments.length}
        </button>
        {post.likes.length > 0 && (
          <button className="action link" onClick={() => setShowLikers((s) => !s)}>
            {showLikers ? 'Hide likes' : 'Who liked?'}
          </button>
        )}
      </div>

      {showLikers && (
        <div className="likers muted small">Liked by {post.likes.map((l) => l.username).join(', ')}</div>
      )}

      {showComments && (
        <div className="comments">
          {post.comments.map((c) => (
            <div key={c._id} className="comment">
              <span className="name">{c.username}</span> <span>{c.text}</span>
              <div className="muted tiny">{timeAgo(c.createdAt)}</div>
            </div>
          ))}
          <form className="row comment-form" onSubmit={submitComment}>
            <input
              placeholder={currentUser ? 'Write a comment…' : 'Log in to comment'}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
            />
            <button className="btn primary small-btn">Send</button>
          </form>
        </div>
      )}
    </article>
  );
}
