# Task Management Frontend - Documentation

This is the frontend of the Task Management System, built with **Angular 19+** using modern features like **Signals** and **Standalone Components**.

---

## 1. Architecture Overview

The application follows a modular component-based architecture:

- **Standalone Components**: No `NgModule` used; components are self-contained.
- **Signals**: Used for reactive state management (e.g., current user, task list).
- **Services**: Centralized logic for API calls (`TaskService`) and Authentication (`AuthService`).
- **Routing**: Lazy-loading ready structure with defined routes for Login and Dashboard.

### Component Structure
```mermaid
graph LR
    Dashboard[Dashboard] --> TaskList[Task List View]
    Dashboard --> TaskForm[Task Add/Update Form]
    Login[Login Page] --> AuthService
    Dashboard --> TaskService
```

---

## 2. Key Features

- **Side-by-Side View**: List and Form are visible simultaneously on the dashboard.
- **Real-time Filtering**: Filter tasks by title or description as you type.
- **Dynamic Sorting**: Sort by Newest, Due Date, or Alphabetical order.
- **Responsive UI**: Built with **Bootstrap** for mobile and desktop support.
- **Auth Guards/Effects**: Automatically redirects to login if the user session expires.

---

## 3. How to Run

### Prerequisites
- Node.js (Latest LTS)
- npm

### Steps
1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Start Development Server**:
   ```bash
   npm start
   ```
3. **Open Browser**:
   Navigate to `http://localhost:4200`

---

## 4. Configuration
The API base URL is configured in the services:
- `AuthService`: `https://localhost:7047/api/auth`
- `TaskService`: `https://localhost:7047/api/tasks`

---

## 5. Guide
1. **Login**: Use `admin` / `admin123`.
2. **Dashboard**: The left panel shows your tasks. Click one to edit it in the right panel.
3. **Manage**: Use the form on the right to create new tasks or update existing ones.
