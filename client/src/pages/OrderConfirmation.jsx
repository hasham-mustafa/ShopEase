import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api.js';
import { formatCurrency, formatDate } from '../services/format.js';

function OrderConfirmation() {
  const { id } = useParams();
  const [result, setResult] = useState({ id: null, order: null, status: 'loading', error: '' });

  useEffect(() => {
    let active = true;
    api.get(`/orders/${encodeURIComponent(id)}/confirmation`)
      .then(({ data }) => {
        if (active) {
          setResult({ id, order: data.confirmation, status: 'succeeded', error: '' });
        }
      })
      .catch((requestError) => {
        if (active) {
          setResult({
            id,
            order: null,
            status: 'failed',
            error: requestError.response?.data?.message || 'Could not load order details',
          });
        }
      });
    return () => { active = false; };
  }, [id]);

  const status = result.id === id ? result.status : 'loading';
  const order = result.id === id ? result.order : null;
  const address = order?.deliveryAddress;

  if (status === 'loading') {
    return <section className="page container section"><p className="notice">Loading order details…</p></section>;
  }

  if (status === 'failed' || !order) {
    return (
      <section className="page container section">
        <div className="empty-state"><h1>Order not available</h1><p className="error-message">{result.error || 'We could not find this order.'}</p><Link className="button button-primary" to="/orders">Back to orders</Link></div>
      </section>
    );
  }

  return (
    <section className="page container section">
      <div className="confirmation-card">
        <div className="confirmation-check" aria-hidden="true">✓</div>
        <span className="eyebrow">All set</span>
        <h1>Thank you for your order!</h1>
        <p>Your ShopEase order is confirmed. This checkout uses mock payment only.</p>
        <div className="confirmation-meta">
          <div><span>Order number</span><strong>#{order.id}</strong></div>
          <div><span>Placed</span><strong>{formatDate(order.createdAt)}</strong></div>
          <div><span>Order status</span><strong className={`status-pill status-${order.status}`}>{order.status}</strong></div>
          <div><span>Payment status</span><strong>{order.paymentStatus}</strong></div>
        </div>
        {address?.fullName && (
          <div className="confirmation-delivery">
            <div>
              <span className="eyebrow">Delivery address</span>
              <strong>{address.fullName}</strong>
              <span>{address.phone}</span>
              <address>
                {address.addressLine1}{address.addressLine2 && `, ${address.addressLine2}`}<br />
                {address.city}{address.state && `, ${address.state}`} {address.postalCode}<br />
                {address.country}
              </address>
            </div>
            <div><span className="eyebrow">Payment method</span><strong>Mock payment (test only)</strong><small>No real payment was processed.</small></div>
          </div>
        )}
        <div className="confirmation-lines">
          {(order.OrderItems || []).map((item) => (
            <div className="confirmation-line" key={item.id}>
              <span>{item.Product?.name || 'Product'} <small>× {item.quantity}</small></span>
              <strong>{formatCurrency(Number(item.price) * Number(item.quantity))}</strong>
            </div>
          ))}
          <div className="confirmation-line confirmation-total"><span>Total paid</span><strong>{formatCurrency(order.totalAmount)}</strong></div>
        </div>
        <div className="confirmation-actions"><Link className="button button-primary" to="/products">Continue shopping</Link><Link className="button button-outline" to="/orders">View all orders</Link></div>
      </div>
    </section>
  );
}

export default OrderConfirmation;
