import pandas as pd
import numpy as np
import os
import json
from datetime import datetime, timedelta
import logging
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)

class DataProcessor:
    def __init__(self, upload_path='uploads/', processed_path='datasets/'):
        self.upload_path = upload_path
        self.processed_path = processed_path
        
        # Ensure directories exist
        os.makedirs(upload_path, exist_ok=True)
        os.makedirs(processed_path, exist_ok=True)
        
    def validate_csv_structure(self, filepath):
        """Validate uploaded CSV file structure"""
        try:
            # Read CSV file
            df = pd.read_csv(filepath)
            
            validation_results = {
                'valid': True,
                'errors': [],
                'warnings': [],
                'info': {
                    'total_records': len(df),
                    'columns': list(df.columns),
                    'memory_usage': df.memory_usage(deep=True).sum(),
                    'file_size': os.path.getsize(filepath)
                }
            }
            
            # Check if file is empty
            if len(df) == 0:
                validation_results['valid'] = False
                validation_results['errors'].append('Dataset is empty')
                return validation_results
            
            # Check for required columns (flexible approach)
            required_columns = ['date']
            optional_columns = ['district', 'crime_type', 'latitude', 'longitude', 'state']
            
            missing_required = [col for col in required_columns if col not in df.columns]
            if missing_required:
                validation_results['errors'].append(f'Missing required columns: {missing_required}')
                validation_results['valid'] = False
            
            # Check for recommended columns
            missing_optional = [col for col in optional_columns if col not in df.columns]
            if missing_optional:
                validation_results['warnings'].append(f'Missing optional columns: {missing_optional}')
            
            # Validate date column
            if 'date' in df.columns:
                try:
                    pd.to_datetime(df['date'])
                    date_range = pd.to_datetime(df['date']).max() - pd.to_datetime(df['date']).min()
                    validation_results['info']['date_range_days'] = date_range.days
                    
                    if date_range.days < 30:
                        validation_results['warnings'].append('Dataset covers less than 30 days')
                    
                except Exception as e:
                    validation_results['errors'].append(f'Invalid date format: {str(e)}')
                    validation_results['valid'] = False
            
            # Check for duplicate records
            duplicates = df.duplicated().sum()
            if duplicates > 0:
                validation_results['warnings'].append(f'Found {duplicates} duplicate records')
                validation_results['info']['duplicates'] = duplicates
            
            # Check for missing values
            missing_values = df.isnull().sum().sum()
            if missing_values > 0:
                validation_results['warnings'].append(f'Found {missing_values} missing values')
                validation_results['info']['missing_values'] = missing_values
            
            # Data quality checks
            if 'district' in df.columns:
                validation_results['info']['unique_districts'] = df['district'].nunique()
            
            if 'crime_type' in df.columns:
                validation_results['info']['unique_crime_types'] = df['crime_type'].nunique()
            
            logger.info(f"CSV validation completed: {validation_results['valid']}")
            return validation_results
            
        except Exception as e:
            logger.error(f"Error validating CSV: {str(e)}")
            return {
                'valid': False,
                'errors': [f'Error reading CSV file: {str(e)}'],
                'warnings': [],
                'info': {}
            }
    
    def process_and_clean_data(self, filepath, output_filename=None):
        """Process and clean the uploaded dataset"""
        try:
            logger.info(f"Processing dataset: {filepath}")
            
            # Read the data
            df = pd.read_csv(filepath)
            original_count = len(df)
            
            processing_log = {
                'original_records': original_count,
                'steps': [],
                'final_records': 0,
                'processing_time': datetime.now().isoformat()
            }
            
            # Step 1: Handle date column
            if 'date' in df.columns:
                df['date'] = pd.to_datetime(df['date'], errors='coerce')
                invalid_dates = df['date'].isnull().sum()
                if invalid_dates > 0:
                    df = df.dropna(subset=['date'])
                    processing_log['steps'].append(f"Removed {invalid_dates} records with invalid dates")
            
            # Step 2: Remove duplicates
            duplicates_before = len(df)
            df = df.drop_duplicates()
            duplicates_removed = duplicates_before - len(df)
            if duplicates_removed > 0:
                processing_log['steps'].append(f"Removed {duplicates_removed} duplicate records")
            
            # Step 3: Handle missing districts
            if 'district' not in df.columns:
                df['district'] = 'Unknown'
                processing_log['steps'].append("Added default 'Unknown' district for missing district column")
            else:
                df['district'] = df['district'].fillna('Unknown')
                processing_log['steps'].append("Filled missing district values with 'Unknown'")
            
            # Step 4: Handle missing crime types
            if 'crime_type' not in df.columns:
                df['crime_type'] = 'General Crime'
                processing_log['steps'].append("Added default 'General Crime' type for missing crime_type column")
            else:
                df['crime_type'] = df['crime_type'].fillna('General Crime')
                processing_log['steps'].append("Filled missing crime_type values with 'General Crime'")
            
            # Step 5: Add derived features
            if 'date' in df.columns:
                df['year'] = df['date'].dt.year
                df['month'] = df['date'].dt.month
                df['day'] = df['date'].dt.day
                df['hour'] = df['date'].dt.hour if 'hour' not in df.columns else df['hour']
                df['day_of_week'] = df['date'].dt.dayofweek
                df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
                processing_log['steps'].append("Added temporal features (year, month, day, hour, day_of_week, is_weekend)")
            
            # Step 6: Handle coordinates
            if 'latitude' not in df.columns or 'longitude' not in df.columns:
                # Add default coordinates for major Indian cities
                district_coords = {
                    'Central Delhi': (28.6139, 77.2090),
                    'South Delhi': (28.5355, 77.2090),
                    'North Delhi': (28.7041, 77.1025),
                    'East Delhi': (28.6508, 77.3152),
                    'West Delhi': (28.6692, 77.1174),
                    'Gurgaon': (28.4595, 77.0266),
                    'Noida': (28.5355, 77.3910),
                    'Faridabad': (28.4089, 77.3178),
                    'Mumbai': (19.0760, 72.8777),
                    'Bangalore': (12.9716, 77.5946),
                    'Chennai': (13.0827, 80.2707),
                    'Kolkata': (22.5726, 88.3639),
                    'Unknown': (28.6139, 77.2090)  # Default to Delhi
                }
                
                df['latitude'] = df['district'].map(lambda x: district_coords.get(x, district_coords['Unknown'])[0])
                df['longitude'] = df['district'].map(lambda x: district_coords.get(x, district_coords['Unknown'])[1])
                processing_log['steps'].append("Added default coordinates based on district mapping")
            
            # Step 7: Add state information
            if 'state' not in df.columns:
                district_states = {
                    'Central Delhi': 'Delhi', 'South Delhi': 'Delhi', 'North Delhi': 'Delhi',
                    'East Delhi': 'Delhi', 'West Delhi': 'Delhi',
                    'Gurgaon': 'Haryana', 'Faridabad': 'Haryana',
                    'Noida': 'Uttar Pradesh',
                    'Mumbai': 'Maharashtra', 'Pune': 'Maharashtra',
                    'Bangalore': 'Karnataka',
                    'Chennai': 'Tamil Nadu',
                    'Kolkata': 'West Bengal',
                    'Unknown': 'Delhi'
                }
                
                df['state'] = df['district'].map(lambda x: district_states.get(x, 'Unknown'))
                processing_log['steps'].append("Added state information based on district mapping")
            
            # Step 8: Create aggregated monthly data for forecasting
            if 'date' in df.columns:
                monthly_data = df.groupby(['district', 'year', 'month']).agg({
                    'crime_type': 'count',
                    'latitude': 'first',
                    'longitude': 'first',
                    'state': 'first'
                }).reset_index()
                
                monthly_data.rename(columns={'crime_type': 'crime_count'}, inplace=True)
                monthly_data['date'] = pd.to_datetime(monthly_data[['year', 'month']].assign(day=1))
                
                # Save monthly aggregated data
                monthly_filename = output_filename.replace('.csv', '_monthly.csv') if output_filename else 'processed_monthly_data.csv'
                monthly_path = os.path.join(self.processed_path, monthly_filename)
                monthly_data.to_csv(monthly_path, index=False)
                processing_log['steps'].append(f"Created monthly aggregated data: {monthly_filename}")
            
            # Final record count
            processing_log['final_records'] = len(df)
            processing_log['records_retained'] = len(df) / original_count * 100
            
            # Save processed data
            if not output_filename:
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                output_filename = f"processed_crime_data_{timestamp}.csv"
            
            output_path = os.path.join(self.processed_path, output_filename)
            df.to_csv(output_path, index=False)
            
            # Save processing log
            log_filename = output_filename.replace('.csv', '_processing_log.json')
            log_path = os.path.join(self.processed_path, log_filename)

            # Convert numpy types to native Python types for JSON serialization
            def convert_for_json(obj):
                if hasattr(obj, 'item'):  # numpy scalar
                    return obj.item()
                elif hasattr(obj, 'tolist'):  # numpy array
                    return obj.tolist()
                elif isinstance(obj, (np.integer, np.floating)):
                    return obj.item()
                elif isinstance(obj, np.ndarray):
                    return obj.tolist()
                else:
                    return obj

            # Clean processing log
            clean_log = {}
            for key, value in processing_log.items():
                if isinstance(value, list):
                    clean_log[key] = [convert_for_json(item) for item in value]
                else:
                    clean_log[key] = convert_for_json(value)

            with open(log_path, 'w') as f:
                json.dump(clean_log, f, indent=2, default=str)
            
            logger.info(f"Data processing completed: {output_path}")
            
            return {
                'success': True,
                'output_path': output_path,
                'monthly_data_path': monthly_path if 'monthly_data' in locals() else None,
                'processing_log': processing_log,
                'processed_filename': output_filename
            }
            
        except Exception as e:
            logger.error(f"Error processing data: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'processing_log': None
            }
    
    def get_dataset_statistics(self, filepath):
        """Get comprehensive statistics about the dataset"""
        try:
            df = pd.read_csv(filepath)

            # Convert numpy types to native Python types
            def convert_numpy(obj):
                if hasattr(obj, 'item'):
                    return obj.item()
                elif hasattr(obj, 'tolist'):
                    return obj.tolist()
                elif isinstance(obj, (np.integer, np.floating)):
                    return obj.item()
                else:
                    return obj

            stats = {
                'basic_info': {
                    'total_records': int(len(df)),
                    'total_columns': int(len(df.columns)),
                    'memory_usage_mb': float(df.memory_usage(deep=True).sum() / 1024 / 1024),
                    'file_size_mb': float(os.path.getsize(filepath) / 1024 / 1024)
                },
                'columns': list(df.columns),
                'data_types': {col: str(dtype) for col, dtype in df.dtypes.items()},
                'missing_values': {col: int(count) for col, count in df.isnull().sum().items()},
                'unique_values': {col: int(df[col].nunique()) for col in df.columns}
            }
            
            # Date range analysis
            if 'date' in df.columns:
                try:
                    dates = pd.to_datetime(df['date'])
                    stats['date_analysis'] = {
                        'date_range_start': dates.min().isoformat(),
                        'date_range_end': dates.max().isoformat(),
                        'date_range_days': (dates.max() - dates.min()).days,
                        'unique_dates': dates.nunique()
                    }
                except:
                    stats['date_analysis'] = {'error': 'Could not parse dates'}
            
            # Geographic analysis
            if 'district' in df.columns:
                district_counts = df['district'].value_counts().head(10)
                stats['geographic_analysis'] = {
                    'unique_districts': int(df['district'].nunique()),
                    'district_distribution': {str(k): int(v) for k, v in district_counts.items()}
                }

            if 'state' in df.columns:
                state_counts = df['state'].value_counts()
                if 'geographic_analysis' not in stats:
                    stats['geographic_analysis'] = {}
                stats['geographic_analysis']['unique_states'] = int(df['state'].nunique())
                stats['geographic_analysis']['state_distribution'] = {str(k): int(v) for k, v in state_counts.items()}

            # Crime type analysis
            if 'crime_type' in df.columns:
                crime_counts = df['crime_type'].value_counts().head(10)
                stats['crime_analysis'] = {
                    'unique_crime_types': int(df['crime_type'].nunique()),
                    'crime_type_distribution': {str(k): int(v) for k, v in crime_counts.items()}
                }
            
            return stats
            
        except Exception as e:
            logger.error(f"Error getting dataset statistics: {str(e)}")
            return {'error': str(e)}
    
    def backup_current_dataset(self, current_dataset_path):
        """Create backup of current dataset before replacing"""
        try:
            if os.path.exists(current_dataset_path):
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                backup_filename = f"backup_{timestamp}_{os.path.basename(current_dataset_path)}"
                backup_path = os.path.join(self.processed_path, 'backups', backup_filename)
                
                # Ensure backup directory exists
                os.makedirs(os.path.dirname(backup_path), exist_ok=True)
                
                # Copy current dataset to backup
                import shutil
                shutil.copy2(current_dataset_path, backup_path)
                
                logger.info(f"Dataset backed up to: {backup_path}")
                return backup_path
            
            return None
            
        except Exception as e:
            logger.error(f"Error creating backup: {str(e)}")
            return None
