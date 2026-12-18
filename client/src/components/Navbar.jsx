import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice.js';
import { clearCartState } from '../redux/cartSlice.js';

function Navbar() {
  const dispatch = useDispatch();
  const { token, user, checkingSession } = useSelector((state) => state.auth);
  const itemCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  );
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartState());
    closeMenu();
  };

  return (
    <header className="site-header">
      <div className="nav-container">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="ShopEase home">
          <span className="brand-mark">S</span>
          <span>ShopEase</span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/products" onClick={closeMenu}>Products</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          {token && user && user.role !== 'admin' && (
            <>
              <NavLink to="/cart" onClick={closeMenu}>
                Cart{itemCount > 0 && <span className="cart-count">{itemCount}</span>}
              </NavLink>
              <NavLink to="/orders" onClick={closeMenu}>Orders</NavLink>
            </>
          )}
          {token && user && !checkingSession && user.role === 'admin' && (
            <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
          )}
          <div className="nav-account">
            {token && user ? (
              <>
                <span className="welcome-user">Hi, {user.name}</span>
                <button className="button button-outline button-small" type="button" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
                <Link className="button button-primary button-small" to="/register" onClick={closeMenu}>
                  Create account
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
