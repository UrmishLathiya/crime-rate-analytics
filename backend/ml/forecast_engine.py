import pandas as pd
import numpy as np
import base64
import io
import pickle
import os
from datetime import datetime, timedelta
from sklearn.metrics import mean_absolute_error, mean_squared_error
import warnings
warnings.filterwarnings('ignore')

# Try to import optional dependencies
try:
    import matplotlib.pyplot as plt
    import seaborn as sns
    MATPLOTLIB_AVAILABLE = True
except ImportError:
    MATPLOTLIB_AVAILABLE = False
    print("Warning: matplotlib/seaborn not available")

try:
    # Time series models
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.statespace.sarimax import SARIMAX
    STATSMODELS_AVAILABLE = True
except ImportError:
    STATSMODELS_AVAILABLE = False
    print("Warning: statsmodels not available")

try:
    from sklearn.preprocessing import MinMaxScaler
    from sklearn.metrics import mean_absolute_error, mean_squared_error
    from sklearn.ensemble import RandomForestRegressor
    import pickle
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    print("Warning: scikit-learn not available")

try:
    # Deep learning
    import tensorflow as tf
    from tensorflow.keras.models import Sequential, load_model
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    from tensorflow.keras.optimizers import Adam
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False
    print("Warning: tensorflow not available")

