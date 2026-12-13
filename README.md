# 🎟️ Event Ticket Booking System – Frontend

A responsive and user-friendly Event Ticket Booking System frontend built using React. Users can explore upcoming events, book tickets, manage bookings, and administrators can manage events through a dedicated dashboard.

## 🌐 Live Demo

-  https://event-booking-system-frontend-nine.vercel.app/

## 🛠️ Technology Stack

- React.js
- JavaScript
- Vite
- HTML5
- CSS3
- Axios
- React Router DOM
- REST API Integration

## ✨ Features

### 👤 User Authentication
- User registration and login.
- JWT-based authentication.
- Secure API requests using Bearer tokens.
- Role-based access for USER and ADMIN.

### 🎫 Event Browsing
- View all upcoming events.
- Search events by keyword.
- Filter events by category, venue, date, and ticket price.
- View event details and available seats.
- Display event images.

### 🎟️ Ticket Booking
- Select events and ticket quantity.
- Book available tickets.
- Calculate total ticket price.
- Receive booking confirmation.

### 📋 Booking Management
- View personal booking history.
- View booking details.
- Cancel bookings.
- Track booking status.

### 🔑 Admin Dashboard
- Create new events.
- Update existing events.
- Delete events.
- Upload event images.
- Add additional seats.
- View all customer bookings.

### 📱 User Interface
- Responsive design.
- Form validation.
- Loading indicators.
- Success and error messages.
- Easy navigation.

## 🚀 Installation and Setup

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone Repository

```bash
git clone https://github.com/adarsh123-dev/event-booking-system---frontend.git
```

### 2. Navigate to Project

```bash
cd event-booking-system---frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Backend API

Open:

```text
src/api/axiosConfig.js
```

Configure the backend URL:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://event-booking-system-backend-5hkn.onrender.com/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
```

For local development, use:

```text
http://localhost:8091/api
```

### 5. Start Development Server

```bash
npm run dev
```

Open in your browser:

```text
http://localhost:5173
```

### 6. Build for Production

```bash
npm run build
```

## 📁 Project Structure

```text
event-booking-system---frontend/
│
├── public/
│
├── src/
│   ├── api/
│   │   └── axiosConfig.js
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Events.jsx
│   │   ├── Booking.jsx
│   │   ├── MyBookings.jsx
│   │   ├── AdminDashboard.jsx
│   │   └── AdminBookings.jsx
│   │
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── index.html
├── package.json
└── vite.config.js
```

## 🔗 Backend Integration

The frontend communicates with the Spring Boot backend through REST APIs using Axios.

- JWT authentication.
- Axios request interceptors.
- Protected API requests.
- Event and booking management.
- Real-time API response handling.

## ☁️ Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | TiDB Cloud |
| Version Control | GitHub |



---

**Developed as a Full-Stack Project using React.js and Spring Boot.**
