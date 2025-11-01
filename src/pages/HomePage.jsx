import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat, ShoppingBag, Clock, Star } from "lucide-react";

const HomePage = ({ user, onLogout }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="glass fixed top-0 w-full z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <ChefHat className="w-8 h-8 text-blue-500" />
              <span className="text-2xl font-bold gradient-text">EatSmart</span>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <Button data-testid="menu-nav-btn" variant="ghost" onClick={() => navigate("/menu")}>Menu</Button>
                  <Button data-testid="orders-nav-btn" variant="ghost" onClick={() => navigate("/orders")}>My Orders</Button>
                  {user.role === "admin" && (
                    <Button data-testid="admin-nav-btn" variant="ghost" onClick={() => navigate("/admin")}>Admin</Button>
                  )}
                  {user.role === "staff" && (
                    <Button data-testid="staff-nav-btn" variant="ghost" onClick={() => navigate("/staff")}>Staff Panel</Button>
                  )}
                  <Button data-testid="logout-btn" variant="outline" onClick={onLogout}>Logout</Button>
                </>
              ) : (
                <>
                  <Button data-testid="login-nav-btn" variant="ghost" onClick={() => navigate("/login")}>Login</Button>
                  <Button data-testid="register-nav-btn" onClick={() => navigate("/register")}>Sign Up</Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-6 animate-fade-in">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900">
              Order Smart. <span className="gradient-text">Eat Smart.</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto">
              Experience hassle-free canteen ordering with real-time updates, digital payments, and personalized recommendations.
            </p>
            <div className="flex justify-center gap-4 pt-6">
              <Button data-testid="browse-menu-btn" size="lg" className="btn-hover" onClick={() => navigate("/menu")}>
                <ShoppingBag className="w-5 h-5 mr-2" />
                Browse Menu
              </Button>
              {!user && (
                <Button data-testid="get-started-btn" size="lg" variant="outline" className="btn-hover" onClick={() => navigate("/register")}>
                  Get Started
                </Button>
              )}
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="glass p-8 rounded-2xl card-hover animate-slide-in" style={{animationDelay: '0.1s'}}>
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-time Tracking</h3>
              <p className="text-gray-600">Track your order status from preparation to pickup with live updates.</p>
            </div>
            
            <div className="glass p-8 rounded-2xl card-hover animate-slide-in" style={{animationDelay: '0.2s'}}>
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Easy Ordering</h3>
              <p className="text-gray-600">Browse menu, add to cart, and place orders in seconds.</p>
            </div>
            
            <div className="glass p-8 rounded-2xl card-hover animate-slide-in" style={{animationDelay: '0.3s'}}>
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Star className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Rate & Review</h3>
              <p className="text-gray-600">Share your experience and help others discover great food.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 px-4 bg-gradient-to-r from-blue-50 to-blue-100">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold text-gray-900">Ready to get started?</h2>
          <p className="text-lg text-gray-600">Join hundreds of students already enjoying smart canteen ordering.</p>
          <Button data-testid="start-ordering-btn" size="lg" className="btn-hover" onClick={() => navigate(user ? "/menu" : "/register")}>
            Start Ordering Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
