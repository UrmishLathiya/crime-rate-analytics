import json
import os
import bcrypt
from datetime import datetime, timedelta
from flask_jwt_extended import create_access_token, create_refresh_token
import logging

logger = logging.getLogger(__name__)

class UserManager:
    def __init__(self, users_file='auth/users.json'):
        self.users_file = users_file
        self.users = {}
        
        # Ensure auth directory exists
        os.makedirs(os.path.dirname(users_file), exist_ok=True)
        
        # Load existing users or create default ones
        self.load_users()
        self.create_default_users()
    
    def load_users(self):
        """Load users from JSON file"""
        try:
            if os.path.exists(self.users_file):
                with open(self.users_file, 'r') as f:
                    self.users = json.load(f)
                logger.info(f"Loaded {len(self.users)} users from {self.users_file}")
            else:
                self.users = {}
                logger.info("No existing users file found, starting fresh")
        except Exception as e:
            logger.error(f"Error loading users: {str(e)}")
            self.users = {}
    
    def save_users(self):
        """Save users to JSON file"""
        try:
            with open(self.users_file, 'w') as f:
                json.dump(self.users, f, indent=2, default=str)
            logger.info(f"Saved {len(self.users)} users to {self.users_file}")
        except Exception as e:
            logger.error(f"Error saving users: {str(e)}")
    
    def hash_password(self, password):
        """Hash password using bcrypt"""
        try:
            return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        except Exception as e:
            logger.error(f"Error hashing password: {str(e)}")
            return None
    
    def verify_password(self, password, hashed_password):
        """Verify password against hash"""
        try:
            return bcrypt.checkpw(password.encode('utf-8'), hashed_password.encode('utf-8'))
        except Exception as e:
            logger.error(f"Error verifying password: {str(e)}")
            return False
    
    def create_default_users(self):
        """Create default admin and user accounts"""
        default_users = [
            {
                'username': 'admin',
                'email': 'admin@crimeanalytics.com',
                'password': 'admin123',
                'role': 'admin',
                'full_name': 'System Administrator',
                'department': 'IT Security'
            },
            {
                'username': 'analyst',
                'email': 'analyst@crimeanalytics.com',
                'password': 'analyst123',
                'role': 'user',
                'full_name': 'Crime Analyst',
                'department': 'Crime Analysis Unit'
            },
            {
                'username': 'officer',
                'email': 'officer@crimeanalytics.com',
                'password': 'officer123',
                'role': 'user',
                'full_name': 'Police Officer',
                'department': 'Field Operations'
            }
        ]
        
        for user_data in default_users:
            if user_data['username'] not in self.users:
                self.create_user(
                    username=user_data['username'],
                    email=user_data['email'],
                    password=user_data['password'],
                    role=user_data['role'],
                    full_name=user_data['full_name'],
                    department=user_data['department']
                )
    
    def create_user(self, username, email, password, role='user', full_name='', department=''):
        """Create a new user"""
        try:
            if username in self.users:
                return {'success': False, 'message': 'Username already exists'}
            
            if any(user['email'] == email for user in self.users.values()):
                return {'success': False, 'message': 'Email already exists'}
            
            hashed_password = self.hash_password(password)
            if not hashed_password:
                return {'success': False, 'message': 'Error hashing password'}
            
            user_data = {
                'username': username,
                'email': email,
                'password_hash': hashed_password,
                'role': role,
                'full_name': full_name,
                'department': department,
                'created_at': datetime.now().isoformat(),
                'last_login': None,
                'is_active': True,
                'login_count': 0
            }
            
            self.users[username] = user_data
            self.save_users()
            
            logger.info(f"Created user: {username} with role: {role}")
            return {'success': True, 'message': 'User created successfully'}
            
        except Exception as e:
            logger.error(f"Error creating user: {str(e)}")
            return {'success': False, 'message': 'Error creating user'}
    
    def authenticate_user(self, username, password):
        """Authenticate user and return tokens"""
        try:
            if username not in self.users:
                return {'success': False, 'message': 'Invalid username or password'}
            
            user = self.users[username]
            
            if not user.get('is_active', True):
                return {'success': False, 'message': 'Account is deactivated'}
            
            if not self.verify_password(password, user['password_hash']):
                return {'success': False, 'message': 'Invalid username or password'}
            
            # Update login information
            user['last_login'] = datetime.now().isoformat()
            user['login_count'] = user.get('login_count', 0) + 1
            self.save_users()
            
            # Create JWT tokens
            additional_claims = {
                'role': user['role'],
                'full_name': user['full_name'],
                'department': user['department']
            }
            
            access_token = create_access_token(
                identity=username,
                additional_claims=additional_claims,
                expires_delta=timedelta(hours=8)
            )
            
            refresh_token = create_refresh_token(
                identity=username,
                expires_delta=timedelta(days=30)
            )
            
            # Return user info (without password hash)
            user_info = {k: v for k, v in user.items() if k != 'password_hash'}
            
            logger.info(f"User {username} authenticated successfully")
            
            return {
                'success': True,
                'message': 'Authentication successful',
                'access_token': access_token,
                'refresh_token': refresh_token,
                'user': user_info
            }
            
        except Exception as e:
            logger.error(f"Error authenticating user: {str(e)}")
            return {'success': False, 'message': 'Authentication error'}
    
    def get_user(self, username):
        """Get user information (without password hash)"""
        if username in self.users:
            user = self.users[username].copy()
            user.pop('password_hash', None)
            return user
        return None
    
    def get_all_users(self):
        """Get all users (admin only, without password hashes)"""
        users_list = []
        for username, user_data in self.users.items():
            user_info = user_data.copy()
            user_info.pop('password_hash', None)
            users_list.append(user_info)
        return users_list
    
    def update_user(self, username, **kwargs):
        """Update user information"""
        try:
            if username not in self.users:
                return {'success': False, 'message': 'User not found'}
            
            user = self.users[username]
            
            # Update allowed fields
            allowed_fields = ['email', 'full_name', 'department', 'role', 'is_active']
            for field, value in kwargs.items():
                if field in allowed_fields:
                    user[field] = value
            
            user['updated_at'] = datetime.now().isoformat()
            self.save_users()
            
            logger.info(f"Updated user: {username}")
            return {'success': True, 'message': 'User updated successfully'}
            
        except Exception as e:
            logger.error(f"Error updating user: {str(e)}")
            return {'success': False, 'message': 'Error updating user'}
    
    def change_password(self, username, old_password, new_password):
        """Change user password"""
        try:
            if username not in self.users:
                return {'success': False, 'message': 'User not found'}
            
            user = self.users[username]
            
            if not self.verify_password(old_password, user['password_hash']):
                return {'success': False, 'message': 'Current password is incorrect'}
            
            new_hash = self.hash_password(new_password)
            if not new_hash:
                return {'success': False, 'message': 'Error hashing new password'}
            
            user['password_hash'] = new_hash
            user['password_changed_at'] = datetime.now().isoformat()
            self.save_users()
            
            logger.info(f"Password changed for user: {username}")
            return {'success': True, 'message': 'Password changed successfully'}
            
        except Exception as e:
            logger.error(f"Error changing password: {str(e)}")
            return {'success': False, 'message': 'Error changing password'}
    
    def delete_user(self, username):
        """Delete user (admin only)"""
        try:
            if username not in self.users:
                return {'success': False, 'message': 'User not found'}
            
            if username == 'admin':
                return {'success': False, 'message': 'Cannot delete admin user'}
            
            del self.users[username]
            self.save_users()
            
            logger.info(f"Deleted user: {username}")
            return {'success': True, 'message': 'User deleted successfully'}
            
        except Exception as e:
            logger.error(f"Error deleting user: {str(e)}")
            return {'success': False, 'message': 'Error deleting user'}
