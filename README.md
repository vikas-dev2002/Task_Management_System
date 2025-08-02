# Task Management System

A comprehensive full-stack task management application built with React, Node.js, Express, and PostgreSQL.

## Features

### Authentication & Authorization
- JWT-based authentication
- User registration and login
- Role-based access control (User/Admin)
- Password hashing with bcrypt

### Task Management
- Create, read, update, and delete tasks
- Assign tasks to users
- Task filtering and sorting by status, priority, and due date
- File attachments (up to 3 PDF files per task)
- Real-time updates using WebSockets

### User Management (Admin Only)
- CRUD operations for users
- User role management
- User activity tracking

### File Management
- PDF file upload and storage
- File download and viewing
- File metadata storage in database

## Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** with Sequelize ORM
- **JWT** for authentication
- **Multer** for file uploads
- **Socket.IO** for real-time updates
- **Swagger** for API documentation
- **Jest** for testing

### Frontend
- **React** with functional components and hooks
- **Redux Toolkit** for state management
- **React Router** for navigation
- **TailwindCSS** for styling
- **React Hook Form** for form handling
- **Socket.IO Client** for real-time updates

### DevOps
- **Docker** and Docker Compose
- **PostgreSQL** containerized database
- Environment-based configuration

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Git

### Using Docker (Recommended)

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd task-management-system
   \`\`\`

2. **Set up environment variables**
   \`\`\`bash
   cp backend/.env.example backend/.env
   \`\`\`
   
   Edit `backend/.env` with your configuration:
   \`\`\`env
   NODE_ENV=development
   PORT=5000
   DATABASE_URL=postgresql://postgres:password@postgres:5432/taskmanager
   JWT_SECRET=your-super-secret-jwt-key-here
   FRONTEND_URL=http://localhost:3000
   \`\`\`

3. **Start the application**
   \`\`\`bash
   docker-compose up --build
   \`\`\`

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs

### Local Development

1. **Backend Setup**
   \`\`\`bash
   cd backend
   npm install
   
   # Set up PostgreSQL database
   createdb taskmanager
   
   # Start the server
   npm run dev
   \`\`\`

2. **Frontend Setup**
   \`\`\`bash
   cd frontend
   npm install
   npm start
   \`\`\`

## API Documentation

The API is fully documented using Swagger/OpenAPI. Once the server is running, visit:
- http://localhost:5000/api-docs

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

#### Tasks
- `GET /api/tasks` - Get all tasks (with filtering, sorting, pagination)
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/:id/documents/:documentId` - Download task document

#### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password` (String, Hashed)
- `firstName` (String)
- `lastName` (String)
- `role` (Enum: 'user', 'admin')
- `isActive` (Boolean)
- `createdAt`, `updatedAt` (Timestamps)

### Tasks Table
- `id` (UUID, Primary Key)
- `title` (String)
- `description` (Text)
- `status` (Enum: 'pending', 'in-progress', 'completed', 'cancelled')
- `priority` (Enum: 'low', 'medium', 'high', 'urgent')
- `dueDate` (Date)
- `assignedTo` (UUID, Foreign Key)
- `createdBy` (UUID, Foreign Key)
- `createdAt`, `updatedAt` (Timestamps)

### TaskDocuments Table
- `id` (UUID, Primary Key)
- `taskId` (UUID, Foreign Key)
- `filename` (String)
- `originalName` (String)
- `mimeType` (String)
- `size` (Integer)
- `path` (String)
- `createdAt`, `updatedAt` (Timestamps)

## Testing

### Backend Tests
\`\`\`bash
cd backend
npm test
npm run test:coverage
\`\`\`

### Frontend Tests
\`\`\`bash
cd frontend
npm test
npm run test:coverage
\`\`\`

## Project Structure

\`\`\`
task-management-system/
├── backend/
│   ├── config/
│   │   └── swagger.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── index.js
│   │   ├── User.js
│   │   ├── Task.js
│   │   └── TaskDocument.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   └── users.js
│   ├── uploads/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   └── App.js
│   └── package.json
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
└── README.md
\`\`\`

## Features in Detail

### Authentication & Security
- JWT tokens with 7-day expiration
- Password hashing using bcrypt
- Protected routes on both frontend and backend
- Role-based access control
- CORS protection
- Helmet.js for security headers

### Real-time Updates
- Socket.IO integration for live task updates
- Automatic UI updates when tasks are created, updated, or deleted
- User-specific room joining for targeted updates

### File Management
- PDF-only file uploads (up to 3 files per task)
- File size limit: 10MB per file
- Secure file storage with metadata in database
- File download with proper headers
- File deletion when tasks are removed

### Responsive Design
- Mobile-first approach with TailwindCSS
- Responsive navigation and layouts
- Touch-friendly interface elements
- Optimized for various screen sizes

## Environment Variables

### Backend (.env)
\`\`\`env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://username:password@host:port/database
JWT_SECRET=your-jwt-secret-key
FRONTEND_URL=http://localhost:3000
\`\`\`

### Frontend (.env)
\`\`\`env
REACT_APP_API_URL=http://localhost:5000/api
\`\`\`

## Deployment

### Docker Production Build
\`\`\`bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start production containers
docker-compose -f docker-compose.prod.yml up -d
\`\`\`

### Manual Deployment
1. Set up PostgreSQL database
2. Configure environment variables
3. Build frontend: `npm run build`
4. Start backend: `npm start`
5. Serve frontend build files

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Add tests for new functionality
5. Commit your changes: `git commit -am 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@taskmanager.com or create an issue in the GitHub repository.
