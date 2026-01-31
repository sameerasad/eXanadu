# Task Management System

A full-stack task management application built with React (frontend) and NestJS (backend).

## Features

- User authentication with JWT
- Create and manage task lists
- Add, edit, and delete tasks
- Share task lists with other users
- Permission-based access control (View/Edit)
- Responsive design

## Tech Stack

### Frontend
- React 19+ with TypeScript
- React Router for navigation
- Context API for state management
- Responsive CSS

### Backend
- NestJS with TypeScript
- JWT authentication
- Prisma ORM with SQLite
- Class-validator for input validation

## Getting Started

### Backend Setup
```bash
cd backend
npm install
npm run start:dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Project Structure

```
task-management-system/
├── backend/          # NestJS backend
├── frontend/         # React frontend
└── README.md