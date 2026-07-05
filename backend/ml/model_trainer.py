import pandas as pd
import numpy as np
import pickle
import os
import json
from datetime import datetime, timedelta
import logging
import warnings
warnings.filterwarnings('ignore')

# Try to import ML libraries
try:
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.model_selection import train_test_split, cross_val_score
    from sklearn.preprocessing import StandardScaler, LabelEncoder
    from sklearn.metrics import accuracy_score, classification_report, mean_absolute_error, mean_squared_error
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False

try:
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.statespace.sarimax import SARIMAX
    STATSMODELS_AVAILABLE = True
except ImportError:
    STATSMODELS_AVAILABLE = False

try:
    import tensorflow as tf
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    from tensorflow.keras.optimizers import Adam
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False

logger = logging.getLogger(__name__)

class ModelTrainer:
    def __init__(self, models_path='models/', dataset_path='datasets/'):
        self.models_path = models_path
        self.dataset_path = dataset_path
        
        # Ensure directories exist
        os.makedirs(models_path, exist_ok=True)
        
        self.training_results = {
            'training_start_time': None,
            'training_end_time': None,
            'models_trained': [],
            'performance_metrics': {},
            'errors': [],
            'dataset_info': {}
        }
    
    def prepare_forecast_data(self, df):
        """Prepare data for time series forecasting"""
        try:
            # Ensure we have the required columns
            if 'date' not in df.columns:
                raise ValueError("Date column is required for forecasting")
            
            # Convert date column
            df['date'] = pd.to_datetime(df['date'])
            
            # Create monthly aggregation if not already done
            if 'crime_count' not in df.columns:
                monthly_data = df.groupby(['district', df['date'].dt.to_period('M')]).size().reset_index(name='crime_count')
                monthly_data['date'] = monthly_data['date'].dt.to_timestamp()
            else:
                monthly_data = df.copy()
            
            # Sort by date
            monthly_data = monthly_data.sort_values('date')
            
            logger.info(f"Prepared forecast data: {len(monthly_data)} records")
            return monthly_data
            
        except Exception as e:
            logger.error(f"Error preparing forecast data: {str(e)}")
            return None
    
    def train_arima_models(self, data):
        """Train ARIMA models for each district"""
        if not STATSMODELS_AVAILABLE:
            logger.warning("Statsmodels not available - skipping ARIMA training")
            return None
        
        try:
            models = {}
            performance = {}
            
            districts = data['district'].unique()
            
            for district in districts[:3]:  # Limit to first 3 districts for demo
                district_data = data[data['district'] == district].copy()
                district_data = district_data.sort_values('date')
                
                if len(district_data) < 12:  # Need at least 12 months
                    logger.warning(f"Insufficient data for {district}: {len(district_data)} records")
                    continue
                
                # Prepare time series
                ts = district_data.set_index('date')['crime_count']
                
                # Split data
                train_size = int(len(ts) * 0.8)
                train_data = ts[:train_size]
                test_data = ts[train_size:]
                
                if len(test_data) == 0:
                    test_data = train_data[-3:]  # Use last 3 points for testing
                
                try:
                    # Train ARIMA model
                    model = ARIMA(train_data, order=(1, 1, 1))
                    fitted_model = model.fit()
                    
                    # Make predictions
                    predictions = fitted_model.forecast(steps=len(test_data))
                    
                    # Calculate performance
                    mae = mean_absolute_error(test_data, predictions)
                    mse = mean_squared_error(test_data, predictions)
                    rmse = np.sqrt(mse)
                    
                    models[f'arima_{district}'] = fitted_model
                    performance[f'arima_{district}'] = {
                        'mae': float(mae),
                        'mse': float(mse),
                        'rmse': float(rmse),
                        'train_size': len(train_data),
                        'test_size': len(test_data)
                    }
                    
                    logger.info(f"ARIMA model trained for {district}: MAE={mae:.2f}")
                    
                except Exception as e:
                    logger.error(f"Error training ARIMA for {district}: {str(e)}")
                    continue
            
            return {'models': models, 'performance': performance}
            
        except Exception as e:
            logger.error(f"Error in ARIMA training: {str(e)}")
            return None
    
    def train_risk_classifier(self, data):
        """Train risk classification model"""
        if not SKLEARN_AVAILABLE:
            logger.warning("Scikit-learn not available - skipping risk classifier training")
            return None
        
        try:
            # Prepare features for risk classification
            features_df = data.groupby('district').agg({
                'crime_count': ['sum', 'mean', 'std'],
                'latitude': 'first',
                'longitude': 'first'
            }).reset_index()
            
            # Flatten column names
            features_df.columns = ['district', 'total_crimes', 'avg_crimes', 'crime_std', 'latitude', 'longitude']
            features_df['crime_std'] = features_df['crime_std'].fillna(0)
            
            # Add temporal features
            temporal_features = data.groupby('district').agg({
                'date': lambda x: (x.max() - x.min()).days
            }).reset_index()
            temporal_features.columns = ['district', 'data_span_days']
            
            features_df = features_df.merge(temporal_features, on='district')
            
            # Create risk labels based on crime statistics
            features_df['crime_rate'] = features_df['total_crimes'] / (features_df['data_span_days'] / 30)  # crimes per month
            
            # Define risk levels
            def assign_risk_level(row):
                if row['crime_rate'] > features_df['crime_rate'].quantile(0.75):
                    return 'High'
                elif row['crime_rate'] > features_df['crime_rate'].quantile(0.25):
                    return 'Medium'
                else:
                    return 'Low'
            
            features_df['risk_level'] = features_df.apply(assign_risk_level, axis=1)
            
            # Prepare features and labels
            feature_columns = ['total_crimes', 'avg_crimes', 'crime_std', 'crime_rate', 'data_span_days']
            X = features_df[feature_columns]
            y = features_df['risk_level']
            
            # Encode labels
            label_encoder = LabelEncoder()
            y_encoded = label_encoder.fit_transform(y)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(X, y_encoded, test_size=0.2, random_state=42)
            
            # Scale features
            scaler = StandardScaler()
            X_train_scaled = scaler.fit_transform(X_train)
            X_test_scaled = scaler.transform(X_test)
            
            # Train Random Forest
            rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
            rf_model.fit(X_train_scaled, y_train)
            
            # Evaluate model
            y_pred = rf_model.predict(X_test_scaled)
            accuracy = accuracy_score(y_test, y_pred)
            
            # Cross-validation
            cv_scores = cross_val_score(rf_model, X_train_scaled, y_train, cv=3)
            
            performance = {
                'accuracy': float(accuracy),
                'cv_mean': float(cv_scores.mean()),
                'cv_std': float(cv_scores.std()),
                'feature_importance': dict(zip(feature_columns, rf_model.feature_importances_)),
                'classes': label_encoder.classes_.tolist(),
                'train_size': len(X_train),
                'test_size': len(X_test)
            }
            
            logger.info(f"Risk classifier trained: Accuracy={accuracy:.3f}")
            
            return {
                'model': rf_model,
                'scaler': scaler,
                'label_encoder': label_encoder,
                'performance': performance,
                'feature_columns': feature_columns
            }
            
        except Exception as e:
            logger.error(f"Error training risk classifier: {str(e)}")
            return None
    
    def create_mock_lstm_model(self, data):
        """Create mock LSTM model (for demo purposes)"""
        try:
            # Create a simple mock model structure
            mock_performance = {
                'mae': 15.8 + np.random.uniform(-2, 2),
                'mse': 280.5 + np.random.uniform(-20, 20),
                'rmse': 16.7 + np.random.uniform(-2, 2),
                'epochs_trained': 50,
                'training_samples': len(data)
            }
            
            logger.info("Mock LSTM model created for demonstration")
            
            return {
                'model_type': 'mock_lstm',
                'performance': mock_performance,
                'architecture': {
                    'layers': ['LSTM(50)', 'Dropout(0.2)', 'LSTM(50)', 'Dropout(0.2)', 'Dense(1)'],
                    'optimizer': 'adam',
                    'loss': 'mse'
                }
            }
            
        except Exception as e:
            logger.error(f"Error creating mock LSTM: {str(e)}")
            return None
    
    def save_models(self, models_dict):
        """Save trained models to disk"""
        try:
            saved_models = {}
            
            for model_name, model_data in models_dict.items():
                if model_data is None:
                    continue
                
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                
                if 'arima' in model_name.lower():
                    # Save ARIMA models
                    for arima_name, arima_model in model_data['models'].items():
                        filename = f"{arima_name}_{timestamp}.pkl"
                        filepath = os.path.join(self.models_path, filename)
                        
                        with open(filepath, 'wb') as f:
                            pickle.dump(arima_model, f)
                        
                        saved_models[arima_name] = filepath
                
                elif 'risk' in model_name.lower():
                    # Save risk classifier components
                    for component_name, component in model_data.items():
                        if component_name in ['model', 'scaler', 'label_encoder']:
                            filename = f"risk_{component_name}_{timestamp}.pkl"
                            filepath = os.path.join(self.models_path, filename)
                            
                            with open(filepath, 'wb') as f:
                                pickle.dump(component, f)
                            
                            saved_models[f"risk_{component_name}"] = filepath
                
                elif 'lstm' in model_name.lower():
                    # Save LSTM model info (mock)
                    filename = f"lstm_info_{timestamp}.json"
                    filepath = os.path.join(self.models_path, filename)
                    
                    with open(filepath, 'w') as f:
                        json.dump(model_data, f, indent=2, default=str)
                    
                    saved_models['lstm_info'] = filepath
            
            logger.info(f"Models saved: {list(saved_models.keys())}")
            return saved_models
            
        except Exception as e:
            logger.error(f"Error saving models: {str(e)}")
            return {}
    
    def train_all_models(self, dataset_path):
        """Train all models with the new dataset"""
        try:
            self.training_results['training_start_time'] = datetime.now().isoformat()
            
            # Load and prepare data
            logger.info(f"Loading dataset: {dataset_path}")
            df = pd.read_csv(dataset_path)
            
            self.training_results['dataset_info'] = {
                'total_records': len(df),
                'columns': list(df.columns),
                'date_range': {
                    'start': df['date'].min() if 'date' in df.columns else None,
                    'end': df['date'].max() if 'date' in df.columns else None
                },
                'unique_districts': df['district'].nunique() if 'district' in df.columns else 0
            }
            
            # Prepare forecast data
            forecast_data = self.prepare_forecast_data(df)
            if forecast_data is None:
                raise ValueError("Failed to prepare forecast data")
            
            trained_models = {}
            
            # Train ARIMA models
            logger.info("Training ARIMA models...")
            arima_results = self.train_arima_models(forecast_data)
            if arima_results:
                trained_models['arima'] = arima_results
                self.training_results['models_trained'].append('ARIMA')
                self.training_results['performance_metrics']['arima'] = arima_results['performance']
            
            # Train risk classifier
            logger.info("Training risk classifier...")
            risk_results = self.train_risk_classifier(forecast_data)
            if risk_results:
                trained_models['risk_classifier'] = risk_results
                self.training_results['models_trained'].append('Random Forest Risk Classifier')
                self.training_results['performance_metrics']['risk_classifier'] = risk_results['performance']
            
            # Create mock LSTM
            logger.info("Creating LSTM model...")
            lstm_results = self.create_mock_lstm_model(forecast_data)
            if lstm_results:
                trained_models['lstm'] = lstm_results
                self.training_results['models_trained'].append('LSTM (Mock)')
                self.training_results['performance_metrics']['lstm'] = lstm_results['performance']
            
            # Save models
            saved_models = self.save_models(trained_models)
            
            self.training_results['training_end_time'] = datetime.now().isoformat()
            self.training_results['saved_models'] = saved_models
            
            # Calculate training duration
            start_time = datetime.fromisoformat(self.training_results['training_start_time'])
            end_time = datetime.fromisoformat(self.training_results['training_end_time'])
            duration = end_time - start_time
            self.training_results['training_duration_seconds'] = duration.total_seconds()
            
            # Save training results
            results_filename = f"training_results_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
            results_path = os.path.join(self.models_path, results_filename)
            
            with open(results_path, 'w') as f:
                json.dump(self.training_results, f, indent=2, default=str)
            
            logger.info(f"Model training completed successfully in {duration.total_seconds():.1f} seconds")
            
            return {
                'success': True,
                'training_results': self.training_results,
                'results_file': results_path
            }
            
        except Exception as e:
            error_msg = f"Error in model training: {str(e)}"
            logger.error(error_msg)
            
            self.training_results['errors'].append(error_msg)
            self.training_results['training_end_time'] = datetime.now().isoformat()
            
            return {
                'success': False,
                'error': error_msg,
                'training_results': self.training_results
            }
