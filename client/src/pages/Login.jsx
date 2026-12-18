import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../redux/authSlice.js';

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, loading, error } = useSelector((state) => state.auth);
  const [values, setValues] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');

  if (token) {
    return <Navigate to={location.state?.from?.pathname || '/products'} replace />;
  }

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    try {
      const session = await dispatch(loginUser(values)).unwrap();
      const destination = location.state?.from?.pathname;
      navigate(destination || (session.user.role === 'admin' ? '/dashboard' : '/products'), { replace: true });
    } catch (loginError) {
      setFormError(loginError);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-decoration"><span>✦</span><p>Make everyday<br />a little easier.</p></div>
      <div className="auth-card">
        <span className="eyebrow">Welcome back</span>
        <h1>Log in to ShopEase</h1>
        <p className="auth-intro">Sign in to pick up where you left off.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>Email address
            <input autoComplete="email" name="email" type="email" value={values.email} onChange={handleChange} required />
          </label>
          <label>Password
            <input autoComplete="current-password" name="password" type="password" value={values.password} onChange={handleChange} required />
          </label>
          {(formError || error) && <p className="form-message error-message" role="alert">{formError || error}</p>}
          <button className="button button-primary button-full" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Log in'}
          </button>
        </form>
        <p className="auth-switch">New to ShopEase? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  );
}

export default Login;
