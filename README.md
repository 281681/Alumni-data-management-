# AlumniConnect - Alumni Management Platform

A comprehensive digital platform for centralized alumni data management and engagement built with React, Node.js, Express, and MongoDB.

## Features

- **User Authentication & Authorization**: Secure JWT-based authentication with role-based access control
- **Alumni Directory**: Searchable directory with advanced filtering options
- **Event Management**: Create, manage, and register for alumni events
- **Profile Management**: Comprehensive alumni profiles with work experience and skills
- **Mentorship Program**: Connect mentors with mentees
- **Responsive Design**: Modern UI built with Tailwind CSS
- **Real-time Updates**: Live notifications and updates

## Tech Stack

### Frontend
- React 18
- Tailwind CSS
- React Router DOM
- React Hook Form
- React Query
- Axios
- Heroicons

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Bcrypt for password hashing
- Express Validator
- CORS, Helmet, Rate Limiting

## Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd alumni-management-platform
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Environment Setup**
```bash
# Backend environment
cd backend
cp .env.example .env
# Edit .env with your configuration
```

4. **Start the application**
```bash
# Development mode (both frontend and backend)
npm run dev

# Or start individually
npm run server  # Backend only
npm run client  # Frontend only
```

### Environment Variables

Create a `.env` file in the backend directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/alumni_management
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Alumni
- `GET /api/alumni` - Get all alumni (with filters)
- `GET /api/alumni/:id` - Get single alumni
- `POST /api/alumni` - Create alumni profile
- `PUT /api/alumni/:id` - Update alumni profile
- `DELETE /api/alumni/:id` - Delete alumni profile

### Events
- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `POST /api/events/:id/register` - Register for event

## User Roles

- **Admin**: Full access to all features
- **Alumni**: Can manage their profile and participate in events
- **Student**: Limited access to view alumni and events

## Project Structure

```
alumni-management-platform/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── App.js
└── package.json
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@alumniconnect.com or create an issue in the repository.
