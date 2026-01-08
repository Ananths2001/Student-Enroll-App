import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { logout } = useContext(AuthContext); 
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-blue-600 p-4 text-white flex justify-between items-center shadow-md">
            <div className="flex items-center space-x-6">
                <h1 className="text-xl font-bold cursor-pointer" onClick={() => navigate('/')}>Student System</h1>
                <div className="hidden md:flex space-x-4">
                    <button onClick={() => navigate('/')} className="hover:text-blue-200">Dashboard</button>
                    <button onClick={() => navigate('/attendance')} className="hover:text-blue-200">Attendance</button>
                    <button onClick={() => navigate('/fees')} className="hover:text-blue-200">Fees</button>
                    <button onClick={() => navigate('/exams')} className="hover:text-blue-200">Exams</button>
                </div>
            </div>
            <button 
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm font-semibold transition"
            >
                Logout
            </button>
        </nav>
    );
};

export default Navbar;
