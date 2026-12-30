# Distributed Systems 2026

Dren Bajrami (db31717) · TE_EN

Use Node.js 24. From the repository root, run `cd TE_EN/db31717` and `npm ci`.
Run one exercise at a time since some use the same port.

| Exercise | How to run |
| --- | --- |
| [Week 1](week1) | `node week1/app.js` and open http://127.0.0.1:3000/ |
| [Week 3](week3) | `npm run week3` in one terminal and `npm run client` in another |
| [Week 4](week4/student-lms) | `npm --prefix week4/student-lms ci` then `npm --prefix week4/student-lms start` on port 3005 |
| [HW1](HW1/README.md) | [Student CRUD API](HW1/README.md) and [Postman screenshots](HW1/evidence) |
| [Week 7](Week7-microservices) | `npm run week7` |
| [Microservices & Security](Microservices%26Security) | `npm start` |

## Week 7

Each service has its own SQLite database. Create a student and a course first, then use their IDs to enroll the student.

| Port | Request | Example JSON |
| --- | --- | --- |
| 3000 | `POST /student` | `{"name":"Dren Bajrami","email":"db31717@example.org"}` |
| 3002 | `POST /course` | `{"name":"Distributed Systems","code":"DS","credits":6}` |
| 3003 | `POST /enroll` | `{"studentId":1,"courseId":1}` |

Use `GET /students`, `GET /courses` and `GET /enrollments` on the same ports to check the records.

## Microservices & Security

`npm start` runs the three services, authentication (3001), registry (4000) and gateway (3008).
Only the gateway checks the JWT. The local service ports remain accessible directly.

1. In Postman, send `POST http://127.0.0.1:3008/api/auth/login` with `{"username":"db31717","password":"PASSWORD"}`. Replace `PASSWORD` with the password printed in the terminal.
2. Copy the returned token into Postman's **Authorization > Bearer Token** field.
3. Send `GET http://127.0.0.1:3008/api/students/students`. Expect 200 with the token and 401 without it.

## Tests

Run `npm test` for [Weeks 1, 3, 7 and security](evidence/http-tests.txt).
Run `npm --prefix week4/student-lms test` for [Week 4](evidence/week4.txt) after installing its dependencies.
