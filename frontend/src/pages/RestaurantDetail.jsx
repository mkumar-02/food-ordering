import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';
import Loading from '../components/Loading';
import './RestaurantDetail.css';

function RestaurantDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addedItems, setAddedItems] = useState({});

  useEffect(() => {
    fetchRestaurant();
  }, [id]);

  async function fetchRestaurant() {
    try {
      const response = await API.get(`/restaurants/${id}`);
      setRestaurant(response.data);
    } catch (err) {
      setError('Failed to load restaurant details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleAddToCart(item) {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'customer') {
      alert('Only customers can add items to cart');
      return;
    }

    addToCart(item, restaurant);
    setAddedItems({ ...addedItems, [item.id]: true });
    
    setTimeout(() => {
      setAddedItems({ ...addedItems, [item.id]: false });
    }, 2000);
  }

  if (loading) return <Loading />;

  if (error || !restaurant) {
    return (
      <div className="page-container">
        <div className="error-box">{error || 'Restaurant not found'}</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="restaurant-detail-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Back to Restaurants
        </button>
        <div className="restaurant-hero">
          <div className="restaurant-hero-icon">🏪</div>
          <div>
            <h1>{restaurant.name}</h1>
            <p className="restaurant-detail-address">📍 {restaurant.address}</p>
            <p className="restaurant-detail-cuisine">🍽️ {restaurant.cuisine}</p>
            {restaurant.is_open ? (
              <span className="restaurant-open-badge">✅ Open Now</span>
            ) : (
              <span className="restaurant-closed-badge">❌ Closed</span>
            )}
          </div>
        </div>
      </div>

      <div className="menu-section">
        <h2>🍽️ Menu</h2>
        {!restaurant.menu_items || restaurant.menu_items.length === 0 ? (
          <div className="empty-state">
            <p>No menu items available yet.</p>
          </div>
        ) : (
          <div className="menu-grid">
            {restaurant.menu_items.map((item) => (
              <div key={item.id} className="menu-item-card">
                <div className="menu-item-icon">🍽️</div>
                <div className="menu-item-info">
                  <h3>{item.name}</h3>
                  <p className="menu-item-description">{item.description}</p>
                  <div className="menu-item-footer">
                    <span className="menu-item-price">₹{item.price}</span>
                    {item.available ? (
                      <button
                        className={`add-to-cart-btn ${addedItems[item.id] ? 'added' : ''}`}
                        onClick={() => handleAddToCart(item)}
                      >
                        {addedItems[item.id] ? '✓ Added' : '+ Add to Cart'}
                      </button>
                    ) : (
                      <span className="unavailable-badge">Unavailable</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RestaurantDetail;
