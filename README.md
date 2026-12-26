# PayPulse HR — Employee Attendance & Salary Management

A responsive full-stack web application built for **Vibeathon E2E 2026** to manage employee records, daily attendance, leave requests, task assignments, salary structures, and monthly payroll previews (INR `₹`).

## Tech Stack
- **Frontend:** React 19, Vite 6, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, JWT, bcryptjs, Zod, Helmet, PDFKit, Google Gemini AI (`@google/genai`)
- **Database:** PostgreSQL / PGlite (`@electric-sql/pglite`) with Drizzle ORM (10 normalized tables)

## Key Features
- **Strict Role-Based Access Control (4 Roles):** HR Admin, Manager, Employee, and Payroll Officer
- **Executive Dashboard:** Live ticking date/time & WFO/WFH check-in timer, role-tailored KPIs, department payroll & attendance charts, AI insights
- **Attendance & Leave:** GitHub-style monthly attendance heatmap, visual team leave timeline, AI leave conflict advisor, automatic leave-to-attendance sync
- **Task Assignment:** HR & Managers assign tasks; Employees Agree or Disagree with comments
- **Salary & Payroll (INR `₹`):** Salary & bonus setup, interactive What-If Salary Simulator, monthly payroll preview, AI Payslip Explainer, server-generated PDF payslip download
- **Account & Settings:** Full employee profile details, Light/Dark mode, live Font Size scaling, 6 Accent Themes, and Live Frosted-Glass Ambient Backgrounds

## Local Setup

### 1. Start Backend
```bash
cd BACKEND/vibeathondastm/backend
npm install
npm run db:seed
npm run dev
```
*(Runs on `http://localhost:4000`)*

### 2. Start Frontend
```bash
npm install
npm run dev
```
*(Runs on `http://localhost:5173` and proxies `/api` to `http://localhost:4000`)*

## Seeded Accounts
Password for all seeded accounts: `DemoPass!2026`
- **HR Admin:** `hr.admin@northstar-demo.local`
- **Manager:** `manager@northstar-demo.local`
- **Payroll Officer:** `payroll@northstar-demo.local`
- **Employee:** `employee@northstar-demo.local`

> **Note:** Payroll previews and sample payslips are for demonstration and estimation only, not statutory payroll or tax advice.
