import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../services/api.js';
import { formatCurrency } from '../services/format.js';

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  stock: '0',
  imageUrl: '',
  categoryId: '',
};

const requestDashboardData = async () => {
  const [productResponse, categoryResponse, adminResponse] = await Promise.all([
    api.get('/products', { params: { page: 1, limit: 100, sortBy: 'createdAt', order: 'DESC' } }),
    api.get('/categories'),
    api.get('/auth/admins'),
  ]);
  return {
    products: productResponse.data.products || [],
    categories: categoryResponse.data.categories || [],
    admins: adminResponse.data.admins || [],
  };
};

function Dashboard() {
  const currentUser = useSelector((state) => state.auth.user);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [adminForm, setAdminForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [deletingAdminId, setDeletingAdminId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await requestDashboardData();
      setProducts(data.products);
      setCategories(data.categories);
      setAdmins(data.admins);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    requestDashboardData()
      .then((data) => {
        if (active) {
          setProducts(data.products);
          setCategories(data.categories);
          setAdmins(data.admins);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || 'Could not load dashboard data');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const handleProductChange = (event) => {
    setProductForm({ ...productForm, [event.target.name]: event.target.value });
  };

  const resetProductForm = () => {
    setProductForm(emptyProduct);
    setEditingId(null);
  };

  const handleProductSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const body = {
      ...productForm,
      name: productForm.name.trim(),
      price: Number(productForm.price),
      stock: Number(productForm.stock),
      categoryId: Number(productForm.categoryId),
      imageUrl: productForm.imageUrl.trim() || null,
    };
    if (!body.name || !Number.isFinite(body.price) || body.price < 0 || !Number.isInteger(body.stock) || body.stock < 0 || !body.categoryId) {
      setError('Enter a product name, valid price, non-negative whole-number stock, and category.');
      return;
    }

    setSavingProduct(true);
    try {
      const response = editingId
        ? await api.put(`/products/${editingId}`, body)
        : await api.post('/products', body);
      setMessage(response.data.message || (editingId ? 'Product updated.' : 'Product created.'));
      resetProductForm();
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      stock: String(product.stock ?? 0),
      imageUrl: product.imageUrl || '',
      categoryId: String(product.categoryId || ''),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setError('');
    setMessage('');
    try {
      const { data } = await api.delete(`/products/${product.id}`);
      setMessage(data.message || 'Product deleted.');
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete product');
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSavingCategory(true);
    try {
      const body = {
        name: categoryName.trim(),
        description: categoryDescription.trim() || undefined,
      };
      const { data } = editingCategoryId
        ? await api.put(`/categories/${editingCategoryId}`, body)
        : await api.post('/categories', body);
      setCategories((current) => {
        const updated = editingCategoryId
          ? current.map((category) => category.id === data.category.id ? data.category : category)
          : [...current, data.category];
        return updated.sort((a, b) => a.name.localeCompare(b.name));
      });
      setCategoryName('');
      setCategoryDescription('');
      setEditingCategoryId(null);
      setMessage(data.message || (editingCategoryId ? 'Category updated.' : 'Category created.'));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create category');
    } finally {
      setSavingCategory(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setError('');
    setMessage('');
    try {
      const { data } = await api.delete(`/categories/${category.id}`);
      setCategories((current) => current.filter((entry) => entry.id !== category.id));
      setMessage(data.message || 'Category deleted.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete category');
    }
  };

  const editCategory = (category) => {
    setEditingCategoryId(category.id);
    setCategoryName(category.name);
    setCategoryDescription(category.description || '');
  };

  const cancelCategoryEdit = () => {
    setEditingCategoryId(null);
    setCategoryName('');
    setCategoryDescription('');
  };

  const handleAdminFormChange = (event) => {
    setAdminForm({ ...adminForm, [event.target.name]: event.target.value });
  };

  const createAdminAccount = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (adminForm.password.length < 6) {
      setError('Admin password must be at least 6 characters.');
      return;
    }
    if (adminForm.password !== adminForm.confirmPassword) {
      setError('Admin passwords do not match.');
      return;
    }

    setSavingAdmin(true);
    try {
      const { data } = await api.post('/auth/admins', {
        name: adminForm.name.trim(),
        email: adminForm.email.trim(),
        password: adminForm.password,
      });
      setMessage(`${data.user.name} (${data.user.email}) can now sign in as an admin.`);
      setAdmins((current) => [...current, data.user].sort((a, b) => a.name.localeCompare(b.name)));
      setAdminForm({ name: '', email: '', password: '', confirmPassword: '' });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create admin account');
    } finally {
      setSavingAdmin(false);
    }
  };

  const deleteAdmin = async (admin) => {
    if (!window.confirm(`Delete admin account for ${admin.name} (${admin.email})?`)) return;
    setError('');
    setMessage('');
    setDeletingAdminId(admin.id);
    try {
      const { data } = await api.delete(`/auth/admins/${admin.id}`);
      setAdmins((current) => current.filter((entry) => entry.id !== admin.id));
      setMessage(data.message || 'Admin account deleted.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not delete admin account');
    } finally {
      setDeletingAdminId(null);
    }
  };

  const refreshDashboard = () => {
    setError('');
    setLoading(true);
    loadDashboard();
  };

  return (
    <section className="page container section">
      <div className="page-heading admin-heading">
        <div><span className="eyebrow">Store management</span><h1>Admin dashboard</h1><p>Manage your products and the categories that organize them.</p></div>
        <button className="button button-outline" type="button" onClick={refreshDashboard} disabled={loading}>↻ Refresh data</button>
      </div>

      <div className="admin-stats">
        <article className="stat-card"><span>Products</span><strong>{products.length}</strong><small>In the catalogue</small></article>
        <article className="stat-card"><span>Categories</span><strong>{categories.length}</strong><small>Available to browse</small></article>
        <article className="stat-card stat-card-accent"><span>Access</span><strong>Admin</strong><small>Management tools enabled</small></article>
      </div>

      {(error || message) && <p className={`form-message ${error ? 'error-message' : 'success-message'}`} role={error ? 'alert' : 'status'}>{error || message}</p>}

      <div className="admin-grid">
        <section className="admin-panel">
          <div className="panel-heading"><div><span className="eyebrow">{editingId ? 'Update listing' : 'Catalogue'}</span><h2>{editingId ? 'Edit product' : 'Add a product'}</h2></div></div>
          <form className="form-stack admin-form" onSubmit={handleProductSubmit}>
            <label>Product name<input name="name" value={productForm.name} onChange={handleProductChange} required maxLength={150} /></label>
            <label>Description<textarea name="description" rows="3" value={productForm.description} onChange={handleProductChange} /></label>
            <div className="form-row">
              <label>Price<input name="price" type="number" min="0" step="0.01" value={productForm.price} onChange={handleProductChange} required /></label>
              <label>Stock<input name="stock" type="number" min="0" step="1" value={productForm.stock} onChange={handleProductChange} required /></label>
            </div>
            <label>Category
              <select name="categoryId" value={productForm.categoryId} onChange={handleProductChange} required>
                <option value="">Choose a category</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label>Image URL <span className="optional-label">optional</span><input name="imageUrl" type="url" value={productForm.imageUrl} onChange={handleProductChange} placeholder="https://…" /></label>
            <div className="form-actions">
              <button className="button button-primary" type="submit" disabled={savingProduct || categories.length === 0}>{savingProduct ? 'Saving…' : editingId ? 'Save changes' : 'Add product'}</button>
              {editingId && <button className="button button-outline" type="button" onClick={resetProductForm}>Cancel</button>}
            </div>
            {categories.length === 0 && <p className="form-note">Create a category before adding products.</p>}
          </form>
        </section>

        <section className="admin-panel">
          <div className="panel-heading"><div><span className="eyebrow">Organize the shop</span><h2>Categories</h2></div></div>
          <form className="form-stack category-form" onSubmit={addCategory}>
            <label>Category name<input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} required maxLength={120} /></label>
            <label>Description <span className="optional-label">optional</span><input value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} /></label>
            <div className="form-actions">
              <button className="button button-primary" type="submit" disabled={savingCategory}>{savingCategory ? 'Saving…' : editingCategoryId ? 'Save category' : 'Add category'}</button>
              {editingCategoryId && <button className="button button-outline" type="button" onClick={cancelCategoryEdit}>Cancel</button>}
            </div>
          </form>
          <div className="category-list">
            {categories.map((category) => (
              <div className="category-row" key={category.id}>
                <div><strong>{category.name}</strong><small>{category.description || 'No description'}</small></div>
                <div className="table-actions">
                  <button className="remove-link" type="button" onClick={() => editCategory(category)} aria-label={`Edit ${category.name}`}>Edit</button>
                  <button className="remove-link" type="button" onClick={() => deleteCategory(category)} aria-label={`Delete ${category.name}`}>Delete</button>
                </div>
              </div>
            ))}
            {categories.length === 0 && <p className="muted-copy">No categories created yet.</p>}
          </div>
        </section>
      </div>

      <section className="admin-panel admin-accounts">
        <div className="panel-heading">
          <div><span className="eyebrow">Admin-only account management</span><h2>Add another administrator</h2></div>
        </div>
        <p className="admin-account-note">New accounts are created with the admin role by this protected endpoint. Public registration still creates customers only.</p>
        <form className="admin-account-form" onSubmit={createAdminAccount}>
          <label>Full name<input name="name" value={adminForm.name} onChange={handleAdminFormChange} required maxLength={120} /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" value={adminForm.email} onChange={handleAdminFormChange} required /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" value={adminForm.password} onChange={handleAdminFormChange} required minLength={6} /></label>
          <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" value={adminForm.confirmPassword} onChange={handleAdminFormChange} required minLength={6} /></label>
          <button className="button button-primary" type="submit" disabled={savingAdmin}>{savingAdmin ? 'Creating admin…' : 'Create admin account'}</button>
        </form>
        <div className="category-list" aria-label="Admin accounts">
          {loading ? <p className="notice">Loading admin accounts…</p> : admins.map((admin) => {
            const isCurrentAdmin = String(admin.id) === String(currentUser?.id);
            return (
              <div className="category-row" key={admin.id}>
                <div>
                  <strong>{admin.name}{isCurrentAdmin ? ' (you)' : ''}</strong>
                  <small>{admin.email}</small>
                </div>
                {!isCurrentAdmin && (
                  <button
                    className="button button-danger button-small"
                    type="button"
                    disabled={deletingAdminId !== null}
                    onClick={() => deleteAdmin(admin)}
                  >
                    {deletingAdminId === admin.id ? 'Deleting…' : 'Delete'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="admin-panel product-management">
        <div className="panel-heading"><div><span className="eyebrow">All inventory</span><h2>Manage products</h2></div><span className="catalog-count">{products.length} items</span></div>
        {loading ? <p className="notice">Loading catalogue…</p> : products.length === 0 ? <p className="notice">No products in the catalogue yet.</p> : (
          <div className="data-table-wrap">
            <table className="data-table admin-table">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td><div className="table-product"><div className="table-product-thumb">{product.imageUrl ? <img src={product.imageUrl} alt="" /> : <span>✦</span>}</div><strong>{product.name}</strong></div></td>
                    <td>{categories.find((category) => String(category.id) === String(product.categoryId))?.name || product.Category?.name || '—'}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>{product.stock}</td>
                    <td><div className="table-actions"><button className="button button-outline button-small" type="button" onClick={() => editProduct(product)}>Edit</button><button className="button button-danger button-small" type="button" onClick={() => deleteProduct(product)}>Delete</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default Dashboard;
