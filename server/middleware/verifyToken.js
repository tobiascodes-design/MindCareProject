const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/dotenv.config'); // UPDATED: Using config

const auth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'] || req.headers['Authorization'];
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                message: 'No token, authorization denied',
                success: false
            });
        }

        const token = authHeader.substring(7);
        
        // Verify token once (you were verifying twice)
        const decoded = jwt.verify(token, JWT_SECRET); // UPDATED: Using config

        // Find user and exclude password
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            return res.status(401).json({ 
                message: 'User not found, authorization denied',
                success: false
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        
        // More specific error messages
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                message: 'Invalid token',
                success: false
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                message: 'Token expired',
                success: false
            });
        }
        
        return res.status(401).json({ 
            message: 'Unauthorized',
            success: false
        });
    }
};

module.exports = auth;