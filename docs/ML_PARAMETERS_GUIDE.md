# Machine Learning Parameters Deep Dive

## 🔧 ForecastEngine Class - Parameter Breakdown

### **Class Initialization**
```python
class ForecastEngine:
    def __init__(self, dataset_path, models_path):
        self.dataset_path = dataset_path      # "backend/datasets/merged_crime_data.csv"
        self.models_path = models_path        # "backend/models"
        self.data = None                      # Will store 85,237 crime records
        self.models = {}                      # Dictionary of trained ML models
        self.scalers = {}                     # Data normalization objects
        self.saved_models = {}                # Pre-trained models loaded from disk
```

### **Key Instance Variables**
- **`self.data`**: Pandas DataFrame with crime data
- **`self.models`**: Stores ARIMA, SARIMA, LSTM, RandomForest objects
- **`self.scalers`**: MinMaxScaler for LSTM data preprocessing
- **`self.saved_models`**: Pre-trained models to avoid retraining

---

## 🎯 Model-Specific Parameters

### **1. ARIMA Model**
```python
def train_arima_model(self, data, order=(1,1,1)):
```
**Parameters Explained**:
- **`order=(p, d, q)`**: Core ARIMA configuration
  - **p=1**: Autoregressive terms (how many previous values to consider)
  - **d=1**: Degree of differencing (removes trends)
  - **q=1**: Moving average terms (smooths predictions)
- **Why (1,1,1)?**: Good starting point for most time series data

**Usage Example**:
```python
# For crime data with mild trends and noise
arima_model = self.train_arima_model(train_data, order=(1,1,1))
```

### **2. SARIMA Model**
```python
def train_sarima_model(self, data, order=(1,1,1), seasonal_order=(1,1,1,12)):
```
**Parameters Explained**:
- **`order=(1,1,1)`**: Same as ARIMA (non-seasonal component)
- **`seasonal_order=(P, D, Q, S)`**: Seasonal component
  - **P=1**: Seasonal autoregressive terms
  - **D=1**: Seasonal differencing
  - **Q=1**: Seasonal moving average
  - **S=12**: Seasonal period (12 months = yearly pattern)

**Why 12 months?**: Crime often has yearly patterns (e.g., more theft during holidays)

### **3. LSTM Model**
```python
def train_lstm_model(self, X, y, epochs=50, batch_size=32):
```
**Parameters Explained**:
- **`epochs=50`**: Training iterations (how many times to see all data)
- **`batch_size=32`**: Process 32 samples at once (memory efficiency)
- **`lookback=12`**: Use 12 months of history to predict next month

**Architecture Parameters**:
```python
model = Sequential([
    LSTM(50, return_sequences=True, input_shape=(12, 1)),  # 50 memory units
    Dropout(0.2),                                          # 20% dropout
    LSTM(50, return_sequences=False),                      # 50 memory units
    Dropout(0.2),                                          # 20% dropout
    Dense(25),                                             # 25 neurons
    Dense(1)                                               # 1 output (crime count)
])
```

**Hyperparameters**:
- **50 LSTM units**: Enough memory for crime patterns
- **0.2 dropout**: Prevents overfitting (20% neurons randomly turned off)
- **Adam optimizer**: Adaptive learning rate
- **MSE loss**: Good for regression problems

### **4. Random Forest Model**
```python
def train_rf_model(self, X, y):
    rf_model = RandomForestRegressor(
        n_estimators=100,    # Number of decision trees
        max_depth=10,        # Maximum tree depth
        random_state=42      # For reproducible results
    )
```

**Parameters Explained**:
- **`n_estimators=100`**: 100 decision trees (more = better performance, slower training)
- **`max_depth=10`**: Trees can be 10 levels deep (prevents overfitting)
- **`random_state=42`**: Ensures same results every run

**Feature Engineering Parameters**:
```python
def prepare_rf_data(self, data, lookback=6):
```
- **`lookback=6`**: Use 6 months of previous crime data as features
- **Features created**: 
  - Time features: month, quarter, year
  - Lag features: crime_lag_1, crime_lag_2, ..., crime_lag_6
  - Rolling statistics: 3-month mean and std deviation

---

## 📊 Data Processing Parameters

### **Train-Test Split**
```python
train_size = int(len(data) * 0.8)
train_data = data[:train_size]    # 80% for training
test_data = data[train_size:]     # 20% for validation
```

### **Minimum Data Requirement**
```python
if len(data) < 24:  # Need at least 2 years of data
    raise ValueError("Insufficient data for forecasting")
```

### **LSTM Data Preparation**
```python
def prepare_lstm_data(self, data, lookback=12):
```
- **`lookback=12`**: Use 12 months to predict 1 month
- **Scaling**: MinMaxScaler (0-1 range) for stable LSTM training
- **Sequence creation**: Convert time series to supervised learning problem

---

## 🎯 Forecasting Parameters

### **Main Forecast Method**
```python
def forecast_district(self, district='all', months_ahead=6):
```
**Parameters**:
- **`district`**: Which district to forecast ("Central Delhi", "Mumbai", etc.)
- **`months_ahead=6`**: How many months to predict (default 6)

**Process Flow**:
1. Load and filter data by district
2. Split into train/test (80/20)
3. Train all 4 models on training data
4. Generate forecasts for future months
5. Evaluate models on test data
6. Select best model based on MAE
7. Return results with plots

---

## 📈 Performance Metrics

### **Evaluation Function**
```python
def evaluate_model(self, actual, predicted):
    mae = mean_absolute_error(actual, predicted)    # Average absolute error
    mse = mean_squared_error(actual, predicted)     # Mean squared error
    rmse = np.sqrt(mse)                             # Root mean squared error
```

**What Each Metric Means**:
- **MAE**: Average prediction error (e.g., off by 20 crimes per month)
- **MSE**: Penalizes large errors more heavily
- **RMSE**: Square root of MSE (same units as original data)

**Model Selection**:
```python
best_model = min(model_performance.keys(), 
                key=lambda x: model_performance[x]['mae'])
```
- **Criterion**: Lowest MAE = best model
- **Why MAE?**: Easy to interpret, robust to outliers

---

## 🔧 Configuration Settings

### **Plot Parameters**
```python
plt.figure(figsize=(12, 6))        # Chart size
dpi=300                            # High resolution
bbox_inches='tight'                # No white space
```

### **Date Handling**
```python
future_dates = pd.date_range(
    start=last_date + timedelta(days=30),
    periods=months_ahead, 
    freq='M'    # Monthly frequency
)
```

### **Data Validation**
```python
forecast_entry[model_name] = max(0, int(forecast_values[i]))  # Ensure non-negative
```

---

## 🎯 Key Design Decisions

### **Why These Parameters?**

1. **ARIMA (1,1,1)**: Simple, works for most time series
2. **SARIMA (1,1,1,12)**: Captures yearly crime cycles
3. **LSTM 50 units**: Balance between complexity and performance
4. **RF 100 trees**: Good accuracy without overfitting
5. **6-month lookback**: Sufficient history without too much noise
6. **80-20 split**: Standard ML practice for validation

### **Error Handling**
```python
try:
    # Model training
except Exception as e:
    print(f"Model failed: {str(e)}")
    forecasts[model] = [0] * months_ahead
    model_performance[model] = {'mae': float('inf')}
```
- **Graceful degradation**: If one model fails, others continue
- **Default values**: Zero predictions, infinite MAE

This gives you a complete understanding of every parameter in your ML system! You're well-prepared for any technical questions.
