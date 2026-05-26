# Krisharthi - Project Setup & Run Guide

Welcome to the **Krisharthi** project! This document provides complete, step-by-step instructions on how to set up and run the entire application from scratch. 

The Krisharthi platform consists of three main components:
1. **Frontend Main**: A React/Vite web application.
2. **Backend**: A Node.js/Express server handling core logic, users, and database operations.
3. **ML Backend**: A FastAPI Python server handling machine learning models for disease detection and crop recommendations.

---

## Prerequisites

Before starting, ensure you have the following installed on your system:
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **Python** (v3.10 or higher) - [Download here](https://www.python.org/)
- **MongoDB** (Running locally on default port 27017, or a MongoDB Atlas URI) - [Download here](https://www.mongodb.com/try/download/community)

---

## 1. Setup & Run the Main Backend (Node.js)

The main backend handles user authentication, data storage, and connects with the frontend.

### Steps:
1. Open a new terminal.
2. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Configure Environment Variables:
   Ensure you have a `.env` file in the `backend` directory. It should contain at least:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/krisharthi
   JWT_SECRET=your_jwt_secret
   # Other keys like GEMINI_API_KEY, SMTP keys, etc.
   ```
5. Start the server:
   ```bash
   npm run dev
   ```
   *The backend should now be running on `http://localhost:5000`.*

---

## 2. Setup & Run the ML Backend (FastAPI Python)

The ML backend processes images for plant disease classification and runs algorithms for crop recommendations.

### Steps:
1. Open a new terminal.
2. Navigate to the `ml_backend` directory:
   ```bash
   cd ml_backend
   ```
3. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   ```
4. Activate the virtual environment:
   - **Windows:**
     ```bash
     venv\Scripts\activate
     ```
   - **Mac/Linux:**
     ```bash
     source venv/bin/activate
     ```
5. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
6. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   *The ML backend should now be running on `http://localhost:8000`.*

---

## 3. Setup & Run the Frontend (React/Vite)

The frontend is the user interface where users interact with the system.

### Steps:
1. Open a new terminal.
2. Navigate to the `frontend_main` directory:
   ```bash
   cd frontend_main
   ```
3. Install the dependencies using npm:
   ```bash
   npm install
   ```
4. Configure Environment Variables:
   Ensure you have a `.env` file in the `frontend_main` directory containing required keys like:
   ```env
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend should now be running (usually on `http://localhost:5173`). Open this link in your browser to view the application.*

---

## Summary of Running Ports

When fully running, you should have three active terminals with the following services:
- **Frontend:** `http://localhost:5173`
- **Main Backend (Node.js):** `http://localhost:5000`
- **ML Backend (FastAPI):** `http://localhost:8000`

If you encounter any issues, ensure that all `.env` files are correctly configured and that MongoDB is running locally.
