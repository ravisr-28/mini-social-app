import { useRef, useState } from 'react';
import { api, fileToDataUrl } from '../api';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const pickImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Please choose an image file');
    setError('');
    setImage(await fileToDataUrl(file));
  };

  const submit = async () => {
    if (!text.trim() && !image) return setError('Write something or add an image');
    setBusy(true);
    setError('');
    try {
      const post = await api('/posts', { method: 'POST', body: { text, image } });
      onCreated(post);
      setText('');
      setImage('');
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card create-post">
      <h2>Create Post</h2>
      <textarea
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2000}
        rows={3}
      />
      {image && (
        <div className="preview">
          <img src={image} alt="preview" />
          <button className="remove" onClick={() => setImage('')} aria-label="Remove image">✕</button>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <div className="row between">
        <label className="icon-btn" title="Add photo">
          📷 <span>Photo</span>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
        </label>
        <button className="btn outline" onClick={submit} disabled={busy}>
          {busy ? 'Posting…' : '➤ Post'}
        </button>
      </div>
    </div>
  );
}
