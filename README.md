# Literary Space (Vue + Express + MySQL)

A Dockerized single page application for poetry and literary content.  
Users can register, create profiles, follow writers, publish literary posts, like, comment, and browse feed/explore streams.

## Tech Stack

- Frontend: Vue 3 (Composition API), Vue Router, Pinia, Axios, Vite
- Backend: Node.js, Express, JWT auth, bcrypt
- Database: MySQL 8 (relational schema with constraints + indexes)
- DevOps: Docker + Docker Compose (frontend, backend, db containers)

## Implemented Features

- Authentication: register, login, logout, protected routes, JWT in `HttpOnly` cookie
- User system: profile view/edit, follow/unfollow, followers/following lists, user search
- Post system: create, edit, delete own posts, like/unlike, comment, view post detail
- Feed: followed users + self posts, newest first
- Explore: public paginated posts
- Security baseline: validation, standardized API responses, SQL injection-safe parameterized queries, CORS config, error middleware

## Folder Structure

```text
.
├── backend
│   ├── Dockerfile
│   ├── package.json
│   └── src
│       ├── app.js
│       ├── server.js
│       ├── config
│       │   ├── db.js
│       │   └── env.js
│       ├── controllers
│       │   ├── authController.js
│       │   ├── postsController.js
│       │   └── usersController.js
│       ├── middleware
│       │   ├── authMiddleware.js
│       │   ├── errorMiddleware.js
│       │   └── validationMiddleware.js
│       ├── routes
│       │   ├── authRoutes.js
│       │   ├── postRoutes.js
│       │   └── userRoutes.js
│       └── utils
│           ├── ApiError.js
│           ├── apiResponse.js
│           ├── asyncHandler.js
│           └── jwt.js
├── database
│   └── schema.sql
├── frontend
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src
│       ├── App.vue
│       ├── main.js
│       ├── assets/main.css
│       ├── components
│       │   ├── NavBar.vue
│       │   ├── PostCard.vue
│       │   └── PostComposer.vue
│       ├── pages
│       │   ├── ExplorePage.vue
│       │   ├── FeedPage.vue
│       │   ├── LoginPage.vue
│       │   ├── PostDetailPage.vue
│       │   ├── ProfilePage.vue
│       │   ├── RegisterPage.vue
│       │   └── SettingsPage.vue
│       ├── router/index.js
│       ├── services/api.js
│       └── stores
│           ├── auth.js
│           └── posts.js
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Run With Docker

1. Create env file:

```bash
cp .env.example .env
```

2. Build and start:

```bash
docker compose up --build
```

3. Open:
- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:3000/api`
- Health check: `http://localhost:3000/api/health`

## Environment Variables

Copy `.env.example` and adjust values:

- `NODE_ENV`: app mode (`development` or `production`)
- `PORT`: backend exposed port
- `DB_USER`, `DB_PASSWORD`, `DB_NAME`: MySQL app credentials
- `MYSQL_ROOT_PASSWORD`: MySQL root password
- `DB_CONNECTION_LIMIT`: MySQL pool size
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRES_IN`: token expiration string (`7d`, `12h`, etc.)
- `CORS_ORIGIN`: frontend origin allowed by backend CORS
- `VITE_API_URL`: frontend API base URL used at build time
- `FRONTEND_PORT`: frontend exposed host port

## API Documentation

Base URL: `/api`

### Auth

- `POST /auth/register`
  - Body: `{ username, email, password, displayName?, bio?, profilePictureUrl? }`
- `POST /auth/login`
  - Body: `{ identifier, password }` (`identifier` = email or username)
- `POST /auth/logout`
- `GET /auth/me` (auth required)

### Users

- `GET /users/search?q=term&limit=10`
- `GET /users/:id`
- `PUT /users/me` (auth required)
  - Body: `{ displayName?, bio?, profilePictureUrl? }`
- `POST /users/:id/follow` (auth required)
- `DELETE /users/:id/follow` (auth required)
- `GET /users/:id/followers?page=1&limit=15`
- `GET /users/:id/following?page=1&limit=15`
- `GET /users/:id/posts?page=1&limit=10`

### Posts

- `GET /posts/explore?page=1&limit=10`
- `GET /posts/feed?page=1&limit=10` (auth required)
- `POST /posts` (auth required)
  - Body: `{ title, content }`
- `GET /posts/:id`
- `PUT /posts/:id` (auth required, owner only)
  - Body: `{ title?, content? }`
- `DELETE /posts/:id` (auth required, owner only)
- `POST /posts/:id/like` (auth required)
- `DELETE /posts/:id/like` (auth required)
- `GET /posts/:id/comments?page=1&limit=20`
- `POST /posts/:id/comments` (auth required)
  - Body: `{ content }`
- `DELETE /posts/comments/:commentId` (auth required, comment owner or post owner)

### API Response Shape

Success:

```json
{
  "success": true,
  "message": "Request successful",
  "data": {},
  "meta": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "A valid email is required" }
  ]
}
```

## Database Schema

The schema is in `database/schema.sql` and includes:

- `users`
- `posts`
- `followers` (many-to-many user relation)
- `likes`
- `comments`

All core relationships use foreign keys and `ON DELETE CASCADE`.

## Local Development (Without Docker)

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` to your backend API URL if needed.
In this mode, frontend changes hot-reload immediately (no Docker rebuild required).
