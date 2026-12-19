from itertools import permutations
from math import radians, sin, cos, sqrt, atan2
from time import perf_counter

# Andhra Pradesh city coordinates
CITIES = {
    "Vijayawada": (16.5062, 80.6480),
    "Guntur": (16.3067, 80.4365),
    "Amaravati": (16.5417, 80.5150),
    "Tenali": (16.2395, 80.6493),
    "Machilipatnam": (16.1809, 81.1300),
    "Eluru": (16.7107, 81.0952),
    "Ongole": (15.5057, 80.0499),
    "Visakhapatnam": (17.6868, 83.2185),
    "Tirupati": (13.6288, 79.4192),
    "Nellore": (14.4426, 79.9865),
    "Kurnool": (15.8281, 78.0373),
    "Kadapa": (14.4674, 78.8241),
    "Anantapur": (14.6819, 77.6006),
    "Chittoor": (13.2172, 79.1003),
    "Rajahmundry": (17.0005, 81.8040),
    "Kakinada": (16.9891, 82.2475),
    "Srikakulam": (18.2949, 83.8938),
    "Vizianagaram": (18.1067, 83.3956),
    "Hindupur": (13.8281, 77.4914),
    "Proddatur": (14.7502, 78.5481)
}


def distance(a, b):
    lat1, lon1 = CITIES[a]
    lat2, lon2 = CITIES[b]

    radius = 6371

    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)

    value = (
        sin(dlat / 2) ** 2
        + cos(radians(lat1))
        * cos(radians(lat2))
        * sin(dlon / 2) ** 2
    )

    return 2 * radius * atan2(
        sqrt(value),
        sqrt(1 - value)
    )


def optimize_classical(selected):

    if not isinstance(selected, list) or not 2 <= len(selected) <= 5:
        raise ValueError("Select between 2 and 5 cities.")

    if len(set(selected)) != len(selected):
        raise ValueError("Duplicate cities are not allowed.")

    for city in selected:
        if city not in CITIES:
            raise ValueError(f"Unknown city: {city}")

    start = perf_counter()

    first = selected[0]

    best_route = None
    best_distance = float("inf")

    for order in permutations(selected[1:]):

        route = [first, *order]

        total = sum(
            distance(route[i], route[i + 1])
            for i in range(len(route) - 1)
        )

        if total < best_distance:
            best_distance = total
            best_route = route

    elapsed = (perf_counter() - start) * 1000

    return {
        "route": best_route,
        "distance_km": round(best_distance, 2),
        "execution_time_ms": round(elapsed, 3),
        "method": "Exact permutation search",
        "cities_count": len(selected)
    }