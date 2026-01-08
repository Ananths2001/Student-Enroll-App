import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import Fees from './pages/Fees';
import Exams from './pages/Exams';
import { AuthProvider } from './context/AuthContext';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    
    if (loading) return <div>Loading...</div>;
    
    return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
        <AuthProvider>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route 
                    path="/" 
                    element={
                        <PrivateRoute>
                            <Dashboard />
                        </PrivateRoute>
                    } 
                />
                <Route 
                    path="/attendance" 
                    element={
                        <PrivateRoute>
                            <Attendance />
                        </PrivateRoute>
                    } 
                />
                <Route 
                    path="/fees" 
                    element={
                        <PrivateRoute>
                            <Fees />
                        </PrivateRoute>
                    } 
                />
                <Route 
                    path="/exams" 
                    element={
                        <PrivateRoute>
                            <Exams />
                        </PrivateRoute>
                    } 
                />
            </Routes>
        </AuthProvider>
    </Router>
  );
}

export default App;
