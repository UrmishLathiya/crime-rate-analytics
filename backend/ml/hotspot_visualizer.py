import pandas as pd
import numpy as np
import folium
from folium.plugins import HeatMap
import os
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class HotspotVisualizer:
    def __init__(self, dataset_path, static_path):
        self.dataset_path = dataset_path
        self.static_path = static_path
        self.data = None
        
        # Ensure static directories exist
        os.makedirs(os.path.join(static_path, 'hotspot_maps'), exist_ok=True)
        
        # Load data
        self.load_data()
        
    def load_data(self):
        """Load and preprocess the crime data"""
        try:
            self.data = pd.read_csv(self.dataset_path)
            print(f"Data loaded successfully: {len(self.data)} records")
            
        except Exception as e:
            print(f"Error loading data: {str(e)}")
            raise
    
    def prepare_location_data(self):
        """Prepare location data for mapping"""
        try:
            # Check for coordinate columns
            lat_cols = ['latitude', 'lat', 'Latitude', 'LAT']
            lon_cols = ['longitude', 'lon', 'lng', 'Longitude', 'LON', 'LNG']
            
            lat_col = None
            lon_col = None
            
            for col in lat_cols:
                if col in self.data.columns:
                    lat_col = col
                    break
            
            for col in lon_cols:
                if col in self.data.columns:
                    lon_col = col
                    break
            
            if lat_col and lon_col:
                # Use actual coordinates
                location_data = self.data[[lat_col, lon_col]].copy()
                location_data.columns = ['latitude', 'longitude']
                
                # Remove invalid coordinates
                location_data = location_data.dropna()
                location_data = location_data[
                    (location_data['latitude'].between(-90, 90)) &
                    (location_data['longitude'].between(-180, 180))
                ]
                
                print(f"Using actual coordinates: {len(location_data)} valid locations")
                
            else:
                # Generate synthetic coordinates based on districts
                print("No coordinate columns found. Generating synthetic coordinates...")
                location_data = self.generate_synthetic_coordinates()
            
            return location_data
            
        except Exception as e:
            print(f"Error preparing location data: {str(e)}")
            raise
    
    def generate_synthetic_coordinates(self):
        """Generate synthetic coordinates for districts"""
        try:
            # Default center (you can adjust based on your city/region)
            center_lat = 40.7128  # New York City as default
            center_lon = -74.0060
            
            # Get unique districts
            districts = self.data['district'].unique()
            
            # Generate coordinates for each district
            district_coords = {}
            np.random.seed(42)  # For reproducible results
            
            for i, district in enumerate(districts):
                # Create a grid-like distribution around the center
                angle = (i / len(districts)) * 2 * np.pi
                radius = 0.1 + (i % 3) * 0.05  # Vary radius
                
                district_lat = center_lat + radius * np.cos(angle)
                district_lon = center_lon + radius * np.sin(angle)
                
                district_coords[district] = (district_lat, district_lon)
            
            # Create location data for each crime record
            location_data = []
            
            for _, row in self.data.iterrows():
                district = row['district']
                base_lat, base_lon = district_coords[district]
                
                # Add small random variation within district
                lat_variation = np.random.normal(0, 0.01)
                lon_variation = np.random.normal(0, 0.01)
                
                location_data.append({
                    'latitude': base_lat + lat_variation,
                    'longitude': base_lon + lon_variation
                })
            
            location_df = pd.DataFrame(location_data)
            print(f"Generated synthetic coordinates for {len(location_df)} records")
            
            return location_df
            
        except Exception as e:
            print(f"Error generating synthetic coordinates: {str(e)}")
            raise
    
    def create_base_map(self, location_data):
        """Create base Folium map"""
        try:
            # Calculate map center
            center_lat = location_data['latitude'].mean()
            center_lon = location_data['longitude'].mean()
            
            # Create map
            m = folium.Map(
                location=[center_lat, center_lon],
                zoom_start=11,
                tiles='OpenStreetMap'
            )
            
            return m
            
        except Exception as e:
            print(f"Error creating base map: {str(e)}")
            raise
    
    def add_heatmap_layer(self, map_obj, location_data):
        """Add heatmap layer to the map"""
        try:
            # Prepare heat data
            heat_data = [[row['latitude'], row['longitude']] for _, row in location_data.iterrows()]
            
            # Add heatmap
            HeatMap(
                heat_data,
                min_opacity=0.2,
                max_zoom=18,
                radius=15,
                blur=10,
                gradient={
                    0.2: 'blue',
                    0.4: 'lime',
                    0.6: 'orange',
                    0.8: 'red',
                    1.0: 'darkred'
                }
            ).add_to(map_obj)
            
            return map_obj
            
        except Exception as e:
            print(f"Error adding heatmap layer: {str(e)}")
            raise
    
    def add_district_markers(self, map_obj, location_data):
        """Add district markers with crime statistics"""
        try:
            # Calculate district statistics
            district_stats = {}
            
            for district in self.data['district'].unique():
                district_data = self.data[self.data['district'] == district]
                district_locations = location_data[
                    self.data['district'] == district
                ].reset_index(drop=True)
                
                if len(district_locations) > 0:
                    center_lat = district_locations['latitude'].mean()
                    center_lon = district_locations['longitude'].mean()
                    
                    crime_count = len(district_data)
                    crime_types = district_data['crime_type'].nunique() if 'crime_type' in district_data.columns else 0
                    
                    district_stats[district] = {
                        'lat': center_lat,
                        'lon': center_lon,
                        'crime_count': crime_count,
                        'crime_types': crime_types
                    }
            
            # Add markers
            for district, stats in district_stats.items():
                # Determine marker color based on crime count
                if stats['crime_count'] > np.percentile([s['crime_count'] for s in district_stats.values()], 75):
                    color = 'red'
                elif stats['crime_count'] > np.percentile([s['crime_count'] for s in district_stats.values()], 50):
                    color = 'orange'
                else:
                    color = 'green'
                
                # Create popup text
                popup_text = f"""
                <b>{district}</b><br>
                Total Crimes: {stats['crime_count']}<br>
                Crime Types: {stats['crime_types']}<br>
                Risk Level: {'High' if color == 'red' else 'Medium' if color == 'orange' else 'Low'}
                """
                
                folium.Marker(
                    location=[stats['lat'], stats['lon']],
                    popup=folium.Popup(popup_text, max_width=200),
                    tooltip=f"{district}: {stats['crime_count']} crimes",
                    icon=folium.Icon(color=color, icon='info-sign')
                ).add_to(map_obj)
            
            return map_obj
            
        except Exception as e:
            print(f"Error adding district markers: {str(e)}")
            raise
    
    def add_legend(self, map_obj):
        """Add legend to the map"""
        try:
            legend_html = '''
            <div style="position: fixed; 
                        bottom: 50px; left: 50px; width: 150px; height: 90px; 
                        background-color: white; border:2px solid grey; z-index:9999; 
                        font-size:14px; padding: 10px">
            <p><b>Crime Hotspot Map</b></p>
            <p><i class="fa fa-circle" style="color:red"></i> High Risk</p>
            <p><i class="fa fa-circle" style="color:orange"></i> Medium Risk</p>
            <p><i class="fa fa-circle" style="color:green"></i> Low Risk</p>
            </div>
            '''
            
            map_obj.get_root().html.add_child(folium.Element(legend_html))
            
            return map_obj
            
        except Exception as e:
            print(f"Error adding legend: {str(e)}")
            return map_obj

    def generate_hotspot_map(self):
        """Generate complete hotspot map"""
        try:
            # Prepare location data
            location_data = self.prepare_location_data()

            if len(location_data) == 0:
                raise ValueError("No valid location data found")

            # Create base map
            map_obj = self.create_base_map(location_data)

            # Add heatmap layer
            map_obj = self.add_heatmap_layer(map_obj, location_data)

            # Add district markers
            map_obj = self.add_district_markers(map_obj, location_data)

            # Add legend
            map_obj = self.add_legend(map_obj)

            # Add title
            title_html = '''
            <h3 align="center" style="font-size:20px"><b>Crime Hotspot Analysis</b></h3>
            '''
            map_obj.get_root().html.add_child(folium.Element(title_html))

            # Save map
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"crime_hotspot_map_{timestamp}.html"
            map_path = os.path.join(self.static_path, 'hotspot_maps', filename)

            map_obj.save(map_path)

            print(f"Hotspot map generated: {map_path}")

            return map_path

        except Exception as e:
            print(f"Error generating hotspot map: {str(e)}")
            raise

    def get_district_statistics(self):
        """Get crime statistics by district"""
        try:
            district_stats = []

            for district in self.data['district'].unique():
                district_data = self.data[self.data['district'] == district]

                stats = {
                    'district': district,
                    'total_crimes': len(district_data),
                    'unique_crime_types': district_data['crime_type'].nunique() if 'crime_type' in district_data.columns else 0
                }

                # Add crime type breakdown if available
                if 'crime_type' in district_data.columns:
                    crime_type_counts = district_data['crime_type'].value_counts().head(3)
                    stats['top_crime_types'] = crime_type_counts.to_dict()

                district_stats.append(stats)

            # Sort by total crimes
            district_stats.sort(key=lambda x: x['total_crimes'], reverse=True)

            return district_stats

        except Exception as e:
            print(f"Error getting district statistics: {str(e)}")
            return []
