import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import Loading from './Loading';

function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useUser();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="page-container">
        <div className="error-box">
          You do not have permission to access this page.
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
