from flask import Flask, render_template, jsonify, request
import requests
import config

app = Flask(__name__)


def get_weather_data(city, units=None):
    """OpenWeatherMap se current weather fetch karo"""
    if units is None:
        units = config.UNITS

    params = {
        "q": city,
        "appid": config.WEATHER_API_KEY,
        "units": units,
    }
    try:
        resp = requests.get(f"{config.WEATHER_BASE_URL}/weather", params=params, timeout=10)
        resp.raise_for_status()
        return resp.json(), None
    except requests.exceptions.HTTPError as e:
        if resp.status_code == 404:
            return None, "City not found. Sahi city naam daalo."
        elif resp.status_code == 401:
            return None, "Invalid API key. config.py mein sahi key daalo."
        return None, f"API Error: {str(e)}"
    except requests.exceptions.ConnectionError:
        return None, "Internet connection nahi hai."
    except Exception as e:
        return None, f"Error: {str(e)}"


def get_forecast_data(city, units=None):
    """5-day / 3-hour forecast fetch karo"""
    if units is None:
        units = config.UNITS

    params = {
        "q": city,
        "appid": config.WEATHER_API_KEY,
        "units": units,
        "cnt": 40,  # 5 days × 8 readings
    }
    try:
        resp = requests.get(f"{config.WEATHER_BASE_URL}/forecast", params=params, timeout=10)
        resp.raise_for_status()
        return resp.json(), None
    except Exception as e:
        return None, str(e)


@app.route("/")
def index():
    return render_template("index.html", default_city=config.DEFAULT_CITY)


@app.route("/api/weather")
def api_weather():
    city = request.args.get("city", config.DEFAULT_CITY).strip()
    units = request.args.get("units", config.UNITS)

    if not city:
        return jsonify({"error": "City naam daalo"}), 400

    weather, err = get_weather_data(city, units)
    if err:
        return jsonify({"error": err}), 400

    forecast, _ = get_forecast_data(city, units)

    # Daily forecast nikalna (har din ki pehli reading)
    daily = {}
    if forecast:
        for item in forecast["list"]:
            date = item["dt_txt"].split(" ")[0]
            if date not in daily:
                daily[date] = item
        daily_list = list(daily.values())[:5]
    else:
        daily_list = []

    unit_symbol = "°C" if units == "metric" else "°F"
    wind_unit = "m/s" if units == "metric" else "mph"

    return jsonify({
        "city": weather["name"],
        "country": weather["sys"]["country"],
        "temp": round(weather["main"]["temp"]),
        "feels_like": round(weather["main"]["feels_like"]),
        "temp_min": round(weather["main"]["temp_min"]),
        "temp_max": round(weather["main"]["temp_max"]),
        "humidity": weather["main"]["humidity"],
        "pressure": weather["main"]["pressure"],
        "visibility": weather.get("visibility", 0) // 1000,
        "description": weather["weather"][0]["description"].title(),
        "icon": weather["weather"][0]["icon"],
        "wind_speed": weather["wind"]["speed"],
        "wind_deg": weather["wind"].get("deg", 0),
        "clouds": weather["clouds"]["all"],
        "sunrise": weather["sys"]["sunrise"],
        "sunset": weather["sys"]["sunset"],
        "timezone": weather["timezone"],
        "unit_symbol": unit_symbol,
        "wind_unit": wind_unit,
        "forecast": [
            {
                "date": item["dt_txt"].split(" ")[0],
                "temp_max": round(item["main"]["temp_max"]),
                "temp_min": round(item["main"]["temp_min"]),
                "description": item["weather"][0]["description"].title(),
                "icon": item["weather"][0]["icon"],
                "humidity": item["main"]["humidity"],
            }
            for item in daily_list
        ],
    })


if __name__ == "__main__":
    print("=" * 50)
    print("  🌤  Weather App Starting...")
    print(f"  🔑  API Key: {'SET ✓' if config.WEATHER_API_KEY != 'YOUR_API_KEY_HERE' else 'NOT SET ✗ — config.py mein key daalo!'}")
    print(f"  🌐  http://localhost:{config.PORT}")
    print("=" * 50)
    app.run(debug=config.DEBUG, port=config.PORT, host=config.HOST)
