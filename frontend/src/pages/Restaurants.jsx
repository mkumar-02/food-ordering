import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import Loading from '../components/Loading';
import './Restaurants.css';

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchRestaurants();
  }, []);

  async function fetchRestaurants() {
    try {
      const response = await API.get('/restaurants/');
      setRestaurants(response.data);
    } catch (err) {
      setError('Failed to load restaurants');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="page-container">
        <div className="error-box">{error}</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🍽️ Restaurants</h1>
        <p>Discover delicious food from the best restaurants</p>
      </div>

      {restaurants.length === 0 ? (
        <div className="empty-state">
          <p>No restaurants available yet.</p>
        </div>
      ) : (
        <div className="restaurants-grid">
          {restaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className="restaurant-card"
              onClick={() => navigate(`/restaurants/${restaurant.id}`)}
            >
              <div className="restaurant-image">
                🏪
              </div>
              <div className="restaurant-info">
                <h3>{restaurant.name}</h3>
                <p className="restaurant-address">📍 {restaurant.address}</p>
                <p className="restaurant-cuisine">🍽️ {restaurant.cuisine}</p>
                {restaurant.is_open ? (
                  <span className="open-badge">✅ Open</span>
                ) : (
                  <span className="closed-badge">❌ Closed</span>
                )}
                <div className="restaurant-footer">
                  <span className="view-menu-btn">View Menu →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Restaurants;
