import { Link, useNavigate } from 'react-router-dom';
import { HiOutlineMenuAlt3, HiX } from 'react-icons/hi';
import { IoNotificationsOutline } from 'react-icons/io5';
import { RiAuctionLine } from 'react-icons/ri';
import { useState } from 'react';
import useStore from '../store/useStore';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, notifications } = useStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar" id="main-navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <RiAuctionLine className="brand-icon" />
          <span>SmartAuction</span>
        </Link>

        <button
          className="mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <HiX /> : <HiOutlineMenuAlt3 />}
        </button>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {user ? (
            <>
              <Link to="/" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to="/create-auction" onClick={() => setMenuOpen(false)}>
                Create Auction
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)}>
                  Admin Panel
                </Link>
              )}

              <div className="navbar-right">
                <div className="notification-wrapper">
                  <button
                    className="icon-btn"
                    onClick={() => setShowNotifications(!showNotifications)}
                    aria-label="Notifications"
                  >
                    <IoNotificationsOutline />
                    {unreadCount > 0 && (
                      <span className="notif-badge">{unreadCount}</span>
                    )}
                  </button>
                  {showNotifications && (
                    <div className="notif-dropdown glass-card">
                      <div className="notif-header">
                        <span>Notifications</span>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="notif-empty">No notifications</p>
                      ) : (
                        <ul className="notif-list">
                          {notifications.slice(0, 10).map((n) => (
                            <li
                              key={n.id}
                              className={`notif-item ${n.read ? '' : 'unread'}`}
                            >
                              {n.message}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                <div className="user-info">
                  <span className="user-avatar">
                    {user.username?.charAt(0).toUpperCase()}
                  </span>
                  <span className="user-name">{user.username}</span>
                </div>

                <button className="btn btn-sm btn-secondary" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="navbar-right">
              <Link to="/login" className="btn btn-sm btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
