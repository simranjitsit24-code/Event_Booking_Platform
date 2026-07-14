# 🎫 Event Booking Platform

A full-stack web application where users can discover, book, and manage events. Built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Intern ID
INTERN ID = CITS5354

## 🌟 Live Demo


## 📸 Features

### 🔐 User Authentication
- Register with email and password
- Secure login with JWT token
- Role-based access (User, Organizer, Admin)
- Password strength meter during registration
- Confirm password validation

### 🎪 Event Management
- Browse all events with search and filter
- View detailed event information
- Filter events by category and date
- Sort by date, price, and popularity
- Create events (Organizer/Admin)
- Edit events (Organizer/Admin)
- Delete events (Admin)

### 🎟️ Booking System
- Book tickets for events
- View booking history
- Cancel bookings
- Booking confirmation with ticket number
- Real-time ticket availability

### 👤 User Dashboard
- View profile with user statistics
- Edit profile information
- Quick access to bookings and events
- Role-based dashboard views

### 🛡️ Admin Dashboard
- Manage all users
- Manage all events
- View platform statistics
- Oversee all bookings

### 🎨 UI Features
- Dark theme design
- Responsive layout
- Smooth animations
- Interactive components
- Loading states
- Error handling
- Toast notifications

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router DOM** - Navigation and routing
- **Axios** - HTTP client for API calls
- **React Icons** - Icon library
- **CSS3** - Custom styling with dark theme

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-Origin Resource Sharing

### DevOps
- **Render** - Hosting platform (Deployment)
- **MongoDB Atlas** - Cloud database
- **Git** - Version control

## 📂 Project Structure
event-booking-platform/
├── backend/
│ ├── config/
│ │ └── db.js
│ ├── models/
│ │ ├── User.js
│ │ ├── Event.js
│ │ ├── Booking.js
│ │ └── Review.js
│ ├── routes/
│ │ ├── auth.js
│ │ ├── events.js
│ │ ├── bookings.js
│ │ └── reviews.js
│ ├── middleware/
│ │ └── auth.js
│ ├── server.js
│ ├── package.json
│ └── .env
├── frontend/
│ ├── src/
│ │ ├── components/
│ │ │ ├── Auth/
│ │ │ │ ├── Login.jsx
│ │ │ │ ├── Register.jsx
│ │ │ │ └── Auth.css
│ │ │ ├── Events/
│ │ │ │ ├── EventList.jsx
│ │ │ │ ├── EventCard.jsx
│ │ │ │ ├── EventDetails.jsx
│ │ │ │ ├── CreateEvent.jsx
│ │ │ │ ├── EditEvent.jsx
│ │ │ │ └── Events.css
│ │ │ ├── Bookings/
│ │ │ │ ├── MyBookings.jsx
│ │ │ │ ├── BookingConfirmation.jsx
│ │ │ │ └── Bookings.css
│ │ │ ├── Dashboard/
│ │ │ │ ├── UserDashboard.jsx
│ │ │ │ ├── AdminDashboard.jsx
│ │ │ │ └── Dashboard.css
│ │ │ ├── Navbar.jsx
│ │ │ ├── Navbar.css
│ │ │ ├── Footer.jsx
│ │ │ ├── Footer.css
│ │ │ ├── Home.jsx
│ │ │ └── Home.css
│ │ ├── context/
│ │ │ └── AuthContext.jsx
│ │ ├── App.jsx
│ │ ├── App.css
│ │ ├── index.css
│ │ └── main.jsx
│ ├── public/
│ │ └── vite.svg
│ ├── index.html
│ ├── package.json
│ └── vite.config.js
├── .gitignore
└── README.md
