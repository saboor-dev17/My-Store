# 🛍️ My-Store

<p align="center">
  <img src="https://img.shields.io/badge/Status-Completed-success?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-Next.js-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/Database-MongoDB-brightgreen?style=for-the-badge&logo=mongodb" />
</p>

## 📖 Overview

My-Store is a full-stack e-commerce web application developed as a **Software Project Management (SPM)** semester project. The application provides user authentication, product management, an administrative dashboard, and email integration while following a modular architecture.

## ✨ Features

- User Authentication (JWT)
- Product Management
- Category Management
- Admin Dashboard
- Quote & Request Management
- Email Integration (SendGrid)
- RESTful API using Express.js
- Responsive UI with Tailwind CSS

## 🛠️ Tech Stack

- **Frontend:** Next.js, React, Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT
- **Email:** SendGrid

## 📂 Project Structure

```
Backend/
frontend/
Docs & Templates/
```

## 🚀 Getting Started

### Clone

```bash
git clone https://github.com/saboor-dev17/My-Store.git
```

### Backend

```bash
cd Backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## 🔒 Environment Variables

Create the required `.env` files before running the application.

Backend:

```
MONGO_URI=
JWT_SECRET=
SENDGRID_API_KEY=
```

Frontend:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 👥 Team

This project was developed as part of a university Software Project Management (SPM) course by our project group.

Repository maintained by **Abdul Saboor**.