# Mini Social Post Application

A MERN mini social feed inspired by the TaskPlanet Social page.

- **Frontend:** React (Vite), React Router, plain CSS (no Tailwind)
- **Backend:** Node.js + Express, JWT auth, bcrypt
- **Database:** MongoDB (Mongoose), only two collections: `users` and `posts`

## Features
- Signup / login with email and password
- Create a post with text, an image, or both (either one is enough)
- Public feed with username, content, like count and comment count
- Like (toggle) and comment on any post, with the usernames of likers and commenters saved
- Instant UI updates (optimistic like, immediate comment refresh)
- Infinite-scroll pagination (`GET /api/posts?page=&limit=`)
- Responsive dark UI

## Project structure
```
backend/   Express API (models, routes, middleware)
frontend/  React app
```

## Run locally
```bash
# backend
cd backend
cp .env.example .env     # fill in MONGO_URI and JWT_SECRET
npm install
npm run dev

# frontend (new terminal)
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

## API
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/signup | no | create account |
| POST | /api/auth/login | no | login, returns JWT |
| GET | /api/auth/me | yes | current user |
| GET | /api/posts?page=1&limit=10 | no | paginated public feed |
| POST | /api/posts | yes | create post `{ text, image }` |
| POST | /api/posts/:id/like | yes | toggle like |
| POST | /api/posts/:id/comments | yes | add comment `{ text }` |

## Deployment
1. **MongoDB Atlas:** create a free cluster, add a database user, allow network access (0.0.0.0/0), copy the connection string.
2. **Backend on Render:** New Web Service from the repo, root directory `backend`, build `npm install`, start `npm start`. Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL, no trailing slash).
3. **Frontend on Vercel/Netlify:** root directory `frontend`, build `npm run build`, output `dist`. Environment variable: `VITE_API_URL=https://<your-render-app>.onrender.com/api`.
4. Update `CLIENT_URL` on Render with the final frontend URL and redeploy.

## Design notes
- Images are resized and compressed in the browser, then stored as base64 data URLs inside the post document. This keeps the app to two collections and needs no external storage.
- Likes and comments are embedded arrays on the post, each storing the user id and username.
