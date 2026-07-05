import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import base64
import io
import pickle
import os
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.impute import SimpleImputer

class RiskClassifier:
    def __init__(self, dataset_path, models_path):
        self.dataset_path = dataset_path
        self.models_path = models_path
        self.data = None
        self.model = None
        self.scaler = None
        self.label_encoder = None
        self.feature_names = None
        self.model_accuracy = None
        
        # Ensure models directory exists
        os.makedirs(models_path, exist_ok=True)
        
        # Load and prepare data
        self.load_data()
        self.prepare_features()
        self.train_model()
        
    def load_data(self):
        """Load and preprocess the crime data"""
        try:
            self.data = pd.read_csv(self.dataset_path)
            print(f"Data loaded successfully: {len(self.data)} records")
            
        except Exception as e:
            print(f"Error loading data: {str(e)}")
            raise
    
    def prepare_features(self):
        """Prepare features for risk classification"""
        try:
            # Create district-level aggregated features
            district_features = []
            
            for district in self.data['district'].unique():
                district_data = self.data[self.data['district'] == district]
                
                # Basic crime statistics
                total_crimes = len(district_data)
                unique_crime_types = district_data['crime_type'].nunique()
                
                # Time-based features
                if 'date' in district_data.columns:
                    district_data['date'] = pd.to_datetime(district_data['date'])
                    district_data['hour'] = district_data['date'].dt.hour
                    district_data['day_of_week'] = district_data['date'].dt.dayofweek
                    district_data['month'] = district_data['date'].dt.month
                    
                    # Peak crime hours (evening/night crimes)
                    evening_crimes = len(district_data[district_data['hour'].between(18, 23)])
                    night_crimes = len(district_data[district_data['hour'].between(0, 5)])
                    
                    # Weekend crimes
                    weekend_crimes = len(district_data[district_data['day_of_week'].isin([5, 6])])
                else:
                    evening_crimes = night_crimes = weekend_crimes = 0
                
                # Crime type distribution
                violent_crimes = 0
                property_crimes = 0
                drug_crimes = 0
                
                if 'crime_type' in district_data.columns:
                    crime_types = district_data['crime_type'].str.lower()
                    
                    # Categorize crimes (you may need to adjust based on your data)
                    violent_keywords = ['assault', 'robbery', 'murder', 'homicide', 'violence', 'attack']
                    property_keywords = ['theft', 'burglary', 'larceny', 'vandalism', 'property']
                    drug_keywords = ['drug', 'narcotic', 'substance']
                    
                    for keyword in violent_keywords:
                        violent_crimes += crime_types.str.contains(keyword, na=False).sum()
                    
                    for keyword in property_keywords:
                        property_crimes += crime_types.str.contains(keyword, na=False).sum()
                    
                    for keyword in drug_keywords:
                        drug_crimes += crime_types.str.contains(keyword, na=False).sum()
                
                # Calculate rates per 1000 (assuming population data or using relative measures)
                population_estimate = 10000  # Default population estimate
                
                # Create feature vector
                features = {
                    'district': district,
                    'total_crimes': total_crimes,
                    'crime_rate': (total_crimes / population_estimate) * 1000,
                    'unique_crime_types': unique_crime_types,
                    'violent_crimes': violent_crimes,
                    'property_crimes': property_crimes,
                    'drug_crimes': drug_crimes,
                    'evening_crimes_pct': (evening_crimes / max(total_crimes, 1)) * 100,
                    'night_crimes_pct': (night_crimes / max(total_crimes, 1)) * 100,
                    'weekend_crimes_pct': (weekend_crimes / max(total_crimes, 1)) * 100,
                    'violent_crime_rate': (violent_crimes / max(total_crimes, 1)) * 100,
                    'property_crime_rate': (property_crimes / max(total_crimes, 1)) * 100,
                    'drug_crime_rate': (drug_crimes / max(total_crimes, 1)) * 100
                }
                
                district_features.append(features)
            
            # Convert to DataFrame
            self.feature_data = pd.DataFrame(district_features)
            
            # Create risk labels based on crime rate percentiles
            crime_rates = self.feature_data['crime_rate']
            low_threshold = crime_rates.quantile(0.33)
            high_threshold = crime_rates.quantile(0.67)
            
            def assign_risk_level(rate):
                if rate <= low_threshold:
                    return 'Low'
                elif rate <= high_threshold:
                    return 'Medium'
                else:
                    return 'High'
            
            self.feature_data['risk_level'] = self.feature_data['crime_rate'].apply(assign_risk_level)
            
            print(f"Features prepared for {len(self.feature_data)} districts")
            print(f"Risk distribution: {self.feature_data['risk_level'].value_counts().to_dict()}")
            
        except Exception as e:
            print(f"Error preparing features: {str(e)}")
            raise
    
    def train_model(self):
        """Train the Random Forest risk classifier"""
        try:
            # Prepare features and target
            feature_columns = [col for col in self.feature_data.columns 
                             if col not in ['district', 'risk_level']]
            
            X = self.feature_data[feature_columns]
            y = self.feature_data['risk_level']
            
            # Handle missing values
            imputer = SimpleImputer(strategy='median')
            X_imputed = imputer.fit_transform(X)
            X = pd.DataFrame(X_imputed, columns=feature_columns)
            
            # Encode target labels
            self.label_encoder = LabelEncoder()
            y_encoded = self.label_encoder.fit_transform(y)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
            )
            
            # Scale features
            self.scaler = StandardScaler()
            X_train_scaled = self.scaler.fit_transform(X_train)
            X_test_scaled = self.scaler.transform(X_test)
            
            # Train Random Forest model
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42
            )
            
            self.model.fit(X_train_scaled, y_train)
            
            # Evaluate model
            y_pred = self.model.predict(X_test_scaled)
            self.model_accuracy = accuracy_score(y_test, y_pred)
            
            # Store feature names
            self.feature_names = feature_columns
            
            # Save model components
            self.save_model()
            
            print(f"Model trained successfully. Accuracy: {self.model_accuracy:.3f}")
            
        except Exception as e:
            print(f"Error training model: {str(e)}")
            raise
    
    def save_model(self):
        """Save trained model and components"""
        try:
            model_data = {
                'model': self.model,
                'scaler': self.scaler,
                'label_encoder': self.label_encoder,
                'feature_names': self.feature_names,
                'model_accuracy': self.model_accuracy
            }
            
            model_path = os.path.join(self.models_path, 'rf_risk_model.pkl')
            with open(model_path, 'wb') as f:
                pickle.dump(model_data, f)
            
            print(f"Model saved to {model_path}")
            
        except Exception as e:
            print(f"Error saving model: {str(e)}")
    
    def load_model(self):
        """Load pre-trained model"""
        try:
            model_path = os.path.join(self.models_path, 'rf_risk_model.pkl')
            
            if os.path.exists(model_path):
                with open(model_path, 'rb') as f:
                    model_data = pickle.load(f)
                
                self.model = model_data['model']
                self.scaler = model_data['scaler']
                self.label_encoder = model_data['label_encoder']
                self.feature_names = model_data['feature_names']
                self.model_accuracy = model_data['model_accuracy']
                
                print("Model loaded successfully")
                return True
            
            return False
            
        except Exception as e:
            print(f"Error loading model: {str(e)}")
            return False

    def predict_risk(self, features):
        """Predict risk level for given features"""
        try:
            if not self.model:
                raise ValueError("Model not trained or loaded")

            # Convert features to DataFrame
            if isinstance(features, dict):
                # Use provided features or default values
                feature_vector = {}

                # Map input features to model features
                feature_mapping = {
                    'total_crimes': features.get('total_crimes', 100),
                    'crime_rate': features.get('crime_rate', 10.0),
                    'unique_crime_types': features.get('unique_crime_types', 5),
                    'violent_crimes': features.get('violent_crimes', 10),
                    'property_crimes': features.get('property_crimes', 50),
                    'drug_crimes': features.get('drug_crimes', 5),
                    'evening_crimes_pct': features.get('evening_crimes_pct', 30.0),
                    'night_crimes_pct': features.get('night_crimes_pct', 15.0),
                    'weekend_crimes_pct': features.get('weekend_crimes_pct', 25.0),
                    'violent_crime_rate': features.get('violent_crime_rate', 10.0),
                    'property_crime_rate': features.get('property_crime_rate', 50.0),
                    'drug_crime_rate': features.get('drug_crime_rate', 5.0)
                }

                # Ensure all required features are present
                for feature_name in self.feature_names:
                    feature_vector[feature_name] = feature_mapping.get(feature_name, 0)

                # Convert to DataFrame
                X = pd.DataFrame([feature_vector])
            else:
                X = pd.DataFrame([features])

            # Ensure feature order matches training
            X = X[self.feature_names]

            # Scale features
            X_scaled = self.scaler.transform(X)

            # Make prediction
            prediction = self.model.predict(X_scaled)[0]
            prediction_proba = self.model.predict_proba(X_scaled)[0]

            # Convert prediction back to label
            risk_level = self.label_encoder.inverse_transform([prediction])[0]

            # Get class probabilities
            risk_probabilities = {}
            for i, class_label in enumerate(self.label_encoder.classes_):
                risk_probabilities[class_label] = float(prediction_proba[i])

            # Get feature importance
            feature_importance = {}
            for i, feature_name in enumerate(self.feature_names):
                feature_importance[feature_name] = float(self.model.feature_importances_[i])

            # Sort feature importance
            feature_importance = dict(sorted(feature_importance.items(),
                                           key=lambda x: x[1], reverse=True))

            return {
                'risk_level': risk_level,
                'risk_probability': risk_probabilities,
                'feature_importance': feature_importance,
                'model_accuracy': self.model_accuracy,
                'confidence': float(max(prediction_proba))
            }

        except Exception as e:
            print(f"Error predicting risk: {str(e)}")
            raise

    def create_feature_importance_plot(self):
        """Create feature importance visualization"""
        try:
            if not self.model:
                raise ValueError("Model not trained")

            # Get feature importance
            importance_df = pd.DataFrame({
                'feature': self.feature_names,
                'importance': self.model.feature_importances_
            }).sort_values('importance', ascending=True)

            # Create plot
            plt.figure(figsize=(10, 8))
            plt.barh(importance_df['feature'], importance_df['importance'])
            plt.title('Feature Importance for Risk Classification', fontsize=16, fontweight='bold')
            plt.xlabel('Importance Score', fontsize=12)
            plt.ylabel('Features', fontsize=12)
            plt.tight_layout()

            # Convert to base64
            buffer = io.BytesIO()
            plt.savefig(buffer, format='png', dpi=300, bbox_inches='tight')
            buffer.seek(0)
            plot_base64 = base64.b64encode(buffer.getvalue()).decode()
            plt.close()

            return plot_base64

        except Exception as e:
            print(f"Error creating feature importance plot: {str(e)}")
            return None

    def get_risk_distribution(self):
        """Get risk level distribution across districts"""
        try:
            if self.feature_data is None:
                return None

            distribution = self.feature_data['risk_level'].value_counts().to_dict()
            return distribution

        except Exception as e:
            print(f"Error getting risk distribution: {str(e)}")
            return None
