import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">BBMS</div>
      <nav>
        <NavLink className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`} to="/">
          <span className="icon">🏠</span> Dashboard
        </NavLink>
        <NavLink className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`} to="/donors">
          <span className="icon">🩸</span> Donor Management
        </NavLink>
        <NavLink className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`} to="/inventory">
          <span className="icon">📦</span> Inventory
        </NavLink>
        <NavLink className="nav-link" to="/transfusion"><span className="icon">💉</span> Transfusion</NavLink>
        <NavLink className="nav-link" to="/requests"><span className="icon">📥</span> Blood Requests</NavLink>
        <NavLink className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`} to="/auth">
          <span className="icon">👤</span> Staff / Admin
        </NavLink>
      </nav>
    </aside>
  );
}
