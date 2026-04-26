# 🛍️ My-Store (SPM Project)

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active-success?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Frontend-Next.js-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/Backend-Node.js-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/Database-MongoDB-brightgreen?style=for-the-badge&logo=mongodb" />
</p>

A full-stack e-commerce web application built using **Next.js**, **Node.js**, and **MongoDB**. It provides authentication, product management, admin dashboard, and email services with a clean modular architecture.

---

✨ Features:
- JWT Authentication (Login/Register)
- Product & Category Management
- Admin Dashboard for control panel
- Quote / Request handling system
- Email integration using SendGrid
- REST API backend with Express
- Responsive UI using Tailwind CSS

---

🧰 Tech Stack:
Frontend: Next.js, React, Tailwind CSS  
Backend: Node.js, Express.js  
Database: MongoDB  
Auth: JWT  
Email Service: SendGrid  

---

📁 Project Structure:
SPM-Harmain/
├── Backend/ → Node.js + Express API (controllers, models, routes, middlewares)
├── frontend/ → Next.js application (pages, components, styles, public)
├── Docs & Templates/ → Project documentation (reports, retrospectives, etc.)

---

🚀 Setup Instructions:

Clone repository:
git clone https://github.com/harman-dev1/My-Store.git  
cd My-Store  

Backend setup:
cd Backend  
npm install  

Create Backend .env file:
MONGO_URI=your_mongodb_uri  
JWT_SECRET=your_secret_key  
SENDGRID_API_KEY=your_sendgrid_key  

Run backend:
npm start  

Frontend setup:
cd frontend  
npm install  

Create frontend .env.local:
NEXT_PUBLIC_API_URL=http://localhost:5000  

Run frontend:
npm run dev  

---

🔐 Important Notes:
- node_modules is NOT included because it is auto-generated using npm install
- .env files are excluded for security reasons
- You must create your own .env files before running the project

---

👨‍💻 Author:
Harman Iftikhar  
Full Stack Developer  
