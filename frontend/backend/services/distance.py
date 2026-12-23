import requests

OSRM_URL = "https://router.project-osrm.org/route/v1/driving"


def get_road_route(cities, city_coordinates):
    """
    Retrieve road distance, estimated duration and road geometry
    from the public OSRM routing service.
    """

    if len(cities) < 2:
        raise ValueError("At least two cities are required.")

    coordinates = []

    for city in cities:
        if city not in city_coordinates:
            raise ValueError(f"Unknown city: {city}")

        lat, lon = city_coordinates[city]
        coordinates.append(f"{lon},{lat}")

    coordinate_string = ";".join(coordinates)

    url = f"{OSRM_URL}/{coordinate_string}"

    try:
        response = requests.get(
            url,
            params={
                "overview": "full",
                "geometries": "geojson",
                "steps": "false"
            },
            timeout=25
        )

        response.raise_for_status()
        data = response.json()

        if data.get("code") != "Ok" or not data.get("routes"):
            raise RuntimeError("No road route was returned by OSRM.")

        route = data["routes"][0]

        geometry = route["geometry"]["coordinates"]

        # OSRM returns [longitude, latitude].
        # Leaflet expects [latitude, longitude].
        leaflet_coordinates = [
            [lat, lon] for lon, lat in geometry
        ]

        return {
            "distance_km": round(route["distance"] / 1000, 2),
            "duration_minutes": round(route["duration"] / 60, 2),
            "geometry": leaflet_coordinates,
            "source": "OSRM / OpenStreetMap",
            "status": "success"
        }

    except requests.RequestException as error:
        raise RuntimeError(
            f"Road routing service unavailable: {error}"
        )
