import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import { LiveOrdersProvider } from '../context/LiveOrdersContext';
import TopHeader from '../components/common/TopHeader';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <LiveOrdersProvider role="admin">
      <div className="app-layout">
        <Sidebar role="admin" isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="main-content">
          <TopHeader onMenuClick={() => setSidebarOpen(true)} />
          <main className="page-content animate-fade-in">
            <Outlet />
          </main>
        </div>
        <div
          className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />
      </div>
    </LiveOrdersProvider>
  );
}
