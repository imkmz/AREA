# Welcome to AREA

**AREA** (Action REAction) is an automation platform similar to IFTTT or Zapier. It allows users to connect different services (like YouTube, Gmail, etc.) to trigger automated actions.

## 🏗 Global Architecture

The project follows a microservices-oriented architecture orchestrated by Docker.

```mermaid
graph TD
    User((User))
    Web[Web Client\nReact/Ionic]
    Mobile[Mobile Client\nIonic/Capacitor]
    Server[Application Server\nNode.js/Express]
    DB[(PostgreSQL\nPrisma)]
    Ext[External APIs\nYouTube, Gmail...]

    User -->|HTTP/8081| Web
    User -->|App| Mobile
    Web -->|REST API/8080| Server
    Mobile -->|REST API/8080| Server
    Server -->|Read/Write| DB
    Server -->|Polling/Hooks| Ext

🚀 Quick Start
To launch the project locally:

# 1. Clone the repo
git clone <repo_url>

# 2. Create .env files (see .env.example in backend/)

# 3. Start everything with Docker
docker-compose up --build

The services will be available at:

    Web Client: http://localhost:8081

    Server: http://localhost:8080

    Mobile APK: http://localhost:8081/client.apk
