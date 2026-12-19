import requests
from backend.classical.route_solver import CITIES


def get_weather(city):

    if city not in CITIES:
        raise ValueError(f"Unknown city: {city}")

    lat, lon = CITIES[city]

    url = "https://api.open-meteo.com/v1/forecast"

    try:
        response = requests.get(
            url,
            params={
                "latitude": lat,
                "longitude": lon,
                "current": "temperature_2m,precipitation,wind_speed_10m",
                "timezone": "auto"
            },
            timeout=12
        )

        response.raise_for_status()

        data = response.json()
        current = data.get("current", {})

        if not current:
            raise ValueError("Weather information is currently unavailable.")

        return {
            "city": city,
            "temperature_c": current.get("temperature_2m"),
            "precipitation_mm": current.get("precipitation"),
            "wind_speed_kmh": current.get("wind_speed_10m"),
            "source": "Open-Meteo",
            "status": "success"
        }

    except requests.RequestException as error:
        raise RuntimeError(
            f"Unable to retrieve weather information: {error}"
        )