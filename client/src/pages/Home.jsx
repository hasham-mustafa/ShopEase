import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../redux/productSlice.js';
import { formatCurrency } from '../services/format.js';

function Home() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts({ page: 1, limit: 4, sortBy: 'createdAt', order: 'DESC' }));
  }, [dispatch]);

  return (
    <div className="page">
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="eyebrow">A little better, every day</span>
            <h1>Good finds.<br /><span>Good feeling.</span></h1>
            <p>Discover thoughtfully selected essentials for your home, work, and everyday adventures.</p>
            <div className="hero-actions">
              <Link className="button button-light" to="/products">Explore products <span aria-hidden="true">→</span></Link>
              <Link className="hero-text-link" to="/about">Our story</Link>
            </div>
            <div className="hero-proof">
              <span className="proof-star" aria-hidden="true">★★★★★</span>
              <span>Chosen with care, made for everyday</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-sun">✦</div>
            <div className="hero-product hero-product-main"><span>✿</span><small>little joys</small></div>
            <div className="hero-product hero-product-side"><span>◒</span></div>
            <div className="hero-sticker">find your<br />favourite</div>
          </div>
        </div>
      </section>

      <section className="benefit-strip">
        <div className="container benefit-grid">
          <div><span className="benefit-icon">✦</span><span><strong>Thoughtful picks</strong><small>Quality over clutter</small></span></div>
          <div><span className="benefit-icon">♡</span><span><strong>Easy shopping</strong><small>Simple from start to finish</small></span></div>
          <div><span className="benefit-icon">↗</span><span><strong>Everyday value</strong><small>Little things, well chosen</small></span></div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="eyebrow">Freshly picked</span><h2>Find your next favourite</h2></div>
          <Link className="text-link" to="/products">Shop all products <span aria-hidden="true">→</span></Link>
        </div>
        {status === 'loading' && items.length === 0 ? (
          <p className="notice">Finding the latest products…</p>
        ) : status === 'failed' ? (
          <p className="notice error-message">Products are unavailable right now. Please try the shop page again.</p>
        ) : items.length ? (
          <div className="product-card-grid">
            {items.map((product) => (
              <Link className="product-card" to="/products" key={product.id}>
                <div className="product-image-wrap">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} />
                  ) : (
                    <div className="product-placeholder" aria-hidden="true">✦</div>
                  )}
                  <span className="product-category">{product.Category?.name || 'ShopEase pick'}</span>
                </div>
                <div className="product-card-info">
                  <h3>{product.name}</h3>
                  <span className="product-price">{formatCurrency(product.price)}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty-state"><h3>Your next favourite is on its way</h3><p>There are no products to show just yet.</p></div>
        )}
      </section>

      <section className="closing-banner">
        <div className="container closing-banner-inner">
          <div><span className="eyebrow">Make space for good things</span><h2>Ready to find something lovely?</h2></div>
          <Link className="button button-light" to="/products">Browse the collection <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
