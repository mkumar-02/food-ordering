import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import API from '../services/api';
import Loading from '../components/Loading';
import './Orders.css';

function Orders() {
  const { user } = useUser();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      const response = await API.get('/orders/');
      setOrders(response.data);
    } catch (err) {
      setError('Failed to load orders');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelOrder(orderId) {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      await API.post(`/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to cancel order');
    }
  }

  async function handleUpdateStatus(orderId, newStatus) {
    try {
      await API.post(`/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update order status');
    }
  }

  function getStatusColor(status) {
    const colors = {
      placed: '#f39c12',
      confirmed: '#3498db',
      preparing: '#9b59b6',
      out_for_delivery: '#1abc9c',
      delivered: '#27ae60',
      cancelled: '#e74c3c',
    };
    return colors[status] || '#95a5a6';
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
        <h1>📦 Orders</h1>
        <p>
          {user?.role === 'customer'
            ? 'Track your orders'
            : user?.role === 'restaurant_owner'
            ? 'Manage restaurant orders'
            : 'All orders'}
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <p>No orders yet.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h3>Order #{order.id}</h3>
                  <p className="order-date">
                    {new Date(order.created_at).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </p>
                </div>
                <div
                  className="order-status"
                  style={{ background: getStatusColor(order.status) }}
                >
                  {order.status.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              <div className="order-info">
                <p>🏪 <strong>Restaurant:</strong> {order.restaurant?.name || `Restaurant #${order.restaurant_id}`}</p>
                {user?.role !== 'customer' && order.customer && (
                  <p>👤 <strong>Customer:</strong> {order.customer.username} ({order.customer.email})</p>
                )}
              </div>

              <div className="order-items">
                <h4>Items:</h4>
                {order.items.map((item) => (
                  <div key={item.id} className="order-item">
                    <span>{item.menu_item?.name || 'Item'}</span>
                    <span>
                      {item.quantity} × ₹{parseFloat(item.price || item.unit_price).toFixed(2)} = ₹
                      {parseFloat(item.subtotal || (item.unit_price * item.quantity)).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="order-footer">
                <div className="order-total">
                  <strong>Total:</strong> ₹{parseFloat(order.total_amount).toFixed(2)}
                </div>

                <div className="order-actions">
                  {user?.role === 'customer' &&
                    (order.status === 'placed' || order.status === 'confirmed') && (
                      <button
                        className="cancel-order-btn"
                        onClick={() => handleCancelOrder(order.id)}
                      >
                        Cancel Order
                      </button>
                    )}

                  {user?.role === 'restaurant_owner' &&
                    order.status !== 'cancelled' &&
                    order.status !== 'delivered' && (
                      <div className="status-controls">
                        {order.status === 'placed' && (
                          <button
                            className="status-btn confirm"
                            onClick={() =>
                              handleUpdateStatus(order.id, 'confirmed')
                            }
                          >
                            Confirm
                          </button>
                        )}
                        {order.status === 'confirmed' && (
                          <button
                            className="status-btn preparing"
                            onClick={() =>
                              handleUpdateStatus(order.id, 'preparing')
                            }
                          >
                            Start Preparing
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            className="status-btn delivery"
                            onClick={() =>
                              handleUpdateStatus(order.id, 'out_for_delivery')
                            }
                          >
                            Out for Delivery
                          </button>
                        )}
                        {order.status === 'out_for_delivery' && (
                          <button
                            className="status-btn delivered"
                            onClick={() =>
                              handleUpdateStatus(order.id, 'delivered')
                            }
                          >
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
