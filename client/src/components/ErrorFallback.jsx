// src/components/ErrorFallback.jsx
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Home, ArrowLeft, Heart } from 'lucide-react';

const ErrorFallback = ({ 
  error = "Page Not Found", 
  message = "The page you're looking for doesn't exist or has been moved. Let's get you back to a safe space.",
  showHome = true,
  showBack = true 
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-purple-100 shadow-lg max-w-md mx-4">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{error}</h1>
        <p className="text-gray-600 mb-8 leading-relaxed">{message}</p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {showHome && (
            <Button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          )}
          {showBack && (
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="border-purple-200 hover:border-purple-300"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorFallback;