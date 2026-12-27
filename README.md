# Connectly – Social Media Platform

A full-stack social media platform built using React.js, Node.js, Express.js, and MySQL.

## 🚀 Features

- User Registration and Login
- JWT Authentication
- Create and Share Image Posts
- Like and Comment on Posts
- User Profiles and Profile Picture Upload
- Follow and Unfollow Users
- Discover Users
- Search Users and Posts
- Direct Messaging
- Notifications for Likes, Comments, Follows, and Messages
- Mark Notifications as Read
- Responsive Design for Mobile and Desktop
- Account Settings and Profile Management

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MySQL
- JWT Authentication
- bcrypt
- Multer

**Database**
- MySQL

## 📁 Project Structure

```text
Connectly/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── database/
│   └── schema.sql
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vaibhavj31/Connectly-SocialMedia-Platform.git
cd Connectly-SocialMedia-Platform
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your MySQL credentials and JWT secret in the `.env` file.

### 3. Database Setup

- Open MySQL Workbench.
- Execute `database/schema.sql`.
- Make sure the database is named `connectly_db`.

### 4. Start Backend

```bash
npm start
```

Backend URL: `http://localhost:5000`

### 5. Start Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## 🔐 Security

- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.
- Environment variables for sensitive credentials.
- Dependencies and uploaded user files excluded from Git.

## 👨‍💻 Developer

**Vaibhav Jain**

BTech CSE Student | Java Developer | DSA Enthusiast

## 📌 Project Information

Developed as part of the **CodeAlpha Internship – Social Media Platform Task**.

---

**Connectly – Connect • Share • Discover**