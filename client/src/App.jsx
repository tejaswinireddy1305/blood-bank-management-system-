 import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './pages/Dashboard.jsx';
import DonorManagement from './pages/DonorManagement.jsx';
import InventoryManagement from './pages/InventoryManagement.jsx';
import AuthPage from './pages/AuthPage.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import Transfusion from './pages/Transfusion.jsx';
import Requests from './pages/Requests.jsx';
import Search from './pages/Search.jsx';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/" element={<RequireAuth><Dashboard /></RequireAuth>} />
              <Route path="/donors" element={<RequireAuth><DonorManagement /></RequireAuth>} />
              <Route path="/inventory" element={<RequireAuth><InventoryManagement /></RequireAuth>} />
              <Route path="/transfusion" element={<RequireAuth><Transfusion /></RequireAuth>} />
              <Route path="/requests" element={<RequireAuth><Requests /></RequireAuth>} />
              <Route path="/search" element={<RequireAuth><Search /></RequireAuth>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
