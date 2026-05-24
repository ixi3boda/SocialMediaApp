# SocialMediaApp — Full-Stack Social Network

A feature-rich social media platform supporting user connections, content sharing, and **real-time messaging**, built with Java Spring Boot and React.js.

> **Stack:** Spring Boot · React.js · MySQL · JWT · WebSockets

---

## Features

-  Secure registration/login with **JWT authentication** and Spring Security
-  Create, edit, delete posts; view a personalized friend feed
-  Comment on posts and manage nested replies
-  Friend system — send, accept, and reject friend requests
-  Real-time bidirectional chat using **WebSockets** (STOMP/SockJS) with MySQL persistence
-  Role-based access control (RBAC) for Admin and User roles
-  API latency optimized to **< 10 ms** under concurrent load (JMeter tested)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot, Spring Security, JPA/Hibernate |
| Real-Time | WebSockets (STOMP over SockJS) |
| Frontend | React.js, JavaScript, CSS |
| Database | MySQL 8.0 |
| Auth | JWT (JSON Web Tokens) |
| Testing | JUnit, Mockito, Apache JMeter |
| Build | Maven |

---

## Getting Started

### Prerequisites
- Java 17+, Node.js 18+, MySQL 8.0

### Backend
```bash
cd backend
# Set DB credentials in src/main/resources/application.properties
mvn spring-boot:run
```
Runs at: `http://localhost:8080`

### Frontend
```bash
cd frontend
npm install && npm start
```
Runs at: `http://localhost:3000`

---

##  API Overview (45+ Endpoints)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login, receive JWT | Public |
| GET | `/api/posts/feed` | Get personalized feed | Required |
| POST | `/api/posts` | Create post | Required |
| POST | `/api/friends/request/{id}` | Send friend request | Required |
| PUT | `/api/friends/accept/{id}` | Accept friend request | Required |
| GET | `/api/messages/{userId}` | Get chat history | Required |
| WS | `/ws/chat` | Real-time messaging | Required |

> Protected endpoints require: `Authorization: Bearer <TOKEN>`

---

## WebSocket Messaging

- Protocol: STOMP over SockJS at `ws://localhost:8080/ws`
- Subscribe to `/user/queue/messages` for personal messages
- All messages persisted in MySQL for chat history

---

## Testing

```bash
mvn test      # Unit tests
mvn verify    # Integration tests
```

---

## Author

**Abdelrahman Essam** · [GitHub](https://github.com/ixi3boda) · [LinkedIn](https://www.linkedin.com/in/abdelrahman-essam-a677a6328/)

---

## License

[MIT License](LICENSE)
