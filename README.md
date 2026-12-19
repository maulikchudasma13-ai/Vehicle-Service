# Vehicle Service Record Manager (MERN)

A practical-exam-ready MERN application for managing vehicle service records.

## Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- npm

## 1. Configure MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Create a database user and password.
3. In Network Access, allow your current IP (for a quick classroom test you may temporarily allow `0.0.0.0/0`).
4. Copy the Node.js connection string.
5. Copy `backend/.env.example` to `backend/.env` and replace the placeholder values.

Example:
`MONGO_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/vehicle_service_db?retryWrites=true&w=majority`

Do not commit or share your real `.env` file.

## 2. Start backend
```bash
cd backend
npm install
# Create .env from .env.example and set MONGO_URI
npm run dev
```
Backend: http://localhost:5000
Health check: http://localhost:5000/api/health

## 3. Start frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## Features
- Create, list, edit, delete service records
- Change status: Pending / In Progress / Completed
- Search and status filtering
- Dashboard totals and status summaries
- Required-field validation and success/error messages
- Responsive animated interface

## Deployment outline
- Deploy backend to Render or Railway. Set `MONGO_URI` and `CLIENT_URL` in environment variables.
- Deploy frontend to Vercel or Netlify. Set `VITE_API_URL` to `https://YOUR-BACKEND-DOMAIN/api`.
- Add the deployed frontend domain to backend `CLIENT_URL`.
- MongoDB Atlas Network Access must allow the deployed backend's outbound connection (follow provider guidance).

## Exam note
The project uses MongoDB, Express.js, React.js and Node.js as required. For a viva, be ready to explain the Mongoose schema, REST API routes, React state, form validation and CRUD operations.
