import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiFolder, FiUser } from 'react-icons/fi';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-14">
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <FiFolder className="text-white text-sm" />
                        </div>
                        <span className="text-gray-900 font-semibold text-lg tracking-tight">Project ToDo</span>
                    </Link>

                    {user && (
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-sm">
                                <FiUser className="text-gray-400" />
                                <span className="text-gray-700 font-medium">{user.name}</span>
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded-full uppercase font-medium border border-blue-100">
                                    {user.role}
                                </span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-1.5 text-gray-400 hover:text-red-500 transition-colors text-sm cursor-pointer"
                            >
                                <FiLogOut />
                                <span>Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
