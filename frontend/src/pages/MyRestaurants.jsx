import { useState, useEffect } from 'react';
import API from '../services/api';
import Loading from '../components/Loading';
import './MyRestaurants.css';

function MyRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAddMenuItem, setShowAddMenuItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const [restaurantForm, setRestaurantForm] = useState({
    name: '',
    address: '',
    cuisine: '',
    is_open: true,
  });

  const [menuItemForm, setMenuItemForm] = useState({
    name: '',
    description: '',
    price: '',
  });

  const [editItemForm, setEditItemForm] = useState({
    name: '',
    description: '',
    price: '',
  });

  useEffect(() => {
    fetchRestaurants();
  }, []);

  async function fetchRestaurants() {
    try {

      const response = await API.get('/restaurants/');
      const userResponse = await API.get('/users/me');
      const currentUserId = userResponse.data.id;
      
      const ownedRestaurants = response.data.filter(
        (r) => r.owner_id === currentUserId
      );
      setRestaurants(ownedRestaurants);
    } catch (err) {
      setError('Failed to load restaurants');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddRestaurant(e) {
    e.preventDefault();
    try {
      await API.post('/restaurants/', restaurantForm);
      setShowAddForm(false);
      setRestaurantForm({ name: '', address: '', cuisine: '', is_open: true });
      fetchRestaurants();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to add restaurant');
    }
  }

  async function handleAddMenuItem(e, restaurantId) {
    e.preventDefault();
    try {
      await API.post(`/restaurants/${restaurantId}/menu-items`, {
        ...menuItemForm,
        price: parseFloat(menuItemForm.price),
      });
      setShowAddMenuItem(null);
      setMenuItemForm({ name: '', description: '', price: '' });
      fetchRestaurants();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to add menu item');
    }
  }

  async function toggleRestaurantStatus(restaurantId, currentStatus) {
    try {
      await API.patch(`/restaurants/${restaurantId}`, {
        is_open: !currentStatus,
      });
      fetchRestaurants();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update restaurant status');
    }
  }

  async function toggleMenuItemAvailability(itemId, currentAvailability) {
    try {
      await API.patch(`/menu-items/${itemId}`, {
        available: !currentAvailability,
      });
      fetchRestaurants();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update menu item');
    }
  }

  function startEditingItem(item) {
    setEditingItem(item.id);
    setEditItemForm({
      name: item.name,
      description: item.description,
      price: item.price,
    });
  }

  async function handleUpdateMenuItem(e, itemId) {
    e.preventDefault();
    try {
      await API.patch(`/menu-items/${itemId}`, {
        ...editItemForm,
        price: parseFloat(editItemForm.price),
      });
      setEditingItem(null);
      setEditItemForm({ name: '', description: '', price: '' });
      fetchRestaurants();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update menu item');
    }
  }

  async function handleDeleteMenuItem(itemId, itemName) {
    if (!window.confirm(`Are you sure you want to delete "${itemName}"?`)) {
      return;
    }
    try {
      await API.delete(`/menu-items/${itemId}`);
      fetchRestaurants();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete menu item');
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏪 My Restaurants</h1>
        <button
          className="add-restaurant-btn"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? 'Cancel' : '+ Add Restaurant'}
        </button>
      </div>

      {error && <div className="error-box">{error}</div>}

      {showAddForm && (
        <div className="form-card">
          <h3>Add New Restaurant</h3>
          <form onSubmit={handleAddRestaurant}>
            <div className="form-group">
              <label>Restaurant Name *</label>
              <input
                type="text"
                value={restaurantForm.name}
                onChange={(e) =>
                  setRestaurantForm({ ...restaurantForm, name: e.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Cuisine Type *</label>
              <input
                type="text"
                placeholder="e.g., Italian, Chinese, Indian"
                value={restaurantForm.cuisine}
                onChange={(e) =>
                  setRestaurantForm({
                    ...restaurantForm,
                    cuisine: e.target.value,
                  })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>Address *</label>
              <input
                type="text"
                value={restaurantForm.address}
                onChange={(e) =>
                  setRestaurantForm({
                    ...restaurantForm,
                    address: e.target.value,
                  })
                }
                required
              />
            </div>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={restaurantForm.is_open}
                  onChange={(e) =>
                    setRestaurantForm({
                      ...restaurantForm,
                      is_open: e.target.checked,
                    })
                  }
                />
                {' '}Open for business
              </label>
            </div>
            <button type="submit" className="submit-btn">
              Add Restaurant
            </button>
          </form>
        </div>
      )}

      {restaurants.length === 0 ? (
        <div className="empty-state">
          <p>No restaurants yet. Add your first restaurant!</p>
        </div>
      ) : (
        <div className="my-restaurants-list">
          {restaurants.map((restaurant) => (
            <div key={restaurant.id} className="my-restaurant-card">
              <div className="my-restaurant-header">
                <div>
                  <h3>{restaurant.name}</h3>
                  <p>📍 {restaurant.address}</p>
                  <p>🍽️ {restaurant.cuisine}</p>
                  <div className="restaurant-status-toggle">
                    {restaurant.is_open ? (
                      <span className="open-badge">✅ Open</span>
                    ) : (
                      <span className="closed-badge">❌ Closed</span>
                    )}
                    <button
                      className="toggle-btn"
                      onClick={() =>
                        toggleRestaurantStatus(restaurant.id, restaurant.is_open)
                      }
                    >
                      {restaurant.is_open ? 'Close Restaurant' : 'Open Restaurant'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="menu-items-section">
                <div className="menu-items-header">
                  <h4>Menu Items</h4>
                  <button
                    className="add-menu-item-btn"
                    onClick={() =>
                      setShowAddMenuItem(
                        showAddMenuItem === restaurant.id
                          ? null
                          : restaurant.id
                      )
                    }
                  >
                    {showAddMenuItem === restaurant.id ? 'Cancel' : '+ Add Item'}
                  </button>
                </div>

                {showAddMenuItem === restaurant.id && (
                  <div className="menu-item-form">
                    <form onSubmit={(e) => handleAddMenuItem(e, restaurant.id)}>
                      <div className="form-row">
                        <input
                          type="text"
                          placeholder="Item name *"
                          value={menuItemForm.name}
                          onChange={(e) =>
                            setMenuItemForm({
                              ...menuItemForm,
                              name: e.target.value,
                            })
                          }
                          required
                        />
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Price *"
                          value={menuItemForm.price}
                          onChange={(e) =>
                            setMenuItemForm({
                              ...menuItemForm,
                              price: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Description *"
                        value={menuItemForm.description}
                        onChange={(e) =>
                          setMenuItemForm({
                            ...menuItemForm,
                            description: e.target.value,
                          })
                        }
                        required
                      />
                      <button type="submit" className="submit-btn-small">
                        Add Menu Item
                      </button>
                    </form>
                  </div>
                )}

                {restaurant.menu_items?.length === 0 ? (
                  <p className="no-menu-items">No menu items yet</p>
                ) : (
                  <div className="menu-items-grid">
                    {restaurant.menu_items?.map((item) => (
                      <div key={item.id} className="menu-item-mini">
                        {editingItem === item.id ? (

                          <form onSubmit={(e) => handleUpdateMenuItem(e, item.id)} className="edit-item-form">
                            <input
                              type="text"
                              value={editItemForm.name}
                              onChange={(e) =>
                                setEditItemForm({ ...editItemForm, name: e.target.value })
                              }
                              required
                            />
                            <input
                              type="text"
                              value={editItemForm.description}
                              onChange={(e) =>
                                setEditItemForm({ ...editItemForm, description: e.target.value })
                              }
                              required
                            />
                            <input
                              type="number"
                              step="0.01"
                              value={editItemForm.price}
                              onChange={(e) =>
                                setEditItemForm({ ...editItemForm, price: e.target.value })
                              }
                              required
                            />
                            <div className="edit-actions">
                              <button type="submit" className="save-btn">Save</button>
                              <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => setEditingItem(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        ) : (

                          <>
                            <div className="item-details">
                              <strong>{item.name}</strong>
                              <p>{item.description}</p>
                              <div className="item-controls">
                                <div className="item-status">
                                  {item.available ? (
                                    <span className="available-badge">✓ Available</span>
                                  ) : (
                                    <span className="unavailable-badge">✗ Unavailable</span>
                                  )}
                                  <button
                                    className="toggle-availability-btn"
                                    onClick={() =>
                                      toggleMenuItemAvailability(item.id, item.available)
                                    }
                                  >
                                    {item.available ? 'Mark Unavailable' : 'Mark Available'}
                                  </button>
                                </div>
                                <div className="item-actions">
                                  <button
                                    className="edit-btn"
                                    onClick={() => startEditingItem(item)}
                                  >
                                    ✏️ Edit
                                  </button>
                                  <button
                                    className="delete-btn"
                                    onClick={() => handleDeleteMenuItem(item.id, item.name)}
                                  >
                                    🗑️ Delete
                                  </button>
                                </div>
                              </div>
                            </div>
                            <span className="item-price">₹{item.price}</span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyRestaurants;
