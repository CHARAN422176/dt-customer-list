import React from 'react';
import './Header.css';
import logo from '../../assets/Doubletick Logo.png';

function Header({ totalCustomers }) {
  return (
    <header className="app-header">
      <div className="logo-container">
        <img src={logo} alt="DoubleTick Logo" className="logo" />
      </div>
      <div className="header-title">
        <h1>All Customers</h1>
        <span className="customer-count">{totalCustomers.toLocaleString()}</span>
      </div>
    </header>
  );
}

export default Header;