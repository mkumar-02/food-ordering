import { Link, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useUser();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🍔 Foodie
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/" className="navbar-link">
                Restaurants
              </Link>

              {user.role === 'customer' && (
                <>
                  <Link to="/orders" className="navbar-link">
                    My Orders
                  </Link>
                  <Link to="/cart" className="navbar-link cart-link">
                    🛒 Cart
                    {totalItems > 0 && (
                      <span className="cart-badge">{totalItems}</span>
                    )}
                  </Link>
                </>
              )}

              {user.role === 'restaurant_owner' && (
                <>
                  <Link to="/my-restaurants" className="navbar-link">
                    My Restaurants
                  </Link>
                  <Link to="/orders" className="navbar-link">
                    Orders
                  </Link>
                </>
              )}

              {user.role === 'admin' && (
                <>
                  <Link to="/admin" className="navbar-link">
                    Admin Dashboard
                  </Link>
                  <Link to="/orders" className="navbar-link">
                    All Orders
                  </Link>
                </>
              )}

              <div className="navbar-user">
                <span className="user-name">👤 {user.username}</span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Login
              </Link>
              <Link to="/register" className="navbar-link navbar-btn">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
