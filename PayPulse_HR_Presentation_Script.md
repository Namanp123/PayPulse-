# PayPulse HR — 5-Minute Presentation Speaker Script
**Topic:** Employee Attendance & Salary Management (Vibeathon E2E 2026)  
**Companion Deck:** `PayPulse_HR_Presentation.pptx` (5 Slides)

---

## Slide 1 — Introduction & Problem Statement (~35 seconds)
> "Good afternoon everyone! We are presenting **PayPulse HR**, a full-stack, responsive web application for **Employee Attendance, Leave, Task, and Salary Management** built for small and growing companies.
>
> Small businesses often juggle spreadsheets for daily check-ins, emails for leave approvals, and manual formulas for monthly payslips—which leads to payroll errors and zero visibility for employees.
>
> PayPulse HR solves this with a single end-to-end workflow across **four distinct roles**: **HR Admin**, **Manager**, **Employee**, and **Payroll Officer**, where every screen and action is strictly filtered by role."

---

## Slide 2 — What We Used for the Frontend (~60 seconds)
> "For the **Frontend**, we built a fast, responsive Single Page Application using **React 19** and **Vite 6**, styled with **Tailwind CSS v4**.
>
> To make data visual and easy to act on, we integrated **Recharts** for interactive department payroll bar charts, attendance status donut charts, and a live **What-If Salary Simulator**, along with **Lucide React** for clean, consistent iconography.
>
> Beyond the core required modules, we added high-impact UX features:
> - A **live ticking date/time & shift check-in widget** with WFO/WFH mode.
> - A **GitHub-style monthly Attendance Heatmap** and **Visual Team Leave Timeline**.
> - A **Task Assignment module** where HR and Managers assign tasks and track whether employees **Agreed** or **Disagreed**.
> - A dedicated **Account** page showing complete employee details, and a **Settings** page where users can customize **Font Size**, **6 Accent Colors**, **Light/Dark Mode**, and **Live Frosted-Glass Backgrounds** in real time.
>
> Everything is mobile-responsive with a dedicated bottom navigation bar for phones."

---

## Slide 3 — What We Used for the Backend (~60 seconds)
> "For the **Backend**, we built a strongly-typed REST API using **Node.js**, **Express.js**, and **TypeScript**.
>
> For **security and reliability**, we used:
> - **JWT (`jsonwebtoken`)** for stateless authentication and **role-based access control (RBAC)** middleware so, for example, an Employee can view their own payslip but is blocked at the API level from editing salary structures.
> - **`bcryptjs`** for secure password hashing—we never store plain-text passwords.
> - **Zod** for strict server-side request validation, plus **Helmet** and **CORS** for HTTP security headers.
>
> On the business logic side:
> - Approving a leave request automatically marks the employee's attendance rows as `on_leave` and feeds directly into monthly payroll deductions.
> - We integrated **PDFKit** to generate real, downloadable **PDF payslips** on the server with a clear demo disclaimer.
> - And for our **AI feature**, we connected **`@google/genai` (Google Gemini)** with an automatic rule-based fallback so the HR Copilot, Leave Conflict Advisor, and Payslip Explainer work reliably even without an API key."

---

## Slide 4 — What We Used for the Database (~50 seconds)
> "For the **Database layer**, we used **PostgreSQL** powered by **PGlite (`@electric-sql/pglite`)** for zero-config local persistence and seamless production switching to hosted Postgres via `DATABASE_URL`.
>
> All queries and schema migrations are managed through **Drizzle ORM**, which gives us full TypeScript type safety and parameterized queries to prevent SQL injection.
>
> Our schema consists of **10 normalized relational tables**:
> - `roles`, `departments`, `users`, and `employees` for identity and org structure.
> - `attendance`, `leave_types`, and `leave_requests` for daily tracking and approval workflows.
> - `salary_structures`, `payroll_runs`, and `payslips` for consistent monthly salary calculations.
>
> We also enforced data integrity using foreign keys and composite unique indexes—such as one attendance record per employee per date, and one payroll run per month/year."

---

## Slide 5 — End-to-End Architecture & Live Demo Transition (~35 seconds)
> "Putting it all together: our **React + Vite frontend** communicates over JSON REST APIs with our **Express + TypeScript backend**, which enforces JWT/RBAC rules, persists to **PostgreSQL via Drizzle ORM**, and powers our **AI Assistant** and **PDFKit payslip engine**.
>
> Now let's jump into our **live demo** to show the complete end-to-end journey: logging in as HR, Manager, Payroll Officer, and Employee, checking in, approving a leave, assigning a task, recalculating payroll, and downloading a live PDF payslip. Thank you!"

---

## Quick Q&A Cheat Sheet (For Judges)
- **Why Drizzle ORM + PostgreSQL/PGlite?** Type-safe SQL queries, automatic protection against SQL injection, clean migrations, and instant portability from local PGlite to cloud PostgreSQL.
- **How is RBAC enforced?** Both in the frontend UI (role-filtered navigation and views) and on the backend via Express `requireAuth` and `requireRoles(...)` middleware.
- **How does the AI feature work responsibly?** It uses live database metrics via `/api/ai/assist` (Gemini API with rule-based fallback), never exposes other employees' salary data to regular employees, and clearly labels payroll outputs as estimation/demo previews.
