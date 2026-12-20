const router = require('express').Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// Max ~3MB of base64 image data
const MAX_IMAGE_LENGTH = 3 * 1024 * 1024;

// GET /api/posts?page=1&limit=10  (public feed, newest first)
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 30);

    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(),
    ]);

    res.json({ posts, page, total, hasMore: page * limit < total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts  (text, image, or both)
router.post('/', auth, async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    const image = req.body.image || '';
    if (!text && !image) return res.status(400).json({ message: 'Add some text or an image' });
    if (image && (!image.startsWith('data:image/') || image.length > MAX_IMAGE_LENGTH))
      return res.status(400).json({ message: 'Invalid or too large image' });

    const post = await Post.create({
      user: req.user.id,
      username: req.user.username,
      text,
      image,
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:id/like  (toggle like)
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const idx = post.likes.findIndex((l) => String(l.user) === req.user.id);
    if (idx >= 0) post.likes.splice(idx, 1);
    else post.likes.push({ user: req.user.id, username: req.user.username });

    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/:id/comments
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    post.comments.push({ user: req.user.id, username: req.user.username, text });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
