import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginScreen from './components/LoginScreen';
import Layout from './components/Layout';
import { ConfirmDialog, ToastContainer } from './components/UIPrimitives';
import AIAssistantDrawer from './components/AIAssistantDrawer';
import AmbientBackground from './components/AmbientBackground';
import DashboardPage from './pages/DashboardPage';
import EmployeesPage from './pages/EmployeesPage';
import AttendancePage from './pages/AttendancePage';
import LeavePage from './pages/LeavePage';
import TasksPage from './pages/TasksPage';
import SalarySetupPage from './pages/SalarySetupPage';
import PayrollPreviewPage from './pages/PayrollPreviewPage';
import RolesPage from './pages/RolesPage';
import AccountPage from './pages/AccountPage';
import SettingsPage from './pages/SettingsPage';

function AppContent() {
  const { currentUser, bootstrapping, permissions, activeTab } = useApp();

  if (bootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 animate-pulse flex items-center justify-center font-extrabold">
            PP
          </div>
          <p className="text-xs text-slate-400">Connecting to PayPulse HR...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <LoginScreen />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'employees':
        return permissions.canViewAllEmployees ? <EmployeesPage /> : <DashboardPage />;
      case 'attendance':
        return <AttendancePage />;
      case 'leave':
        return permissions.canAccessLeave ? <LeavePage /> : <DashboardPage />;
      case 'tasks':
        return permissions.canAccessTasks ? <TasksPage /> : <DashboardPage />;
      case 'salary':
        return permissions.canAccessSalarySetup ? <SalarySetupPage /> : <DashboardPage />;
      case 'payroll':
        return permissions.canAccessPayroll ? <PayrollPreviewPage /> : <DashboardPage />;
      case 'roles':
        return <RolesPage />;
      case 'account':
        return <AccountPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <AmbientBackground />
      <Layout>
        <div key={activeTab} className="animate-page-in">
          {renderPage()}
        </div>
      </Layout>
      <AIAssistantDrawer />
      <ConfirmDialog />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
