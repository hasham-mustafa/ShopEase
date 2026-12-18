import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  checkoutCart,
  clearCartError,
  fetchCart,
  removeCartItem,
  updateCartQuantity,
} from '../redux/cartSlice.js';
import { formatCurrency } from '../services/format.js';

function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, status, mutationStatus, checkoutStatus, error } = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);
  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  });

  const totalQuantity = items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const totalBill = items.reduce((sum, item) => sum + Number(item.Product?.price || 0) * Number(item.quantity), 0);
  const busy = mutationStatus === 'loading';

  const handleAddressChange = (event) => {
    setDeliveryAddress({ ...deliveryAddress, [event.target.name]: event.target.value });
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    dispatch(clearCartError());
    try {
      const order = await dispatch(checkoutCart({
        deliveryAddress,
        paymentMethod: 'mock',
      })).unwrap();
      navigate(`/order-confirmation/${order.id}`, { replace: true });
    } catch {
      // The error is exposed from the cart slice below.
    }
  };

  return (
    <section className="page container section">
      <div className="page-heading">
        <div><span className="eyebrow">Your thoughtful finds</span><h1>Your cart</h1><p>Review your items before checking out.</p></div>
        <Link className="text-link" to="/products">← Keep browsing</Link>
      </div>
      {error && <p className="form-message error-message" role="alert">{error}</p>}
      {status === 'loading' ? (
        <p className="notice">Loading your cart…</p>
      ) : status === 'failed' && items.length === 0 ? (
        <div className="empty-state"><h2>We couldn’t load your cart</h2><button className="button button-outline" onClick={() => dispatch(fetchCart())}>Try again</button></div>
      ) : items.length === 0 ? (
        <div className="empty-state cart-empty">
          <div className="empty-icon" aria-hidden="true">♡</div>
          <h2>Your cart is waiting for something lovely</h2>
          <p>Browse the collection and add a few good finds.</p>
          <Link className="button button-primary" to="/products">Explore products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const product = item.Product;
              if (!product) return null;
              const stock = Number(product.stock);
              return (
                <article className="cart-item" key={item.id}>
                  <div className="cart-item-image">
                    {product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <span aria-hidden="true">✦</span>}
                  </div>
                  <div className="cart-item-main">
                    <span className="eyebrow">{product.Category?.name || 'ShopEase find'}</span>
                    <h2>{product.name}</h2>
                    <p className="cart-unit-price">{formatCurrency(product.price)} each</p>
                    <div className="cart-item-controls">
                      <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                        <button type="button" aria-label="Decrease quantity" disabled={busy || item.quantity <= 1} onClick={() => dispatch(updateCartQuantity({ id: item.id, quantity: Number(item.quantity) - 1 }))}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={busy || Number(item.quantity) >= stock} onClick={() => dispatch(updateCartQuantity({ id: item.id, quantity: Number(item.quantity) + 1 }))}>+</button>
                      </div>
                      <button className="remove-link" type="button" disabled={busy} onClick={() => dispatch(removeCartItem(item.id))}>Remove</button>
                      {stock < Number(item.quantity) && <span className="stock-warning">Only {stock} available</span>}
                    </div>
                  </div>
                  <strong className="cart-line-total">{formatCurrency(Number(product.price) * Number(item.quantity))}</strong>
                </article>
              );
            })}
          </div>
          <aside className="order-summary">
            <form className="form-stack checkout-form" onSubmit={handleCheckout}>
              <span className="eyebrow">Delivery and payment</span>
              <h2>Where should we send it?</h2>
              <label>Full name
                <input autoComplete="name" name="fullName" value={deliveryAddress.fullName} onChange={handleAddressChange} required maxLength={120} />
              </label>
              <label>Phone number
                <input autoComplete="tel" name="phone" type="tel" value={deliveryAddress.phone} onChange={handleAddressChange} required maxLength={30} />
              </label>
              <label>Address line 1
                <input autoComplete="address-line1" name="addressLine1" value={deliveryAddress.addressLine1} onChange={handleAddressChange} required maxLength={180} />
              </label>
              <label>Address line 2 <span className="optional-label">optional</span>
                <input autoComplete="address-line2" name="addressLine2" value={deliveryAddress.addressLine2} onChange={handleAddressChange} maxLength={180} />
              </label>
              <div className="checkout-fields-row">
                <label>City
                  <input autoComplete="address-level2" name="city" value={deliveryAddress.city} onChange={handleAddressChange} required maxLength={100} />
                </label>
                <label>State / region <span className="optional-label">optional</span>
                  <input autoComplete="address-level1" name="state" value={deliveryAddress.state} onChange={handleAddressChange} maxLength={100} />
                </label>
              </div>
              <div className="checkout-fields-row">
                <label>Postal code
                  <input autoComplete="postal-code" name="postalCode" value={deliveryAddress.postalCode} onChange={handleAddressChange} required maxLength={30} />
                </label>
                <label>Country
                  <input autoComplete="country-name" name="country" value={deliveryAddress.country} onChange={handleAddressChange} required maxLength={100} />
                </label>
              </div>
              <div className="payment-method">
                <strong>Payment method</strong>
                <span>Mock payment (test only)</span>
                <small>No real payment is processed. Do not enter card details.</small>
              </div>
              <div className="summary-row"><span>Items ({totalQuantity})</span><strong>{formatCurrency(totalBill)}</strong></div>
              <div className="summary-row"><span>Delivery</span><strong>Provided below</strong></div>
              <div className="summary-total"><span>Total</span><strong>{formatCurrency(totalBill)}</strong></div>
              <p className="summary-note">Your total is calculated by the server from current product prices.</p>
              <button className="button button-primary button-full" type="submit" disabled={checkoutStatus === 'loading' || busy}>
                {checkoutStatus === 'loading' ? 'Placing your order…' : 'Place order'}
              </button>
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}

export default Cart;
