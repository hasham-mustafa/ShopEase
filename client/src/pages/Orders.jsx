import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { formatCurrency, formatDate } from '../services/format.js';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/orders')
      .then(({ data }) => {
        if (active) {
          setOrders(data.orders || []);
          setStatus('succeeded');
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || 'Could not load your orders');
          setStatus('failed');
        }
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="page container section">
      <div className="page-heading">
        <div><span className="eyebrow">Your ShopEase history</span><h1>Your orders</h1><p>Every good find, all in one place.</p></div>
        <Link className="text-link" to="/products">Shop products <span aria-hidden="true">→</span></Link>
      </div>
      {status === 'loading' && <p className="notice">Loading your orders…</p>}
      {status === 'failed' && <p className="form-message error-message" role="alert">{error}</p>}
      {status === 'succeeded' && orders.length === 0 && (
        <div className="empty-state"><div className="empty-icon" aria-hidden="true">✦</div><h2>No orders just yet</h2><p>Your next favourite is waiting to be found.</p><Link className="button button-primary" to="/products">Browse products</Link></div>
      )}
      {orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-top">
                <div><span className="eyebrow">Order #{order.id}</span><p>{formatDate(order.createdAt)}</p></div>
                <span className={`status-pill status-${order.status}`}>{order.status}</span>
              </div>
              <div className="order-card-bottom">
                <div className="order-items-preview">
                  {(order.OrderItems || []).slice(0, 3).map((item) => (
                    <span key={item.id}>{item.Product?.name || 'Product'} <small>× {item.quantity}</small></span>
                  ))}
                  {(order.OrderItems || []).length > 3 && <span>+{order.OrderItems.length - 3} more</span>}
                </div>
                {order.deliveryAddress?.city && <span className="order-delivery-preview">Deliver to {order.deliveryAddress.city}, {order.deliveryAddress.country}</span>}
                <div className="order-card-total"><span>Payment: <strong>{order.paymentMethod === 'mock' ? 'Mock payment' : order.paymentMethod}</strong> · {order.paymentStatus}</span><strong>{formatCurrency(order.totalAmount)}</strong></div>
                <Link className="button button-outline button-small" to={`/order-confirmation/${order.id}`}>View details</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Orders;
