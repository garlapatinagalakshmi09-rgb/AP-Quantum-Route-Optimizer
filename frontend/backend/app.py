from flask import Flask, jsonify, request
from flask_cors import CORS
import os
import traceback

from backend.classical.route_solver import CITIES, optimize_classical
from backend.quantum.qaoa_solver import (
    get_quantum_status,
    run_qaoa
)
from backend.services.weather import get_weather


app = Flask(__name__)
cors_origins = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", "*").split(",")
    if origin.strip()
]
CORS(app, origins=cors_origins)


# ----------------------------------
# HOME
# ----------------------------------

@app.get("/")
def home():
    return jsonify({
        "message": "AP Quantum Route Optimizer API",
        "status": "running",
        "available_cities": len(CITIES)
    })


# ----------------------------------
# HEALTH CHECK
# ----------------------------------

@app.get("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "classical_engine": "ready",
        "quantum_engine": get_quantum_status()
    })


# ----------------------------------
# AVAILABLE CITIES
# ----------------------------------

@app.get("/api/cities")
def cities():
    return jsonify({
        "success": True,
        "total_cities": len(CITIES),
        "cities": [
            {
                "name": name,
                "latitude": point[0],
                "longitude": point[1]
            }
            for name, point in CITIES.items()
        ]
    })


# ----------------------------------
# CLASSICAL ROUTE OPTIMIZATION
# ----------------------------------

@app.post("/api/optimize")
def optimize():

    data = request.get_json(silent=True) or {}

    try:
        selected = data.get("cities", [])

        classical_result = optimize_classical(selected)

        return jsonify({
            "success": True,
            "classical": classical_result,
            "quantum": get_quantum_status()
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    except Exception as error:

        traceback.print_exc()

        return jsonify({
            "success": False,
            "error": "Classical optimization failed.",
            "details": str(error)
        }), 500


# ----------------------------------
# QUANTUM ROUTE OPTIMIZATION
# ----------------------------------

@app.post("/api/quantum")
def quantum_optimize():

    data = request.get_json(silent=True) or {}

    try:
        selected = data.get("cities", [])

        quantum_result = run_qaoa(
            selected,
            shots=1024,
            layers=2,
            restarts=2,
            max_iterations=60
        )

        return jsonify({
            "success": True,
            "quantum": quantum_result
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    except Exception as error:

        traceback.print_exc()

        return jsonify({
            "success": False,
            "error": "Quantum optimization failed.",
            "details": str(error)
        }), 500


# ----------------------------------
# WEATHER INTELLIGENCE
# ----------------------------------

@app.get("/api/weather")
def weather():

    city = request.args.get("city", "")

    try:
        weather_result = get_weather(city)

        return jsonify({
            "success": True,
            **weather_result
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    except RuntimeError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 502

    except Exception as error:

        traceback.print_exc()

        return jsonify({
            "success": False,
            "error": "Could not retrieve weather.",
            "details": str(error)
        }), 500


# ----------------------------------
# APPLICATION START
# ----------------------------------

from backend.services.distance import get_road_route

# ----------------------------------
# ROAD ROUTING API
# ----------------------------------

from backend.services.distance import get_road_route


@app.get("/api/road-route")
def road_route():

    city_names = request.args.get("cities", "")

    selected = [
        city.strip()
        for city in city_names.split(",")
        if city.strip()
    ]

    try:
        result = get_road_route(selected, CITIES)

        return jsonify({
            "success": True,
            "cities": selected,
            **result
        })

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    except RuntimeError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 502


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
