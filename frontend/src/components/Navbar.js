import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        📋 PM Tool
      </Link>
      <div className="nav-right">
        {user && (
          <>
            <span className="avatar" style={{ background: user.avatarColor }}>
              {user.name?.[0]?.toUpperCase()}
            </span>
            <span className="user-name">{user.name}</span>
            <button
              className="btn-link"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
