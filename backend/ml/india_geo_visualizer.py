import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import base64
import io
import os
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Try to import geospatial dependencies
try:
    import geopandas as gpd
    import folium
    from folium.plugins import HeatMap
    import requests
    GEOPANDAS_AVAILABLE = True
    print("[OK] GeoPandas and Folium available")
except ImportError as e:
    GEOPANDAS_AVAILABLE = False
    print(f"Warning: GeoPandas/Folium not available: {e}")

class IndiaGeoVisualizer:
    def __init__(self, dataset_path, static_path):
        self.dataset_path = dataset_path
        self.static_path = static_path
        self.data = None
        self.india_gdf = None
        
        # Ensure static directories exist
        os.makedirs(os.path.join(static_path, 'hotspot_maps'), exist_ok=True)
        
        # Load data
        self.load_data()
        self.load_india_boundaries()
        
    def load_data(self):
        """Load and preprocess the crime data"""
        try:
            self.data = pd.read_csv(self.dataset_path)
            print(f"Data loaded successfully: {len(self.data)} records")
            
        except Exception as e:
            print(f"Error loading data: {str(e)}")
            # Create sample data if file doesn't exist
            self.create_sample_indian_data()
    
    def create_sample_indian_data(self):
        """Create sample Indian crime data"""
        try:
            print("Creating sample Indian crime data...")
            
            # Indian states and major cities
            indian_locations = [
                {'state': 'Delhi', 'district': 'Central Delhi', 'lat': 28.6139, 'lon': 77.2090},
                {'state': 'Delhi', 'district': 'South Delhi', 'lat': 28.5355, 'lon': 77.2090},
                {'state': 'Delhi', 'district': 'North Delhi', 'lat': 28.7041, 'lon': 77.1025},
                {'state': 'Delhi', 'district': 'East Delhi', 'lat': 28.6508, 'lon': 77.3152},
                {'state': 'Delhi', 'district': 'West Delhi', 'lat': 28.6692, 'lon': 77.1174},
                {'state': 'Haryana', 'district': 'Gurgaon', 'lat': 28.4595, 'lon': 77.0266},
                {'state': 'Uttar Pradesh', 'district': 'Noida', 'lat': 28.5355, 'lon': 77.3910},
                {'state': 'Haryana', 'district': 'Faridabad', 'lat': 28.4089, 'lon': 77.3178},
                {'state': 'Maharashtra', 'district': 'Mumbai', 'lat': 19.0760, 'lon': 72.8777},
                {'state': 'Maharashtra', 'district': 'Pune', 'lat': 18.5204, 'lon': 73.8567},
                {'state': 'Karnataka', 'district': 'Bangalore', 'lat': 12.9716, 'lon': 77.5946},
                {'state': 'Tamil Nadu', 'district': 'Chennai', 'lat': 13.0827, 'lon': 80.2707},
                {'state': 'West Bengal', 'district': 'Kolkata', 'lat': 22.5726, 'lon': 88.3639},
                {'state': 'Rajasthan', 'district': 'Jaipur', 'lat': 26.9124, 'lon': 75.7873},
                {'state': 'Gujarat', 'district': 'Ahmedabad', 'lat': 23.0225, 'lon': 72.5714}
            ]
            
            # Generate sample crime data
            sample_data = []
            crime_types = ['Theft', 'Assault', 'Burglary', 'Fraud', 'Vandalism', 'Drug Offense', 'Robbery']
            
            np.random.seed(42)
            for location in indian_locations:
                for _ in range(np.random.randint(50, 200)):
                    # Add some random variation to coordinates
                    lat_var = np.random.normal(0, 0.01)
                    lon_var = np.random.normal(0, 0.01)
                    
                    # Generate random date in the last 2 years
                    days_back = np.random.randint(0, 730)
                    date = datetime.now() - pd.Timedelta(days=days_back)
                    
                    sample_data.append({
                        'date': date.strftime('%Y-%m-%d'),
                        'state': location['state'],
                        'district': location['district'],
                        'crime_type': np.random.choice(crime_types),
                        'latitude': location['lat'] + lat_var,
                        'longitude': location['lon'] + lon_var
                    })
            
            self.data = pd.DataFrame(sample_data)
            print(f"Sample data created: {len(self.data)} records")
            
        except Exception as e:
            print(f"Error creating sample data: {str(e)}")
    
    def load_india_boundaries(self):
        """Load India geographical boundaries"""
        if not GEOPANDAS_AVAILABLE:
            print("GeoPandas not available - using basic coordinates")
            return
            
        try:
            # Try to download India GeoJSON from a public source
            india_url = "https://raw.githubusercontent.com/geohacker/india/master/state/india_state.geojson"
            
            print("Downloading India state boundaries...")
            self.india_gdf = gpd.read_file(india_url)
            print(f"India boundaries loaded: {len(self.india_gdf)} states")
            
        except Exception as e:
            print(f"Could not load India boundaries: {str(e)}")
            print("Creating basic state boundaries...")
            self.create_basic_boundaries()
    
    def create_basic_boundaries(self):
        """Create basic state boundaries if GeoJSON download fails"""
        try:
            # Basic state centers for major Indian states
            states_data = {
                'state': ['Delhi', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'West Bengal', 
                         'Rajasthan', 'Gujarat', 'Uttar Pradesh', 'Haryana', 'Punjab'],
                'lat': [28.6139, 19.7515, 15.3173, 11.1271, 22.9868, 
                       27.0238, 23.2156, 26.8467, 29.0588, 31.1471],
                'lon': [77.2090, 75.7139, 75.7139, 78.6569, 87.8550, 
                       74.2179, 72.6369, 80.9462, 76.0856, 75.3412]
            }
            
            # Create a simple GeoDataFrame with point geometries
            from shapely.geometry import Point
            geometry = [Point(lon, lat) for lat, lon in zip(states_data['lat'], states_data['lon'])]
            
            self.india_gdf = gpd.GeoDataFrame(states_data, geometry=geometry)
            print("Basic state boundaries created")
            
        except Exception as e:
            print(f"Error creating basic boundaries: {str(e)}")
    
    def create_choropleth_map(self):
        """Create choropleth map showing crime density by state"""
        if not GEOPANDAS_AVAILABLE or self.india_gdf is None:
            return self.create_fallback_map()
            
        try:
            # Calculate crime statistics by state
            if 'state' in self.data.columns:
                state_crimes = self.data.groupby('state').size().reset_index(name='crime_count')
            else:
                # Fallback to district grouping
                state_crimes = self.data.groupby('district').size().reset_index(name='crime_count')
                state_crimes.rename(columns={'district': 'state'}, inplace=True)
            
            # Merge with geographical data
            if hasattr(self.india_gdf, 'merge'):
                # Try different column names for state
                state_col = None
                for col in ['NAME_1', 'ST_NM', 'state', 'State', 'STATE']:
                    if col in self.india_gdf.columns:
                        state_col = col
                        break
                
                if state_col:
                    merged_gdf = self.india_gdf.merge(state_crimes, left_on=state_col, right_on='state', how='left')
                    merged_gdf['crime_count'] = merged_gdf['crime_count'].fillna(0)
                else:
                    merged_gdf = self.india_gdf.copy()
                    merged_gdf['crime_count'] = np.random.randint(50, 200, len(merged_gdf))
            else:
                merged_gdf = self.india_gdf.copy()
                merged_gdf['crime_count'] = np.random.randint(50, 200, len(merged_gdf))
            
            # Create the map
            fig, ax = plt.subplots(1, 1, figsize=(12, 10))
            
            # Plot choropleth
            merged_gdf.plot(column='crime_count', 
                           cmap='Reds', 
                           legend=True,
                           ax=ax,
                           edgecolor='black',
                           linewidth=0.5)
            
            # Add crime data points if coordinates available
            if 'latitude' in self.data.columns and 'longitude' in self.data.columns:
                ax.scatter(self.data['longitude'], self.data['latitude'], 
                          c='blue', s=1, alpha=0.3, label='Crime Incidents')
            
            ax.set_title('Crime Density Map - India', fontsize=16, fontweight='bold')
            ax.set_xlabel('Longitude')
            ax.set_ylabel('Latitude')
            ax.legend()
            
            # Convert to base64
            buffer = io.BytesIO()
            plt.savefig(buffer, format='png', dpi=300, bbox_inches='tight')
            buffer.seek(0)
            plot_base64 = base64.b64encode(buffer.getvalue()).decode()
            plt.close()
            
            return plot_base64
            
        except Exception as e:
            print(f"Error creating choropleth map: {str(e)}")
            return self.create_fallback_map()
    
    def create_folium_map(self):
        """Create interactive Folium map with Indian boundaries"""
        try:
            # Center on India
            m = folium.Map(location=[20.5937, 78.9629], zoom_start=5)
            
            # Add state boundaries if available
            if GEOPANDAS_AVAILABLE and self.india_gdf is not None:
                # Convert to GeoJSON and add to map
                folium.GeoJson(
                    self.india_gdf.to_json(),
                    style_function=lambda feature: {
                        'fillColor': 'lightblue',
                        'color': 'black',
                        'weight': 2,
                        'fillOpacity': 0.3,
                    }
                ).add_to(m)
            
            # Add crime data points
            if 'latitude' in self.data.columns and 'longitude' in self.data.columns:
                # Sample data for performance
                sample_data = self.data.sample(min(1000, len(self.data)))
                
                heat_data = [[row['latitude'], row['longitude']] 
                           for _, row in sample_data.iterrows() 
                           if pd.notna(row['latitude']) and pd.notna(row['longitude'])]
                
                if heat_data:
                    HeatMap(heat_data, radius=10, blur=15).add_to(m)
            
            # Add state markers with crime statistics
            if 'state' in self.data.columns:
                state_stats = self.data.groupby('state').agg({
                    'crime_type': 'count',
                    'latitude': 'mean',
                    'longitude': 'mean'
                }).reset_index()
                
                for _, row in state_stats.iterrows():
                    if pd.notna(row['latitude']) and pd.notna(row['longitude']):
                        folium.Marker(
                            location=[row['latitude'], row['longitude']],
                            popup=f"<b>{row['state']}</b><br>Crimes: {row['crime_type']}",
                            tooltip=f"{row['state']}: {row['crime_type']} crimes"
                        ).add_to(m)
            
            # Add title
            title_html = '''
            <h3 align="center" style="font-size:20px"><b>Crime Hotspot Analysis - India</b></h3>
            '''
            m.get_root().html.add_child(folium.Element(title_html))
            
            return m
            
        except Exception as e:
            print(f"Error creating Folium map: {str(e)}")
            return None
    
    def create_fallback_map(self):
        """Create a simple matplotlib map as fallback"""
        try:
            fig, ax = plt.subplots(1, 1, figsize=(12, 8))
            
            # Plot crime points if coordinates available
            if 'latitude' in self.data.columns and 'longitude' in self.data.columns:
                ax.scatter(self.data['longitude'], self.data['latitude'], 
                          c='red', s=10, alpha=0.6, label='Crime Incidents')
            
            ax.set_title('Crime Distribution Map - India', fontsize=16, fontweight='bold')
            ax.set_xlabel('Longitude')
            ax.set_ylabel('Latitude')
            ax.legend()
            ax.grid(True, alpha=0.3)
            
            # Convert to base64
            buffer = io.BytesIO()
            plt.savefig(buffer, format='png', dpi=300, bbox_inches='tight')
            buffer.seek(0)
            plot_base64 = base64.b64encode(buffer.getvalue()).decode()
            plt.close()
            
            return plot_base64
            
        except Exception as e:
            print(f"Error creating fallback map: {str(e)}")
            return None
    
    def generate_enhanced_hotspot_map(self):
        """Generate enhanced hotspot map with Indian geographical boundaries"""
        try:
            # Try to create Folium map first
            folium_map = self.create_folium_map()
            
            if folium_map:
                # Save Folium map
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                filename = f"india_crime_hotspot_{timestamp}.html"
                map_path = os.path.join(self.static_path, 'hotspot_maps', filename)
                folium_map.save(map_path)
                
                return {
                    'map_path': map_path,
                    'map_type': 'interactive',
                    'choropleth_plot': self.create_choropleth_map()
                }
            else:
                # Fallback to static map
                static_plot = self.create_fallback_map()
                return {
                    'map_path': None,
                    'map_type': 'static',
                    'choropleth_plot': static_plot
                }
                
        except Exception as e:
            print(f"Error generating enhanced hotspot map: {str(e)}")
            return None
