import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../redux/authSlice.js';

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, loading, error } = useSelector((state) => state.auth);
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [formError, setFormError] = useState('');

  if (token) {
    return <Navigate to="/products" replace />;
  }

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (values.password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (values.password !== values.confirmPassword) {
      setFormError('Your passwords do not match.');
      return;
    }
    try {
      await dispatch(registerUser({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })).unwrap();
      navigate('/products', { replace: true });
    } catch (registerError) {
      setFormError(registerError);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-decoration auth-decoration-warm"><span>♡</span><p>Find the things<br />that feel like you.</p></div>
      <div className="auth-card">
        <span className="eyebrow">A good place to start</span>
        <h1>Create your account</h1>
        <p className="auth-intro">Join ShopEase and make your next find a little easier.</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>Your name
            <input autoComplete="name" name="name" value={values.name} onChange={handleChange} required maxLength={100} />
          </label>
          <label>Email address
            <input autoComplete="email" name="email" type="email" value={values.email} onChange={handleChange} required />
          </label>
          <label>Password
            <input autoComplete="new-password" name="password" type="password" value={values.password} onChange={handleChange} required minLength={6} />
          </label>
          <label>Confirm password
            <input autoComplete="new-password" name="confirmPassword" type="password" value={values.confirmPassword} onChange={handleChange} required />
          </label>
          {(formError || error) && <p className="form-message error-message" role="alert">{formError || error}</p>}
          <button className="button button-primary button-full" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
          <p className="form-note">Your account is created as a customer. Admin access is managed securely by the store.</p>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
      </div>
    </section>
  );
}

export default Register;
