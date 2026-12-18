import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api.js';
import { addToCart, clearCartError } from '../redux/cartSlice.js';
import { decrement, increment } from '../redux/counterSlice.js';
import { fetchProducts } from '../redux/productSlice.js';
import { formatCurrency } from '../services/format.js';

function Products() {
  const dispatch = useDispatch();
  const { items, status, error, currentPage, totalPages, totalProducts } = useSelector((state) => state.products);
  const selectedQuantity = useSelector((state) => state.counter.quantity);
  const { token } = useSelector((state) => state.auth);
  const { mutationStatus, error: cartError } = useSelector((state) => state.cart);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('DESC');
  const [notice, setNotice] = useState('');
  const [expandedDescriptions, setExpandedDescriptions] = useState(() => new Set());

  useEffect(() => {
    let active = true;
    api.get('/categories')
      .then(({ data }) => {
        if (active) setCategories(data.categories || []);
      })
      .catch((requestError) => {
        if (active) setCategoryError(requestError.response?.data?.message || 'Could not load categories');
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dispatch(fetchProducts({ search, categoryId, page, limit: pageSize, sortBy, order }));
    }, search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [dispatch, search, categoryId, page, pageSize, sortBy, order]);

  const changeFilter = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  const toggleDescription = (productId) => {
    setExpandedDescriptions((expanded) => {
      const next = new Set(expanded);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const handleAddToCart = async (product) => {
    setNotice('');
    dispatch(clearCartError());
    try {
      await dispatch(addToCart({ productId: product.id, quantity: selectedQuantity })).unwrap();
      setNotice(`${product.name} added to your cart.`);
    } catch {
      setNotice('');
    }
  };

  return (
    <section className="page container section">
      <div className="page-heading">
        <div><span className="eyebrow">The ShopEase collection</span><h1>Find something lovely</h1><p>Useful, considered finds for everyday life.</p></div>
        <div className="catalog-count">{totalProducts} {totalProducts === 1 ? 'find' : 'finds'}</div>
      </div>

      <div className="catalog-toolbar">
        <label className="search-field">
          <span className="sr-only">Search products</span>
          <span aria-hidden="true">⌕</span>
          <input type="search" value={search} onChange={changeFilter(setSearch)} placeholder="Search products…" />
        </label>
        <label className="filter-field">
          <span className="sr-only">Filter by category</span>
          <select value={categoryId} onChange={changeFilter(setCategoryId)}>
            <option value="">All categories</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="filter-field">
          <span className="sr-only">Sort products by</span>
          <select value={sortBy} onChange={changeFilter(setSortBy)}>
            <option value="createdAt">Newest</option>
            <option value="name">Name</option>
            <option value="price">Price</option>
            <option value="stock">Availability</option>
          </select>
        </label>
        <label className="filter-field">
          <span className="sr-only">Sort direction</span>
          <select value={order} onChange={changeFilter(setOrder)}>
            <option value="DESC">Descending</option>
            <option value="ASC">Ascending</option>
          </select>
        </label>
        <label className="filter-field">
          <span className="sr-only">Products per page</span>
          <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
            {[8, 12, 24].map((size) => <option key={size} value={size}>{size} per page</option>)}
          </select>
        </label>
      </div>
      {categoryError && <p className="form-message error-message" role="alert">{categoryError}</p>}
      {notice && <p className="form-message success-message" role="status">{notice}</p>}
      {cartError && <p className="form-message error-message" role="alert">{cartError}</p>}
      {!token && <p className="form-message info-message">Please <Link to="/login">log in</Link> to add products to your cart.</p>}

      {status === 'loading' ? (
        <div className="card-state"><span className="loading-dot" />Loading products…</div>
      ) : status === 'failed' ? (
        <p className="form-message error-message" role="alert">{error}</p>
      ) : items.length === 0 ? (
        <div className="empty-state"><div className="empty-icon" aria-hidden="true">⌕</div><h2>No products found</h2><p>Try a different search or category.</p></div>
      ) : (
        <div className="catalog-card-grid">
          {items.map((product) => {
            const stock = Number(product.stock);
            const descriptionId = `product-description-${product.id}`;
            const isDescriptionExpanded = expandedDescriptions.has(product.id);
            return (
              <article className="catalog-card" key={product.id}>
                <div className="catalog-card-image">
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} />
                    : <div className="product-placeholder" aria-hidden="true">✦</div>}
                  <span className="product-category">{product.Category?.name || 'ShopEase find'}</span>
                  <span className={`stock-badge${stock < 1 ? ' stock-out' : stock < 5 ? ' stock-low' : ''}`}>
                    {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <div className="catalog-card-content">
                  <h2>{product.name}</h2>
                  <p id={descriptionId} className={`catalog-card-description${isDescriptionExpanded ? ' is-expanded' : ''}`}>
                    {product.description || 'A thoughtful everyday pick.'}
                  </p>
                  <button
                    className="catalog-card-description-toggle"
                    type="button"
                    aria-expanded={isDescriptionExpanded}
                    aria-controls={descriptionId}
                    onClick={() => toggleDescription(product.id)}
                  >
                    {isDescriptionExpanded ? 'Show less' : 'Read full description'}
                  </button>
                  <div className="catalog-card-bottom">
                    <strong className="catalog-card-price">{formatCurrency(product.price)}</strong>
                    <div className="catalog-card-purchase">
                      <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                        <button type="button" aria-label={`Decrease ${product.name} quantity`} disabled={selectedQuantity <= 1} onClick={() => dispatch(decrement())}>−</button>
                        <span>{selectedQuantity}</span>
                        <button type="button" aria-label={`Increase ${product.name} quantity`} disabled={selectedQuantity >= stock} onClick={() => dispatch(increment())}>+</button>
                      </div>
                      <button
                        className="button button-primary button-small"
                        type="button"
                        disabled={!token || stock < 1 || selectedQuantity > stock || mutationStatus === 'loading'}
                        title={!token ? 'Log in to add products to your cart' : undefined}
                        onClick={() => handleAddToCart(product)}
                      >
                        {!token ? 'Log in to shop' : stock < 1 ? 'Unavailable' : 'Add to cart'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="table-pagination">
        <span>Page {totalPages ? currentPage : 0} of {totalPages}</span>
        <div>
          <button className="button button-outline button-small" type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={currentPage <= 1 || status === 'loading'}>Previous</button>
          <button className="button button-outline button-small" type="button" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={currentPage >= totalPages || status === 'loading'}>Next</button>
        </div>
      </div>
    </section>
  );
}

export default Products;
