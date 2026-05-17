# AtomQuest: Goal Setting & Tracking Portal

A comprehensive, dynamic, and responsive web application designed for the AtomQuest Hackathon 1.0. This portal digitizes the Goal Setting and Tracking lifecycle.

## 🚀 Features

- **Role-Based Workflows**: Tailored experiences for Employees, Managers, and Admins.
- **Phase 1 (Goal Setting)**: Create goals, assign Unit of Measurement (UoM), set targets and weightages (totaling 100%). Manager approval workflow with inline editing and locking.
- **Phase 2 (Quarterly Check-ins)**: Employees update achievements. System calculates progress based on UoM formulas. Managers leave structured feedback.
- **Admin Controls**: Shift cycle phases (Goal Setting vs Q1-Q4 Check-ins) and distribute shared KPIs directly to departments.
- **Premium UI**: Glassmorphism, smooth animations, dynamic feedback, vanilla CSS without heavy UI libraries.

## 🏗 Architecture

```mermaid
graph TD
    A[Client UI - React/Vite] --> B[State Management - Zustand]
    B --> C[Mock Database / Store]
    
    subgraph Frontend Routing
        D[Dashboard]
        E[Goal Setting]
        F[Manager Review]
        G[Quarterly Check-in]
        H[Admin Panel]
    end
    
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    
    C --> |Mock Users| I((Employee Persona))
    C --> |Mock Users| J((Manager Persona))
    C --> |Mock Users| K((Admin Persona))
```

### Technology Stack
- **Framework**: Vite + React 18 + TypeScript
- **Styling**: Vanilla CSS (Global Variables, CSS Modules equivalent, responsive design, dark mode by default).
- **State Management**: Zustand (lightweight, provides mock data persistence).
- **Icons**: Lucide React.
- **Routing**: React Router DOM v6.

## 🔑 Login Credentials

The system provides a mock login screen to easily test all three personas:

1. **Employee**: `john@atomquest.com` (Select "Log in as Employee" button)
2. **Manager**: `sarah@atomquest.com` (Select "Log in as Manager" button)
3. **Admin**: `admin@atomquest.com` (Select "Log in as Admin" button)

## 🛠 Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

## 📋 Evaluation Criteria Adherence
- **Functionality**: E2E workflows are fully mock-functional using Zustand.
- **BRD**: Validation rules (100% weight, max 8 goals, min 10% weight) are enforced. Progress is calculated correctly.
- **Cost Optimisation**: Zero-backend architecture using pure React makes this extremely cheap to host (e.g., GitHub Pages, Vercel free tier).

