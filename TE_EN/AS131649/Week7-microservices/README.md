# Week 7 – Student LMS Microservices

Three independent Express + Sequelize (SQLite) services. Each one has its own
database and they talk to each other over HTTP.

| Service                 | Port | Database          |
|-------------------------|------|-------------------|
| student-microservice    | 3000 | students.sqlite   |
| course-microservice     | 3002 | course.sqlite     |
| enrollment-microservice | 3003 | enrollment.sqlite |

Each service is split into `routers/` (HTTP), `services/` (logic), `models/` (Sequelize) and `config/` (DB).

## Run

Open three terminals:

```bash
cd student-microservice    && npm install && npm start
cd course-microservice     && npm install && npm start
cd enrollment-microservice && npm install && npm start
```

## Endpoints

### Student Service (3000)
| Method | URL            | Body                              |
|--------|----------------|-----------------------------------|
| GET    | /students      |                                   |
| GET    | /student/:id   |                                   |
| POST   | /student       | `{ "name": "", "email": "" }`     |
| PUT    | /student/:id   | `{ "name": "", "email": "" }`     |
| DELETE | /student/:id   |                                   |

### Course Service (3002)
| Method | URL           | Body                                        |
|--------|---------------|---------------------------------------------|
| GET    | /courses      |                                             |
| GET    | /course/:id   |                                             |
| POST   | /course       | `{ "name": "", "code": "", "credits": 6 }`  |
| PUT    | /course/:id   | `{ "name": "", "code": "", "credits": 6 }`  |
| DELETE | /course/:id   |                                             |

### Enrollment Service (3003)
| Method | URL                               | Body                                 |
|--------|-----------------------------------|--------------------------------------|
| POST   | /enroll                           | `{ "studentId": 1, "courseId": 1 }`  |
| GET    | /enrollments                      |                                      |
| GET    | /enrollments/student/:studentId   | courses of a student                 |
| GET    | /enrollments/course/:courseId     | students in a course                 |
| DELETE | /enrollment/:id                   |                                      |

`POST /enroll` asks the Student and Course services whether both exist before
saving. It returns:
- **404** if the student or course doesn't exist
- **409** if the student is already enrolled in that course
- **503** if one of the other services is down
