
# Connectly – Social Media Platform

Connectly is a full-stack social media web application that allows users to connect, share posts, discover people, and communicate with each other through a modern and responsive interface.

**Tagline:** Connect • Share • Discover

## Features

### Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication

### User Profiles
- View and edit user profiles
- Update profile information and bio
- Upload profile pictures

### Posts & Feed
- Create posts with captions and images
- View posts from other users
- Like and unlike posts
- Comment on posts

### Social Connections
- Discover other users
- Search people and posts
- Follow and unfollow users

### Notifications
- Notifications for likes
- Notifications for comments
- Notifications for new followers
- Notifications for messages
- Mark individual or all notifications as read

### Direct Messaging
- Send and receive messages
- View conversations
- Automatic message refresh
- Unread message indicators

### Settings
- View account information
- Navigate to profile editing
- Logout functionality

### Responsive Design
- Desktop and mobile-friendly interface
- Responsive navigation with hamburger menu
- Clean and modern UI

## Tech Stack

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
- MySQL
- JWT Authentication
- bcryptjs
- Multer

## Project Structure

```text
CodeAlpha_SocialMediaPlatform/
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── database/
│   └── schema.sql
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .gitignore
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vaibhavj31/Connectly-SocialMedia-Platform.git
cd CodeAlpha_SocialMediaPlatform
```

### 2. Database Setup

- Open MySQL Workbench.
- Create a database named `connectly_db`.
- Import or execute the SQL commands from `database/schema.sql`.

### 3. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your own database credentials and JWT secret.

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Environment Variables

The backend requires the following environment variables:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=connectly_db
JWT_SECRET=your_secret_key
```

Never upload your actual `.env` file or expose database credentials.

## Screenshots

Screenshots of the application will be added here.

## Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web development
- REST API development
- React component-based architecture
- MySQL database design and integration
- Authentication and authorization
- File uploads
- Frontend and backend integration
- Responsive web design

## Author

**Vaibhav Jain**

BTech CSE Student | Java Developer | DSA Enthusiast

## Acknowledgement

Developed as part of the **CodeAlpha Internship Program**.
