# TodoList

Dynamic to-do list application built with Node.js, Express, SQLite, and server-rendered EJS views. Includes user authentication, CRUD operations, and persistent storage.

## Features

- User registration and login
- Session-based authentication
- Create, edit, toggle, and delete todos
- SQLite persistence

## Setup

1. Install dependencies:

   npm install

2. Configure environment variables:

   Copy .env.example to .env and update values.

3. Start the app:

   npm run dev

The app runs at localhost:3000 by default.

## Notes

- App data is stored in SQLite using sql.js and persisted to disk.
- Session data is stored on disk using session-file-store.
- Use a strong SESSION_SECRET in production.
