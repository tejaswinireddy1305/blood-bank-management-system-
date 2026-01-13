import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';

function Layout() {
  return (
    <div className="app-shell">
      <div className="app-surface">
        <div className="app-main">
          <Sidebar />
          <div className="content">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Layout;
