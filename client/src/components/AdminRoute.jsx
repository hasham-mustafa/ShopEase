import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

function AdminRoute({ children }) {
  const { token, user, checkingSession } = useSelector((state) => state.auth);
  const location = useLocation();

  if (checkingSession) {
    return <div className="page container"><p className="notice">Verifying your session…</p></div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default AdminRoute;
