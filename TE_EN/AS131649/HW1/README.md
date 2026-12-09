# HW1 – Student LMS REST API

Express + Sequelize (SQLite) API for managing students.

## Run

```bash
cd student-lms
npm install
npm start        # http://localhost:3005
```

## Endpoints

| Method | URL              | Body (JSON)                         | Description            |
|--------|------------------|-------------------------------------|------------------------|
| GET    | /students        | –                                   | List all students      |
| GET    | /students/:id    | –                                   | Get one student (404 if missing) |
| POST   | /student         | `{ "name": "...", "email": "..." }` | Create a student       |
| PUT    | /students/:id    | `{ "name": "...", "email": "..." }` | Update a student       |
| DELETE | /students/:id    | –                                   | Delete a student       |

## Screenshots

Postman screenshots of each request are in `screenshots/`.
