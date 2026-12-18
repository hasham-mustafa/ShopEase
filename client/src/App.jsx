import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import Home from './pages/Home.jsx';
import { fetchCart } from './redux/cartSlice.js';
import { fetchCurrentUser } from './redux/authSlice.js';
import './App.css';

const About = lazy(() => import('./pages/About.jsx'));
const Products = lazy(() => import('./pages/Products.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation.jsx'));

function App() {
  const dispatch = useDispatch();
  const { token, user, checkingSession } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && checkingSession) {
      dispatch(fetchCurrentUser(token));
    }
  }, [dispatch, token, checkingSession]);

  useEffect(() => {
    if (token && user && !checkingSession) {
      dispatch(fetchCart());
    }
  }, [dispatch, token, user, checkingSession]);

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Suspense fallback={<div className="page container"><p className="notice">Loading page…</p></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/products" element={<Products />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/dashboard"
              element={<AdminRoute><Dashboard /></AdminRoute>}
            />
            <Route
              path="/cart"
              element={<PrivateRoute><Cart /></PrivateRoute>}
            />
            <Route
              path="/orders"
              element={<PrivateRoute><Orders /></PrivateRoute>}
            />
            <Route
              path="/order-confirmation/:id"
              element={<PrivateRoute><OrderConfirmation /></PrivateRoute>}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
