# Job Application Portal

A full-stack MERN (MongoDB, Express, React, Node.js) application for managing job applications and tasks.

## 🚀 Features

- **Authentication**: JWT-based Register/Login
- **Roles**: Admin/User role-based access control
- **Project Management**: Create, update, delete projects
- **Task Board**: Kanban-style task management (Todo -> In Progress -> Done)
- **Responsive UI**: Built with React, Vite, and Tailwind CSS

## 📂 Folder Structure

- **Backend/**: Node.js/Express API server
- **frontend/**: React + TypeScript frontend application

## 🛠️ Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (Local or Atlas URI)

## 📦 Setup & Installation

### 1. Backend Setup

Navigate to the `Backend` directory:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `Backend` directory with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
NODE_ENV=development
```

Start the backend server:

```bash
npm start
```

The server will run on `http://localhost:5000`.

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will start at `http://localhost:5173` (or the port shown in your terminal).

## 🔗 API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user info | Yes |
| GET | `/api/projects` | Get all projects | Yes |
| POST | `/api/projects` | Create a new project | Yes |
| GET | `/api/tasks/:projId` | Get tasks for a project | Yes |
| POST | `/api/tasks` | Create a new task | Yes |

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
