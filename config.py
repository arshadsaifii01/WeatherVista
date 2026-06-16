# ============================================================
#   WEATHER APP - CONFIGURATION FILE
#   Yahan apni OpenWeatherMap API key daalo
# ============================================================

# Step 1: https://openweathermap.org/api par free account banao
# Step 2: API Keys section mein jaao aur apni key copy karo
# Step 3: Neeche WEATHER_API_KEY mein paste karo

WEATHER_API_KEY = "your API key here"  

# Base URL (change mat karna)
WEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5"

# Default city (optional - app start hone par yeh city load hogi)
DEFAULT_CITY = "Delhi"

# Temperature unit: "metric" = Celsius | "imperial" = Fahrenheit
UNITS = "metric"

# Flask server settings
DEBUG = True
PORT = 5000
HOST = "0.0.0.0"
