from functools import wraps
from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
import logging

logger = logging.getLogger(__name__)

def token_required(f):
    """Decorator to require valid JWT token"""
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        try:
            current_user = get_jwt_identity()
            if not current_user:
                return jsonify({'error': 'Invalid token'}), 401
            return f(current_user, *args, **kwargs)
        except Exception as e:
            logger.error(f"Token validation error: {str(e)}")
            return jsonify({'error': 'Token validation failed'}), 401
    return decorated_function

def admin_required(f):
    """Decorator to require admin role"""
    @wraps(f)
    @jwt_required()
    def decorated_function(*args, **kwargs):
        try:
            current_user = get_jwt_identity()
            claims = get_jwt()
            
            if not current_user:
                return jsonify({'error': 'Invalid token'}), 401
            
            user_role = claims.get('role', 'user')
            if user_role != 'admin':
                return jsonify({
                    'error': 'Admin access required',
                    'message': 'You do not have permission to access this resource'
                }), 403
            
            return f(current_user, *args, **kwargs)
        except Exception as e:
            logger.error(f"Admin validation error: {str(e)}")
            return jsonify({'error': 'Authorization failed'}), 401
    return decorated_function

def role_required(required_roles):
    """Decorator to require specific roles"""
    def decorator(f):
        @wraps(f)
        @jwt_required()
        def decorated_function(*args, **kwargs):
            try:
                current_user = get_jwt_identity()
                claims = get_jwt()
                
                if not current_user:
                    return jsonify({'error': 'Invalid token'}), 401
                
                user_role = claims.get('role', 'user')
                
                if isinstance(required_roles, str):
                    allowed_roles = [required_roles]
                else:
                    allowed_roles = required_roles
                
                if user_role not in allowed_roles:
                    return jsonify({
                        'error': 'Insufficient permissions',
                        'message': f'Required roles: {", ".join(allowed_roles)}',
                        'user_role': user_role
                    }), 403
                
                return f(current_user, *args, **kwargs)
            except Exception as e:
                logger.error(f"Role validation error: {str(e)}")
                return jsonify({'error': 'Authorization failed'}), 401
        return decorated_function
    return decorator

def get_current_user_info():
    """Helper function to get current user information from JWT"""
    try:
        current_user = get_jwt_identity()
        claims = get_jwt()
        
        if not current_user:
            return None
        
        return {
            'username': current_user,
            'role': claims.get('role', 'user'),
            'full_name': claims.get('full_name', ''),
            'department': claims.get('department', '')
        }
    except Exception as e:
        logger.error(f"Error getting user info: {str(e)}")
        return None

def optional_auth(f):
    """Decorator for optional authentication (doesn't fail if no token)"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            # Try to get user info if token exists
            from flask_jwt_extended import verify_jwt_in_request
            verify_jwt_in_request(optional=True)
            current_user = get_jwt_identity()
            user_info = get_current_user_info() if current_user else None
            return f(user_info, *args, **kwargs)
        except Exception:
            # If no token or invalid token, proceed without user info
            return f(None, *args, **kwargs)
    return decorated_function
