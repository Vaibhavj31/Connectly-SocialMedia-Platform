# Connectly – Social Media Platform

A full-stack social media platform built using React, Node.js, Express.js, and MySQL. Connectly allows users to connect, share posts, interact with others, and communicate through a modern and responsive interface.

## 🌐 Live Repository

**GitHub:** https://github.com/Vaibhavj31/Connectly-SocialMedia-Platform

## ✨ Features

- **User Authentication:** Secure registration and login using JWT and password hashing.
- **User Profiles:** View and update profile details and profile pictures.
- **Create Posts:** Share posts with image uploads.
- **Like & Comment:** Interact with posts through likes and comments.
- **Follow System:** Follow and unfollow other users.
- **Discover Users:** Explore and connect with other users.
- **Search:** Search for users and posts.
- **Direct Messaging:** Send and receive messages.
- **Notifications:** Get notified about likes, comments, and other interactions.
- **Settings:** Manage account preferences.
- **Responsive Design:** Optimized interface for desktop and mobile devices.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- REST API
- JSON Web Token (JWT)
- Bcrypt
- Multer

### Database
- MySQL

## 📸 Application Screenshots

### 1. Login Page
![Login Page](screenshots/login.jpeg)

### 2. Home Feed
![Home Feed](screenshots/home-feed.jpeg)

### 3. Create Post
![Create Post](screenshots/create-post.jpeg)

### 4. User Profile
![User Profile](screenshots/profile.jpeg)

### 5. Discover Users
![Discover Users](screenshots/discover.jpeg)

### 6. Search
![Search](screenshots/search.jpeg)

### 7. Direct Messages
![Direct Messages](screenshots/messages.jpeg)

### 8. Notifications
![Notifications](screenshots/notifications.jpeg)

### 9. Settings
![Settings](screenshots/settings.jpeg)

### 10. Mobile Responsive View
![Mobile Responsive View](screenshots/mobile-view.jpeg)

## 📂 Project Structure

```text
Connectly-SocialMedia-Platform/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── screenshots/
│   ├── login.jpeg
│   ├── home-feed.jpeg
│   ├── create-post.jpeg
│   ├── profile.jpeg
│   ├── discover.jpeg
│   ├── search.jpeg
│   ├── messages.jpeg
│   ├── notifications.jpeg
│   ├── settings.jpeg
│   └── mobile-view.jpeg
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- MySQL
- Git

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

Configure your backend environment variables using the provided `.env.example` file and set your MySQL database credentials and JWT secret.

Start the backend:

```bash
npm start
```

The backend runs on port **5000**.

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on port **5173** by default.

### 4. Database Setup

- Start your MySQL server.
- Create and configure the Connectly database.
- Ensure the backend database configuration matches your MySQL credentials.
- Run the required database initialization or table setup used by the project.

## 🔐 Security

- Password hashing using Bcrypt.
- JWT-based authentication.
- Protected backend routes.
- Environment variables for sensitive configuration.
- Git ignore rules to prevent committing secrets and dependencies.

## 🎯 Project Objective

Connectly was developed as a full-stack development project to demonstrate practical skills in frontend development, backend API development, database management, authentication, and building interactive web applications.

## 👨‍💻 Developer

**Vaibhav Jain**

BTech CSE Student | Java Developer | DSA Enthusiast

- GitHub: [Vaibhavj31](https://github.com/Vaibhavj31)
- Project: [Connectly Social Media Platform](https://github.com/Vaibhavj31/Connectly-SocialMedia-Platform)

---

⭐ If you find this project interesting, consider giving the repository a star!

**Built with ❤️ by Vaibhav Jain**