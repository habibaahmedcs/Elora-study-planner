# Elora — Study Planner

Elora is a full-stack study planner for students. Each user creates an account and
manages their own tasks and deadlines, weekly timetable and study sessions, and sees
their progress on a dashboard, a calendar and a progress page.

There is no dataset: all data is entered by the user and stored in MongoDB.

## Features

- **Accounts** — sign up / login with hashed passwords (bcrypt) and JWT authentication
- **Dashboard** — welcome message, task progress, and an overview of today
- **Tasks & Deadlines** — add, edit, complete and delete tasks with a deadline, a priority (high / medium / low) and a category (study, assignment, exam, project, personal, other)
- **Completed** — list of finished tasks
- **Timetable** — weekly class schedule (lecture / lab, room, start and end time)
- **Study Session** — Pomodoro-style timer (focus, short break, long break) that logs every session by subject
- **Calendar** — monthly view showing tasks and classes on their days
- **Progress** — completion rates overall, by category and by week, plus study statistics
- **Reminders** — alarm sound and notifications 3 hours and 1 hour before a deadline
- **Profile** — name, email, age and avatar
- **Themes** — light / dark mode and color palettes (including custom colors), saved in the browser
- **Backup** — export all data to a JSON file and import it back

## Tech stack

| Part | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |

## Project structure

```
study planner project/
├── backend/
│   ├── server.js            # starts Express, connects to MongoDB, serves the frontend
│   ├── .env.example         # example environment variables
│   ├── middleware/
│   │   ├── auth.js          # verifies the JWT and creates tokens
│   │   ├── validate.js      # request validation
│   │   └── errorHandler.js  # turns errors into JSON responses
│   ├── models/              # User, Task, Timetable, StudySession
│   └── routes/              # users, tasks, timetable, study
└── frontend/
    ├── login.html           # login / sign up page
    ├── index.html           # the app (8 pages inside)
    ├── css/                 # style.css, profile.css
    └── js/                  # one file per feature (tasks, timetable, study, calendar, ...)
```

## Getting started

### Requirements

- Node.js 18 or newer
- A MongoDB database (a free MongoDB Atlas cluster works)

### Setup

1. Install the dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file in `backend/` (see `.env.example`):
   ```env
   MONGO_URI=your-mongodb-connection-string
   PORT=3000
   JWT_SECRET=a-long-random-string
   ```
   To generate a secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. Open <http://localhost:3000/login.html>, create an account and start planning.

> Never commit `.env` or share it. It contains your database password and your JWT secret.

## API

The server serves the frontend and the API on the same port. All routes except
`signup` and `login` need the header `Authorization: Bearer <token>`.
The owner of the data is always taken from the token, never from the request.

### Users — `/api/users`

| Method | Route | Description |
|---|---|---|
| POST | `/signup` | Create an account, returns the user and a token |
| POST | `/login` | Log in, returns the user and a token |
| GET | `/:id` | Get your profile |
| PATCH | `/:id` | Update name, email, age, avatar |

### Tasks — `/api/tasks`

| Method | Route | Description |
|---|---|---|
| GET | `/` | List your tasks |
| POST | `/` | Create a task |
| PATCH | `/:id` | Update a task (edit, complete, reminder flags) |
| DELETE | `/:id` | Delete a task |

### Timetable — `/api/timetable`

| Method | Route | Description |
|---|---|---|
| GET | `/` | List your classes |
| POST | `/` | Add a class |
| DELETE | `/:id` | Remove a class |

### Study sessions — `/api/study`

| Method | Route | Description |
|---|---|---|
| GET | `/` | List your study sessions |
| POST | `/` | Log a session |
| DELETE | `/:id` | Delete a session |

### Status codes

`400` invalid data · `401` missing or invalid token · `403` not your profile ·
`404` not found · `409` username already taken · `500` server error

## Data models

- **User** — `username` (unique), `password` (hashed), `name`, `email`, `age`, `avatar`
- **Task** — `owner`, `name`, `time` (deadline), `priority`, `category`, `completed`, `notified`, `reminded3h`, `reminded1h`
- **Timetable** — `owner`, `day`, `start`, `end`, `subject`, `room`, `type` (`lec` / `lab`)
- **StudySession** — `owner`, `subject`, `start`, `end`, `minutes`

## How authentication works

1. On login or signup the server returns a JWT (valid for 7 days).
2. The frontend stores it in `localStorage` and sends it with every request.
3. The `auth` middleware verifies it and sets `req.userId`.
4. Every query is filtered by that `userId`, so a user can only read and change their own data.