class ForecastEngine:
    def __init__(self, dataset_path, models_path):
        self.dataset_path = dataset_path
        self.models_path = models_path
        self.data = None
        self.models = {}
        self.scalers = {}
        
        # Ensure models directory exists
        os.makedirs(models_path, exist_ok=True)
        
        # Load and preprocess data
        self.load_data()
        
        # Load any saved models
        self.saved_models = self.load_saved_models()
        
    def load_data(self):
        """Load and preprocess the crime data"""
        try:
            self.data = pd.read_csv(self.dataset_path)
            
            # Convert date column to datetime
            if 'date' in self.data.columns:
                self.data['date'] = pd.to_datetime(self.data['date'])
            elif 'Date' in self.data.columns:
                self.data['date'] = pd.to_datetime(self.data['Date'])
            
            # Create monthly aggregation
            self.data['year_month'] = self.data['date'].dt.to_period('M')
            
            print(f"Data loaded successfully: {len(self.data)} records")
            
        except Exception as e:
            print(f"Error loading data: {str(e)}")
            raise
    
    def prepare_district_data(self, district='all'):
        """Prepare monthly crime data for a specific district"""
        try:
            if district == 'all':
                # Aggregate all districts
                monthly_data = self.data.groupby('year_month').size().reset_index(name='crime_count')
            else:
                # Filter by specific district
                district_data = self.data[self.data['district'] == district]
                monthly_data = district_data.groupby('year_month').size().reset_index(name='crime_count')
            
            # Convert period to timestamp for modeling
            monthly_data['date'] = monthly_data['year_month'].dt.to_timestamp()
            monthly_data = monthly_data.sort_values('date').reset_index(drop=True)
            
            return monthly_data
            
        except Exception as e:
            print(f"Error preparing district data: {str(e)}")
            raise
    
    def train_arima_model(self, data, order=(1,1,1)):
        """Train ARIMA model"""
        if not STATSMODELS_AVAILABLE:
            print("ARIMA model not available - statsmodels not installed")
            return None

        try:
            model = ARIMA(data['crime_count'], order=order)
            fitted_model = model.fit()
            return fitted_model
        except Exception as e:
            print(f"Error training ARIMA model: {str(e)}")
            return None
    
    def train_sarima_model(self, data, order=(1,1,1), seasonal_order=(1,1,1,12)):
        """Train SARIMA model"""
        try:
            model = SARIMAX(data['crime_count'], 
                           order=order, 
                           seasonal_order=seasonal_order)
            fitted_model = model.fit(disp=False)
            return fitted_model
        except Exception as e:
            print(f"Error training SARIMA model: {str(e)}")
            return None
    
    def prepare_lstm_data(self, data, lookback=12):
        """Prepare data for LSTM model"""
        try:
            # Scale the data
            scaler = MinMaxScaler()
            scaled_data = scaler.fit_transform(data['crime_count'].values.reshape(-1, 1))
            
            # Create sequences
            X, y = [], []
            for i in range(lookback, len(scaled_data)):
                X.append(scaled_data[i-lookback:i, 0])
                y.append(scaled_data[i, 0])
            
            return np.array(X), np.array(y), scaler
            
        except Exception as e:
            print(f"Error preparing LSTM data: {str(e)}")
            return None, None, None
    
    def train_lstm_model(self, X, y, epochs=50, batch_size=32):
        """Train LSTM model"""
        try:
            # Reshape for LSTM
            X = X.reshape((X.shape[0], X.shape[1], 1))
            
            # Build model
            model = Sequential([
                LSTM(50, return_sequences=True, input_shape=(X.shape[1], 1)),
                Dropout(0.2),
                LSTM(50, return_sequences=False),
                Dropout(0.2),
                Dense(25),
                Dense(1)
            ])
            
            model.compile(optimizer=Adam(learning_rate=0.001), loss='mse')
            
            # Train model
            model.fit(X, y, epochs=epochs, batch_size=batch_size, verbose=0)
            
            return model
            
        except Exception as e:
            print(f"Error training LSTM model: {str(e)}")
            return None
    
    def prepare_rf_data(self, data, lookback=6):
        """Prepare data for Random Forest forecasting"""
        try:
            # Create lagged features
            df = data.copy()
            
            # Add time-based features
            df['month'] = df['date'].dt.month
            df['quarter'] = df['date'].dt.quarter
            df['year'] = df['date'].dt.year
            
            # Create lag features
            for lag in range(1, lookback + 1):
                df[f'crime_lag_{lag}'] = df['crime_count'].shift(lag)
            
            # Add rolling statistics
            df['crime_rolling_mean_3'] = df['crime_count'].rolling(window=3).mean()
            df['crime_rolling_std_3'] = df['crime_count'].rolling(window=3).std()
            
            # Drop rows with NaN values
            df = df.dropna()
            
            feature_columns = ['month', 'quarter', 'year'] + [f'crime_lag_{lag}' for lag in range(1, lookback + 1)] + ['crime_rolling_mean_3', 'crime_rolling_std_3']
            
            X = df[feature_columns]
            y = df['crime_count']
            
            return X, y, feature_columns
            
        except Exception as e:
            print(f"Error preparing Random Forest data: {str(e)}")
            return None, None, None

    def train_rf_model(self, X, y):
        """Train Random Forest regression model"""
        try:
            rf_model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            rf_model.fit(X, y)
            return rf_model
            
        except Exception as e:
            print(f"Error training Random Forest model: {str(e)}")
            return None

    def load_saved_models(self):
        """Load pre-trained models if available"""
        saved_models = {}
        
        # Try to load saved Random Forest model
        rf_path = os.path.join(self.models_path, 'rf_model.pkl')
        if os.path.exists(rf_path):
            try:
                with open(rf_path, 'rb') as f:
                    saved_models['rf'] = pickle.load(f)
                print("Loaded saved Random Forest model")
            except Exception as e:
                print(f"Error loading RF model: {str(e)}")
        
        # Try to load saved LSTM model
        lstm_path = os.path.join(self.models_path, 'lstm_model.h5')
        if os.path.exists(lstm_path) and TENSORFLOW_AVAILABLE:
            try:
                from tensorflow.keras.models import load_model
                saved_models['lstm'] = load_model(lstm_path)
                print("Loaded saved LSTM model")
            except Exception as e:
                print(f"Error loading LSTM model: {str(e)}")
        
        return saved_models
    
    def evaluate_model(self, actual, predicted):
        """Calculate model performance metrics"""
        mae = mean_absolute_error(actual, predicted)
        mse = mean_squared_error(actual, predicted)
        rmse = np.sqrt(mse)
        
        return {
            'mae': float(mae),
            'mse': float(mse),
            'rmse': float(rmse)
        }
    
    def create_forecast_plot(self, data, forecasts, title="Crime Forecast"):
        """Create forecast visualization"""
        try:
            plt.figure(figsize=(12, 6))
            
            # Plot historical data
            plt.plot(data['date'], data['crime_count'], 
                    label='Historical Data', color='blue', linewidth=2)
            
            # Create future dates
            last_date = data['date'].iloc[-1]
            future_dates = pd.date_range(start=last_date + timedelta(days=30), 
                                       periods=len(forecasts['arima']), freq='M')
            
            # Plot forecasts
            if 'arima' in forecasts:
                plt.plot(future_dates, forecasts['arima'], 
                        label='ARIMA', color='red', linestyle='--', linewidth=2)
            
            if 'sarima' in forecasts:
                plt.plot(future_dates, forecasts['sarima'], 
                        label='SARIMA', color='green', linestyle='--', linewidth=2)
            
            if 'lstm' in forecasts:
                plt.plot(future_dates, forecasts['lstm'], 
                        label='LSTM', color='orange', linestyle='--', linewidth=2)
            
            if 'random_forest' in forecasts:
                plt.plot(future_dates, forecasts['random_forest'], 
                        label='Random Forest', color='purple', linestyle='--', linewidth=2)
            
            plt.title(title, fontsize=16, fontweight='bold')
            plt.xlabel('Date', fontsize=12)
            plt.ylabel('Crime Count', fontsize=12)
            plt.legend()
            plt.grid(True, alpha=0.3)
            plt.tight_layout()
            
            # Convert to base64
            buffer = io.BytesIO()
            plt.savefig(buffer, format='png', dpi=300, bbox_inches='tight')
            buffer.seek(0)
            plot_base64 = base64.b64encode(buffer.getvalue()).decode()
            plt.close()
            
            return plot_base64
            
        except Exception as e:
            print(f"Error creating forecast plot: {str(e)}")
            return None

    def forecast_district(self, district='all', months_ahead=6):
        """Main forecasting method that combines all models"""
        try:
            # Prepare data
            data = self.prepare_district_data(district)

            if len(data) < 24:  # Need at least 2 years of data
                raise ValueError("Insufficient data for forecasting (minimum 24 months required)")

            # Split data for validation
            train_size = int(len(data) * 0.8)
            train_data = data[:train_size]
            test_data = data[train_size:]

            forecasts = {}
            model_performance = {}

            # ARIMA Forecasting
            try:
                arima_model = self.train_arima_model(train_data)
                if arima_model:
                    arima_forecast = arima_model.forecast(steps=months_ahead)
                    forecasts['arima'] = arima_forecast.tolist()

                    # Evaluate on test data
                    if len(test_data) > 0:
                        test_forecast = arima_model.forecast(steps=len(test_data))
                        model_performance['arima'] = self.evaluate_model(
                            test_data['crime_count'], test_forecast
                        )
            except Exception as e:
                print(f"ARIMA forecasting failed: {str(e)}")
                forecasts['arima'] = [0] * months_ahead
                model_performance['arima'] = {'mae': float('inf'), 'mse': float('inf'), 'rmse': float('inf')}

            # SARIMA Forecasting
            try:
                sarima_model = self.train_sarima_model(train_data)
                if sarima_model:
                    sarima_forecast = sarima_model.forecast(steps=months_ahead)
                    forecasts['sarima'] = sarima_forecast.tolist()

                    # Evaluate on test data
                    if len(test_data) > 0:
                        test_forecast = sarima_model.forecast(steps=len(test_data))
                        model_performance['sarima'] = self.evaluate_model(
                            test_data['crime_count'], test_forecast
                        )
            except Exception as e:
                print(f"SARIMA forecasting failed: {str(e)}")
                forecasts['sarima'] = [0] * months_ahead
                model_performance['sarima'] = {'mae': float('inf'), 'mse': float('inf'), 'rmse': float('inf')}

            # LSTM Forecasting
            try:
                X, y, scaler = self.prepare_lstm_data(train_data)
                if X is not None and y is not None:
                    lstm_model = self.train_lstm_model(X, y)
                    if lstm_model:
                        # Generate forecast
                        last_sequence = X[-1].reshape(1, -1, 1)
                        lstm_forecast = []

                        for _ in range(months_ahead):
                            pred = lstm_model.predict(last_sequence, verbose=0)
                            lstm_forecast.append(pred[0, 0])

                            # Update sequence for next prediction
                            last_sequence = np.roll(last_sequence, -1, axis=1)
                            last_sequence[0, -1, 0] = pred[0, 0]

                        # Inverse transform
                        lstm_forecast = scaler.inverse_transform(
                            np.array(lstm_forecast).reshape(-1, 1)
                        ).flatten()
                        forecasts['lstm'] = lstm_forecast.tolist()

                        # Evaluate on test data
                        if len(test_data) > 0 and len(X) > 0:
                            test_predictions = []
                            test_sequence = X[-1].reshape(1, -1, 1)

                            for _ in range(len(test_data)):
                                pred = lstm_model.predict(test_sequence, verbose=0)
                                test_predictions.append(pred[0, 0])
                                test_sequence = np.roll(test_sequence, -1, axis=1)
                                test_sequence[0, -1, 0] = pred[0, 0]

                            test_predictions = scaler.inverse_transform(
                                np.array(test_predictions).reshape(-1, 1)
                            ).flatten()

                            model_performance['lstm'] = self.evaluate_model(
                                test_data['crime_count'], test_predictions
                            )
            except Exception as e:
                print(f"LSTM forecasting failed: {str(e)}")
                forecasts['lstm'] = [0] * months_ahead
                model_performance['lstm'] = {'mae': float('inf'), 'mse': float('inf'), 'rmse': float('inf')}

            # Random Forest Forecasting
            try:
                X, y, feature_columns = self.prepare_rf_data(train_data)
                if X is not None and y is not None:
                    # Always train a new Random Forest regressor for forecasting
                    # (saved model might be a classifier for risk prediction)
                    rf_model = self.train_rf_model(X, y)
                    print("Training new Random Forest regressor for forecasting")
                    
                    if rf_model:
                        # Generate forecast
                        rf_forecast = []
                        last_data = train_data.tail(6).copy()  # Use last 6 months for prediction
                        
                        for step in range(months_ahead):
                            # Prepare features for next prediction
                            last_date = last_data['date'].iloc[-1]
                            next_date = last_date + timedelta(days=30)
                            
                            # Create feature vector
                            features = {
                                'month': next_date.month,
                                'quarter': next_date.quarter,
                                'year': next_date.year,
                                'crime_rolling_mean_3': last_data['crime_count'].tail(3).mean(),
                                'crime_rolling_std_3': last_data['crime_count'].tail(3).std() or 0
                            }
                            
                            # Add lag features
                            for lag in range(1, 7):
                                if lag <= len(last_data):
                                    features[f'crime_lag_{lag}'] = last_data['crime_count'].iloc[-lag]
                                else:
                                    features[f'crime_lag_{lag}'] = last_data['crime_count'].iloc[0]
                            
                            # Create feature array in correct order
                            feature_array = np.array([[features[col] for col in feature_columns]])
                            
                            # Make prediction
                            pred = rf_model.predict(feature_array)[0]
                            rf_forecast.append(max(0, pred))  # Ensure non-negative
                            
                            # Update last_data with prediction for next iteration
                            new_row = pd.DataFrame({
                                'date': [next_date],
                                'crime_count': [pred]
                            })
                            last_data = pd.concat([last_data, new_row], ignore_index=True).tail(6)
                        
                        forecasts['random_forest'] = rf_forecast
                        
                        # Evaluate on test data
                        if len(test_data) > 0:
                            test_predictions = []
                            test_last_data = train_data.tail(6).copy()
                            
                            for i in range(len(test_data)):
                                # Similar prediction process for test data
                                test_date = test_data.iloc[i]['date']
                                test_features = {
                                    'month': test_date.month,
                                    'quarter': test_date.quarter,
                                    'year': test_date.year,
                                    'crime_rolling_mean_3': test_last_data['crime_count'].tail(3).mean(),
                                    'crime_rolling_std_3': test_last_data['crime_count'].tail(3).std() or 0
                                }
                                
                                for lag in range(1, 7):
                                    if lag <= len(test_last_data):
                                        test_features[f'crime_lag_{lag}'] = test_last_data['crime_count'].iloc[-lag]
                                    else:
                                        test_features[f'crime_lag_{lag}'] = test_last_data['crime_count'].iloc[0]
                                
                                test_feature_array = np.array([[test_features[col] for col in feature_columns]])
                                test_pred = rf_model.predict(test_feature_array)[0]
                                test_predictions.append(max(0, test_pred))
                                
                                # Update with actual value for next prediction
                                actual_value = test_data.iloc[i]['crime_count']
                                new_row = pd.DataFrame({
                                    'date': [test_date],
                                    'crime_count': [actual_value]
                                })
                                test_last_data = pd.concat([test_last_data, new_row], ignore_index=True).tail(6)
                            
                            model_performance['random_forest'] = self.evaluate_model(
                                test_data['crime_count'], test_predictions
                            )
                        
                        print(f"Random Forest forecast generated: {len(rf_forecast)} months")
                        
            except Exception as e:
                print(f"Random Forest forecasting failed: {str(e)}")
                forecasts['random_forest'] = [0] * months_ahead
                model_performance['random_forest'] = {'mae': float('inf'), 'mse': float('inf'), 'rmse': float('inf')}

            # Determine best model based on MAE
            best_model = min(model_performance.keys(),
                           key=lambda x: model_performance[x]['mae'])

            # Create plots
            plots = {}
            plots['combined_plot'] = self.create_forecast_plot(
                data, forecasts, f"Crime Forecast - {district.title()}"
            )

            # Individual model plots
            for model_name in forecasts.keys():
                single_forecast = {model_name: forecasts[model_name]}
                plots[f'{model_name}_plot'] = self.create_forecast_plot(
                    data, single_forecast, f"{model_name.upper()} Forecast - {district.title()}"
                )

            # Prepare forecast data with dates
            last_date = data['date'].iloc[-1]
            future_dates = pd.date_range(start=last_date + timedelta(days=30),
                                       periods=months_ahead, freq='M')

            forecast_data = []
            for i, date in enumerate(future_dates):
                forecast_entry = {
                    'date': date.strftime('%Y-%m-%d'),
                    'month': date.strftime('%Y-%m')
                }
                for model_name, forecast_values in forecasts.items():
                    forecast_entry[model_name] = max(0, int(forecast_values[i]))  # Ensure non-negative

                forecast_data.append(forecast_entry)

            return {
                'forecast_data': forecast_data,
                'model_performance': model_performance,
                'best_model': best_model,
                'plots': plots
            }

        except Exception as e:
            print(f"Error in forecast_district: {str(e)}")
            raise
