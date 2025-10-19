import { Link, useLocation } from "react-router-dom";
import { TrendingUp, Building2, BarChart3, GitCompare, Layers } from "lucide-react";

const Navbar = () => {
  const location = useLocation();

  const links = [
    { path: "/", label: "Home", icon: TrendingUp },
    { path: "/companies", label: "Companies", icon: Building2 },
    { path: "/compare", label: "Compare", icon: GitCompare },
    { path: "/sectors", label: "Sectors", icon: Layers },
  ];

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2" data-testid="navbar-logo">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-blue-600 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">StockSense</h1>
              <p className="text-xs text-gray-400">Indian Market Analyzer</p>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  data-testid={`nav-link-${link.label.toLowerCase()}`}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white"
                      : "text-gray-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-2">
            <div className="hidden sm:block text-right">
              <p className="text-xs text-gray-400">Market Status</p>
              <p className="text-sm font-semibold text-green-500">Open</p>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <div className="md:hidden pb-4 flex space-x-2 overflow-x-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                data-testid={`mobile-nav-link-${link.label.toLowerCase()}`}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-teal-500 to-blue-600 text-white"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;