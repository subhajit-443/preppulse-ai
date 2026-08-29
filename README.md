# ⚡ PrepPulse AI — Multi-Round Voice & Text AI Mock Interview Platform

**PrepPulse AI** is a state-of-the-art, full-stack mock interview preparation platform powered by **FastAPI**, **Next.js 14**, **SQLAlchemy**, and **OpenAI**. It simulates realistic 4-round technical & executive candidate evaluations with real-time speech-to-text, adaptive follow-up probing, and deep competency analytics.

---

## 📖 Table of Contents

- [✨ Key Features](#-key-features)
- [🛠️ Technology Stack](#-technology-stack)
- [📁 Repository Structure](#-repository-structure)
- [🚀 Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1️⃣ Backend Setup](#1-backend-setup)
  - [2️⃣ Frontend Setup](#2-frontend-setup)
- [🌐 Production Deployment](#-production-deployment)
- [🛡️ License](#-license)

---

## ✨ Key Features

- 🎯 **Structured 4-Round Interview Pipeline**:
  1. **HR & Behavioral Round**: Evaluates cultural fit and communication using the **STAR Method** (Situation, Task, Action, Result).
  2. **Technical Theory & Fundamentals**: Tests core CS concepts (Data Structures, Algorithms, DBMS, OS, Networking).
  3. **System Design & Architecture**: Evaluates high-scale architecture, databases, API design, and trade-offs.
  4. **Managerial & Leadership Round**: Tests situational decision-making, conflict resolution, and ownership.
- 🎙️ **Dual-Mode Voice & Text Engine**:
  - Real-time Speech-to-Text (STT) powered by Web Speech API.
  - Text-to-Speech (TTS) audio playback for AI interviewer questions.
  - Interactive text input fallback mode.
- 🧠 **Adaptive Probing Engine**: Generates 1 targeted follow-up question per response to test depth and candidate trade-offs.
- 📄 **PDF Resume Ingestion**: Automatic text extraction from uploaded PDF resumes using PyPDF2.
- 📊 **Interactive Recharts Analytics**:
  - Overall Readiness Score (0-100).
  - Radar Competency Maps (Communication, Problem Solving, Technical, System Architecture, Leadership).
  - Speech metric tracking: Words Per Minute (WPM), silence duration, filler-word counters, and STAR alignment ratios.
- 🔒 **Enterprise Authentication & Security**:
  - JWT Access Token authentication.
  - Password hashing with `passlib[bcrypt]`.
  - Google OAuth 2.0 integration ready.
  - Protected API & Client-side Auth Guards.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts |
| **Backend** | Python 3.11, FastAPI, Pydantic v2, PyPDF2, OpenAI GPT API |
| **Database & ORM** | PostgreSQL (`preppulse_db`), SQLAlchemy 2.0 (Declarative Base), `psycopg2` |
| **Authentication** | JWT (Python-JOSE), Passlib (Bcrypt), OAuth 2.0 |

---

## 📁 Repository Structure

```text
ai_interview/
├── backend/                  # FastAPI Backend API Service
│   ├── main.py               # API Gateway & Route Controllers
│   ├── auth_router.py        # Authentication Endpoints (/register, /login, /me)
│   ├── auth_utils.py         # JWT Token Generation & Bcrypt Hashing
│   ├── database.py           # SQLAlchemy Engine & Session Lifecycle
│   ├── models.py             # Database Schemas (User, Session, Transcript, Analytics)
│   ├── schemas.py            # Pydantic Validation Models
│   ├── ai_service.py         # OpenAI Synthesis & PDF Extraction Logic
│   ├── requirements.txt      # Python Dependencies
│   └── .env                  # Backend Environment Variables
├── src/                      # Next.js Frontend Application
│   ├── app/                  # App Router Pages
│   │   ├── auth/             # Sign In / Register Page
│   │   ├── setup/            # Interview Configuration & Resume Upload
│   │   ├── interview/[id]/   # Real-Time AI Interview Execution Engine
│   │   ├── dashboard/[id]/   # Recharts Performance Analytics Report
│   │   ├── layout.tsx        # Global Layout & Header Provider
│   │   └── page.tsx          # Landing Page
│   ├── components/           # Reusable Components (Navbar, etc.)
│   └── lib/                  # Client API Fetch Helpers
├── public/                   # Static Assets
├── .env.local                # Frontend Environment Variables
├── .gitignore                # Git Exclusion Rules
├── package.json              # Frontend Dependencies
└── README.md                 # Project Documentation
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **Python**: v3.10.0 or higher
- **PostgreSQL**: v14.0 or higher (or SQLite for quick testing)

---

### 1️⃣ Backend Setup

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file inside `backend/`:
   ```env
   DATABASE_URL=postgresql://postgres:ss123@localhost:5432/preppulse_db
   OPENAI_API_KEY=your_openai_api_key_here
   JWT_SECRET_KEY=super_secret_jwt_key_12345
   ```

5. Start the FastAPI backend server:
   ```bash
   uvicorn main:app --reload --port 8080
   ```
   The API will start at **`http://localhost:8080`** (Swagger docs available at `http://localhost:8080/docs`).

---

### 2️⃣ Frontend Setup

1. Open a new terminal in the root directory:
   ```bash
   cd ai_interview
   ```

2. Install Node.js dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```

4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   Open **`http://localhost:3000`** in your browser.

---

## 🌐 Production Deployment

| Component | Platform | Build & Run Configuration |
|---|---|---|
| **Database** | Neon.tech / Supabase | PostgreSQL Cloud Connection String |
| **Backend** | Render.com | Build: `pip install -r backend/requirements.txt`<br>Start: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT` |
| **Frontend** | Vercel | Framework: Next.js<br>Env: `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com` |

---

## 🛡️ License

This project is licensed under the MIT License — see the LICENSE file for details.
