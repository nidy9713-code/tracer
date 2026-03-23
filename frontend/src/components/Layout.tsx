import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Utensils, Dumbbell, TrendingUp, LogOut } from 'lucide-react';

const Layout: React.FC = () => {
  const { signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Профиль', path: '/profile', icon: User },
    { name: 'Питание', path: '/nutrition', icon: Utensils },
    { name: 'Тренировки', path: '/workouts', icon: Dumbbell },
    { name: 'Прогресс', path: '/progress', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sidebar / Top Nav for Mobile */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-blue-600">Habit Tracker</h1>
          <button 
            onClick={handleSignOut}
            className="p-2 text-gray-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl mx-auto w-full">
        <aside className="w-full md:w-64 bg-white border-r md:min-h-screen p-4">
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    isActive 
                    ? 'bg-blue-50 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-4 md:p-8">
          <div className="bg-white rounded-2xl shadow-sm border p-6 min-h-[calc(100vh-10rem)]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
