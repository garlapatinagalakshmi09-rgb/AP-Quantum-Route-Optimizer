import React, { useEffect, useRef, useState } from "react";

import {
  Circle,
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  ZoomControl,
  useMap
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

import {
  BrainCircuit,
  MapPin,
  Route,
  Zap,
  CloudSun,
  Activity,
  Cpu,
  Clock,
  RefreshCw,
  Search,
  X
} from "lucide-react";

const API =
  import.meta.env.VITE_API_URL ||
  "/api";

// 20 Andhra Pradesh cities

const cities = [
  { name: "Vijayawada", lat: 16.5062, lon: 80.6480 },
  { name: "Guntur", lat: 16.3067, lon: 80.4365 },
  { name: "Amaravati", lat: 16.5417, lon: 80.5150 },
  { name: "Tenali", lat: 16.2395, lon: 80.6493 },
  { name: "Machilipatnam", lat: 16.1809, lon: 81.1300 },
  { name: "Eluru", lat: 16.7107, lon: 81.0952 },
  { name: "Ongole", lat: 15.5057, lon: 80.0499 },
  { name: "Visakhapatnam", lat: 17.6868, lon: 83.2185 },
  { name: "Tirupati", lat: 13.6288, lon: 79.4192 },
  { name: "Nellore", lat: 14.4426, lon: 79.9865 },
  { name: "Kurnool", lat: 15.8281, lon: 78.0373 },
  { name: "Kadapa", lat: 14.4674, lon: 78.8241 },
  { name: "Anantapur", lat: 14.6819, lon: 77.6006 },
  { name: "Chittoor", lat: 13.2172, lon: 79.1003 },
  { name: "Rajahmundry", lat: 17.0005, lon: 81.8040 },
  { name: "Kakinada", lat: 16.9891, lon: 82.2475 },
  { name: "Srikakulam", lat: 18.2949, lon: 83.8938 },
  { name: "Vizianagaram", lat: 18.1067, lon: 83.3956 },
  { name: "Hindupur", lat: 13.8281, lon: 77.4914 },
  { name: "Proddatur", lat: 14.7502, lon: 78.5481 }
];

const INDIA_BOUNDS = [
  [6.5, 68.0],
  [37.5, 97.5]
];

const menuItems = [
  { name: "Dashboard", icon: Activity },
  { name: "Route Optimizer", icon: Route },
  { name: "Quantum Engine", icon: BrainCircuit },
  { name: "Weather Intelligence", icon: CloudSun }
];

function LivePositionMarker({ position, accuracy }) {
  const map = useMap();

  useEffect(() => {
    map.panTo(position, { animate: true, duration: 0.35 });
  }, [map, position[0], position[1]]);

  return (
    <>
      <Circle
        center={position}
        radius={accuracy}
        pathOptions={{
          color: "#6d5ce8",
          fillColor: "#6d5ce8",
          fillOpacity: 0.08,
          opacity: 0.3,
          weight: 1
        }}
      />
      <CircleMarker
        center={position}
        radius={8}
        pathOptions={{
          color: "#ffffff",
          fillColor: "#6d5ce8",
          fillOpacity: 1,
          weight: 3
        }}
      >
        <Popup>
          <strong>Your live location</strong>
          <br />
          Accuracy: about {Math.round(accuracy)} m
        </Popup>
      </CircleMarker>
    </>
  );
}

export default function App() {

  const [activePage, setActivePage] = useState("Dashboard");

  const [selected, setSelected] = useState([
    "Vijayawada",
    "Guntur",
    "Amaravati",
    "Tenali"
  ]);

  const [result, setResult] = useState(null);
  const [quantumResult, setQuantumResult] = useState(null);
  const [weather, setWeather] = useState(null);
  const [cityQuery, setCityQuery] = useState("");
  const [liveLocation, setLiveLocation] = useState(null);
  const [locationTracking, setLocationTracking] = useState(false);
  const [locationError, setLocationError] = useState("");
  const locationWatchId = useRef(null);

  // REAL ROAD ROUTING DATA
  const [classicalRoad, setClassicalRoad] = useState(null);
  const [quantumRoad, setQuantumRoad] = useState(null);

  const [loading, setLoading] = useState(false);
  const [quantumLoading, setQuantumLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [apiStatus, setApiStatus] = useState("checking");

  async function checkBackend(showChecking = true) {
    if (showChecking) {
      setApiStatus("checking");
    }

    try {
      const response = await fetch(`${API}/health`);
      const data = await response.json();

      if (!response.ok || data.status !== "healthy") {
        throw new Error(data.error || "Backend health check failed.");
      }

      setApiStatus("online");
    } catch {
      setApiStatus("offline");
    }
  }

  useEffect(() => {
    checkBackend();
    const healthCheck = window.setInterval(() => checkBackend(false), 15000);
    return () => window.clearInterval(healthCheck);
  }, []);

  useEffect(() => () => {
    if (locationWatchId.current !== null) {
      navigator.geolocation.clearWatch(locationWatchId.current);
    }
  }, []);

  function startLocationTracking() {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Live location is not supported by this browser.");
      return;
    }

    locationWatchId.current = navigator.geolocation.watchPosition(
      position => {
        setLiveLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          updatedAt: new Date().toLocaleTimeString()
        });
        setLocationTracking(true);
      },
      error => {
        const messages = {
          1: "Location permission was denied. Allow location access in your browser to use live tracking.",
          2: "Your location is currently unavailable. Check your device's location services.",
          3: "Location request timed out. Try starting tracking again."
        };
        setLocationError(messages[error.code] || "Could not read your current location.");
        setLocationTracking(false);
          if (locationWatchId.current !== null) {
            navigator.geolocation.clearWatch(locationWatchId.current);
          }
        locationWatchId.current = null;
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );
  }

  function stopLocationTracking() {
    if (locationWatchId.current !== null) {
      navigator.geolocation.clearWatch(locationWatchId.current);
      locationWatchId.current = null;
    }
    setLocationTracking(false);
  }

  function getRequestError(error, fallback) {
    if (error instanceof TypeError || error instanceof SyntaxError) {
      return "Cannot reach the Flask API. Start it from the project root with: python -m backend.app";
    }
    return error.message || fallback;
  }

  // NAVIGATION

  function navigateTo(page) {
    setActivePage(page);

    setTimeout(() => {
      const sectionIds = {
        Dashboard: "dashboard-section",
        "Route Optimizer": "route-section",
        "Quantum Engine": "quantum-section",
        "Weather Intelligence": "weather-section"
      };

      document
        .getElementById(sectionIds[page])
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

    }, 100);
  }

  // CITY SELECTION

  function toggleCity(name) {
    if (selected.includes(name)) {
      if (selected.length <= 2) {
        setMessage("Choose at least two cities for a route.");
        return;
      }
      setSelected(selected.filter(city => city !== name));
    } else {
      if (selected.length >= 5) {
        setMessage("You can select a maximum of 5 cities.");
        return;
      }
      setSelected([...selected, name]);
    }

    setMessage("");
    setResult(null);
    setQuantumResult(null);
    setWeather(null);
    setClassicalRoad(null);
    setQuantumRoad(null);
  }

  // CLASSICAL AND QUANTUM OPTIMIZATION

  async function optimize() {

    if (selected.length < 2 || selected.length > 5) {
      setMessage("Please select between 2 and 5 cities.");
      return;
    }

    setLoading(true);
    setQuantumLoading(false);
    setMessage("");

    setResult(null);
    setQuantumResult(null);
    setClassicalRoad(null);
    setQuantumRoad(null);

    try {

      const response = await fetch(`${API}/optimize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          cities: selected
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Classical optimization failed."
        );
      }

      if (!data.classical) {
        throw new Error("Classical route result is missing.");
      }

      setResult(data);

      // QUANTUM SIMULATION

      setQuantumLoading(true);

      const quantumResponse = await fetch(`${API}/quantum`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          cities: selected
        })
      });

      const quantumData = await quantumResponse.json();

      if (!quantumResponse.ok) {
        throw new Error(
          quantumData.details ||
          quantumData.error ||
          "Quantum optimization failed."
        );
      }

      if (!quantumData.quantum) {
        throw new Error("Quantum result is missing.");
      }

      setQuantumResult(quantumData.quantum);

      // FETCH REAL ROAD GEOMETRY FROM OSRM
      const classicalOrder = data.classical.route;
      const quantumOrder = quantumData.quantum.route;

      async function fetchRoadRoute(route) {
        if (!route || route.length < 2) {
          return null;
        }

        const roadResponse = await fetch(
          `${API}/road-route?cities=${encodeURIComponent(route.join(","))}`
        );

        const roadData = await roadResponse.json();

        if (!roadResponse.ok || !roadData.success) {
          throw new Error(
            roadData.error || "Road routing unavailable."
          );
        }

        return roadData;
      }

      const roadResults = await Promise.allSettled([
        fetchRoadRoute(classicalOrder),
        fetchRoadRoute(quantumOrder)
      ]);

      if (roadResults[0].status === "fulfilled") {
        setClassicalRoad(roadResults[0].value);
      }

      if (roadResults[1].status === "fulfilled") {
        setQuantumRoad(roadResults[1].value);
      }

      if (
        roadResults[0].status === "rejected" ||
        roadResults[1].status === "rejected"
      ) {
        console.warn("One or more OSRM routes could not be loaded.");
      }

    } catch (error) {

      setMessage(
        getRequestError(error, "Could not connect to backend.")
      );

    } finally {

      setLoading(false);
      setQuantumLoading(false);

    }
  }

  // WEATHER

  async function checkWeather() {

    setMessage("");
    setWeather(null);
    setWeatherLoading(true);

    try {

      const response = await fetch(
        `${API}/weather?city=${encodeURIComponent(selected[0])}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Weather unavailable."
        );
      }

      setWeather(data);

    } catch (error) {

      setMessage(
        getRequestError(error, "Weather service unavailable.")
      );

    } finally {
      setWeatherLoading(false);
    }
  }

  // ROUTE DATA

  const classicalRoute =
    result?.classical?.route || [];

  const quantumRoute =
    quantumResult?.route || [];

  function getCoordinates(route) {

    return route
      .map(name => {
        const city = cities.find(c => c.name === name);

        return city
          ? [city.lat, city.lon]
          : null;
      })
      .filter(Boolean);

  }

  const classicalCoordinates =
    getCoordinates(classicalRoute);

  const quantumCoordinates =
    getCoordinates(quantumRoute);

  const classicalDistance =
    classicalRoad?.distance_km ??
    result?.classical?.distance_km;

  const quantumDistance =
    quantumRoad?.distance_km ??
    quantumResult?.distance_km;

  const hasRoadComparison = Boolean(classicalRoad && quantumRoad);
  const comparisonClassicalDistance = hasRoadComparison
    ? classicalRoad.distance_km
    : result?.classical?.distance_km;
  const comparisonQuantumDistance = hasRoadComparison
    ? quantumRoad.distance_km
    : quantumResult?.distance_km;
  const comparisonDistanceLabel = hasRoadComparison
    ? "ROAD DISTANCE"
    : "SOLVER DISTANCE ESTIMATE";

  const classicalTime =
    result?.classical?.execution_time_ms;

  const quantumTime =
    quantumResult?.execution_time_ms;
  const nearestSelectedStop = liveLocation
    ? selected
        .map(name => {
          const city = cities.find(item => item.name === name);
          const radians = value => value * Math.PI / 180;
          const latitudeDifference = radians(city.lat - liveLocation.latitude);
          const longitudeDifference = radians(city.lon - liveLocation.longitude);
          const haversine =
            Math.sin(latitudeDifference / 2) ** 2 +
            Math.cos(radians(liveLocation.latitude)) *
              Math.cos(radians(city.lat)) *
              Math.sin(longitudeDifference / 2) ** 2;
          const distance = 6371 * 2 * Math.atan2(
            Math.sqrt(haversine),
            Math.sqrt(1 - haversine)
          );
          return { name, distance };
        })
        .sort((first, second) => first.distance - second.distance)[0]
    : null;
  const filteredCities = cities.filter(city =>
    city.name.toLowerCase().includes(cityQuery.trim().toLowerCase())
  );

  // MAP AND DASHBOARD

  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="logo">
          <BrainCircuit size={30} />
          Q-ROUTE AI
        </div>

        <p className="side-label">WORKSPACE</p>

        <nav className="workspace-nav">

          {menuItems.map(item => {

            const Icon = item.icon;

            return (
              <button
                key={item.name}
                type="button"
                className={
                  activePage === item.name
                    ? "nav active"
                    : "nav"
                }
                onClick={() => navigateTo(item.name)}
                aria-current={activePage === item.name ? "page" : undefined}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );

          })}

        </nav>

        <div className="side-bottom">
          SYSTEM DEVELOPMENT
          <br />
          Andhra Pradesh Network
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        {/* HEADER */}

        <header
          className="header"
          id="dashboard-section"
        >

          <div>

            <p className="eyebrow">
              ANDHRA PRADESH | LOGISTICS INTELLIGENCE
            </p>

            <h1>Quantum Route Optimizer</h1>

            <p className="subtitle">
              Intelligent route planning powered by
              classical and quantum computing research.
            </p>

          </div>

          <span className={`online backend-${apiStatus}`} role="status">
            <i />
            {apiStatus === "online"
              ? "BACKEND ONLINE"
              : apiStatus === "checking"
                ? "CONNECTING..."
                : "BACKEND OFFLINE"}
          </span>

        </header>

        {apiStatus === "offline" && (
          <div className="backend-alert" role="alert">
            <div>
              <strong>Backend connection unavailable</strong>
              <p>Start the Flask API from the project root:</p>
              <code>python -m backend.app</code>
            </div>
            <button type="button" onClick={checkBackend}>RETRY</button>
          </div>
        )}

        {/* DASHBOARD STATISTICS */}

        <section className="stats">

          <div className="stat">
            <MapPin />
            <small>AVAILABLE CITIES</small>
            <strong>{cities.length}</strong>
          </div>

          <div className="stat">
            <Route />
            <small>SELECTED STOPS</small>
            <strong>{selected.length}</strong>
          </div>

          <div className="stat">
            <Zap />
            <small>
              {classicalRoad
                ? "CLASSICAL ROAD DISTANCE"
                : result
                  ? "CLASSICAL DISTANCE ESTIMATE"
                  : "CLASSICAL DISTANCE"}
            </small>
            <strong>
              {classicalDistance != null
                ? `${classicalDistance} km`
                : "--"}
            </strong>
          </div>

          <div className="stat">
            <BrainCircuit />
            <small>QUANTUM ENGINE</small>
            <strong>
              {quantumResult
                ? "EXECUTED"
                : quantumLoading
                ? "RUNNING"
                : "READY"}
            </strong>
          </div>

        </section>

        {/* ROUTE OPTIMIZER */}

        <section
          className="grid"
          id="route-section"
        >

          <div className="panel">

            <p className="eyebrow">
              ROUTE CONFIGURATION
            </p>

            <h2>Select destinations</h2>

            <p className="subtitle">
              Choose 2 to 5 cities from Andhra Pradesh.
            </p>

            <div className="city-picker-meta">
              <span className="selection-count">
                <MapPin size={15} />
                {selected.length} of 5 stops selected
              </span>
              <span className="selection-hint">Minimum 2</span>
            </div>

            <div className="selected-cities" aria-label="Selected cities">
              {selected.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  className="selected-city"
                  onClick={() => toggleCity(name)}
                  aria-label={`Remove ${name} from route`}
                  title={`Remove ${name}`}
                  disabled={selected.length <= 2}
                >
                  <span>{index + 1}</span>
                  {name}
                  <X size={14} />
                </button>
              ))}
            </div>

            <label className="city-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                value={cityQuery}
                onChange={event => setCityQuery(event.target.value)}
                placeholder="Search Andhra Pradesh cities"
                aria-label="Search cities"
              />
              {cityQuery && (
                <button
                  type="button"
                  onClick={() => setCityQuery("")}
                  aria-label="Clear city search"
                >
                  <X size={15} />
                </button>
              )}
            </label>

            <div className="city-list">

              {filteredCities.map(city => (

                <button
                  key={city.name}
                  type="button"
                  className={
                    selected.includes(city.name)
                      ? "city chosen"
                      : "city"
                  }
                  onClick={() => toggleCity(city.name)}
                >

                  <span className="city-select-mark">
                    {selected.includes(city.name) ? "✓" : "+"}
                  </span>

                  {city.name}

                  <MapPin size={16} />

                </button>

              ))}

              {filteredCities.length === 0 && (
                <p className="empty-search">
                  No cities match “{cityQuery}”. Try another search.
                </p>
              )}

            </div>

            <button
              className="primary"
              onClick={optimize}
              disabled={loading || quantumLoading}
            >

              <Zap size={18} />

              {loading || quantumLoading
                ? "OPTIMIZING..."
                : "OPTIMIZE ROUTE"}

            </button>

            <button
              className="secondary"
              onClick={checkWeather}
              disabled={loading || quantumLoading || weatherLoading}
            >

              {weatherLoading
                ? <RefreshCw className="spin" size={18} />
                : <CloudSun size={18} />}
              {weatherLoading ? "LOADING WEATHER..." : "CHECK WEATHER"}

            </button>

            {(loading || quantumLoading) && (
              <p className="subtitle">
                Running classical and quantum optimization...
              </p>
            )}

            {message && (
              <p className="error">{message}</p>
            )}

          </div>

          {/* INDIA AND ANDHRA PRADESH MAP */}

          <div className="panel map-panel">

            <p className="eyebrow">
              GEOSPATIAL INTELLIGENCE
            </p>

            <h2>India & Andhra Pradesh Network</h2>

            <p className="subtitle">
              Interactive route visualization across Andhra Pradesh.
            </p>

            <div className="location-controls">
              <div>
                <span className={locationTracking ? "location-status active" : "location-status"}>
                  <i />
                  {locationTracking ? "LIVE LOCATION ON" : "LIVE LOCATION OFF"}
                </span>
                <p>Your location stays in this browser and is never sent to the API.</p>
              </div>
              <button
                type="button"
                className={locationTracking ? "location-button stop" : "location-button"}
                onClick={locationTracking ? stopLocationTracking : startLocationTracking}
              >
                <MapPin size={16} />
                {locationTracking ? "STOP TRACKING" : "TRACK MY LOCATION"}
              </button>
            </div>

            {locationError && (
              <p className="error location-error" role="alert">{locationError}</p>
            )}

            {liveLocation && (
              <div className="location-readout" role="status" aria-live="polite">
                <span>
                  <b>GPS accuracy</b>
                  +/- {Math.round(liveLocation.accuracy)} m
                </span>
                <span>
                  <b>Nearest selected stop</b>
                  {nearestSelectedStop.name} · {nearestSelectedStop.distance.toFixed(1)} km direct
                </span>
                <span>
                  <b>Last update</b>
                  {liveLocation.updatedAt}
                </span>
              </div>
            )}

            <MapContainer
              center={[16.5, 80.6]}
              zoom={7}
              minZoom={5}
              maxZoom={13}
              maxBounds={INDIA_BOUNDS}
              maxBoundsViscosity={1}
              className="map"
              scrollWheelZoom={true}
              zoomControl={false}
              worldCopyJump={false}
            >

              <ZoomControl position="topright" />

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                noWrap={true}
              />

              {liveLocation && (
                <LivePositionMarker
                  position={[liveLocation.latitude, liveLocation.longitude]}
                  accuracy={liveLocation.accuracy}
                />
              )}

              {/* CLASSICAL ROUTE */}

              {classicalCoordinates.length > 1 && (

                <Polyline
                  positions={
                    classicalRoad?.geometry?.length > 1
                      ? classicalRoad.geometry
                      : classicalCoordinates
                  }
                  pathOptions={{
                    color: "#6654dc",
                    weight: 5,
                    opacity: 0.95
                  }}
                />

              )}

              {/* QUANTUM ROUTE */}

              {quantumCoordinates.length > 1 && (

                <Polyline
                  positions={
                    quantumRoad?.geometry?.length > 1
                      ? quantumRoad.geometry
                      : quantumCoordinates
                  }
                  pathOptions={{
                    color: "#ef9b6b",
                    weight: 5,
                    opacity: 1,
                    dashArray: "10 8"
                  }}
                />

              )}

              {/* CITY MARKERS */}

              {cities.map(city => {

                const isSelected =
                  selected.includes(city.name);

                return (

                  <CircleMarker
                    key={city.name}
                    center={[city.lat, city.lon]}
                    radius={isSelected ? 8 : 5}
                    pathOptions={{
                      color: "#762F43",
                      fillColor: isSelected
                        ? "#762F43"
                        : "#C58A98",
                      fillOpacity: 0.9,
                      weight: 2
                    }}
                  >

                    <Popup>

                      <strong>{city.name}</strong>

                      <br />
                      Andhra Pradesh, India

                      <br />
                      Latitude: {city.lat}

                      <br />
                      Longitude: {city.lon}

                    </Popup>

                  </CircleMarker>

                );

              })}

            </MapContainer>

            <div className="qroute-map-legend">

              <span>
                <i className="legend-dot classical-dot"></i>
                Classical Route
              </span>

              <span>
                <i className="legend-dot quantum-dot"></i>
                Quantum Route
              </span>

              <span>
                <i className="legend-dot city-dot"></i>
                AP Cities
              </span>

            </div>

            <p className="map-note">
              India-only map navigation. Classical route:
              Violet. Quantum route: Amber.
              Road geometry and distance are provided by OSRM /
              OpenStreetMap when available.
              {classicalRoad && (
                <> Classical estimated driving time:
                  {" "}{classicalRoad.duration_minutes} minutes.</>
              )}
              {quantumRoad && (
                <> Quantum estimated driving time:
                  {" "}{quantumRoad.duration_minutes} minutes.</>
              )}
            </p>

          </div>

        </section>

        {/* WEATHER INTELLIGENCE */}

        <section
          className="panel weather-section"
          id="weather-section"
        >

          <p className="eyebrow">
            WEATHER INTELLIGENCE
          </p>

          <h2>Weather conditions</h2>

          <p className="subtitle">
            Weather information for your selected starting city:
            {" "}{selected[0]}.
          </p>

          <button
            className="secondary"
            onClick={checkWeather}
            disabled={weatherLoading}
          >

            {weatherLoading
              ? <RefreshCw className="spin" size={18} />
              : <CloudSun size={18} />}
            {weatherLoading ? "LOADING WEATHER..." : "CHECK WEATHER"}

          </button>

          {weather && (

            <div className="weather">

              <h3>{weather.city} Weather</h3>

              <p>
                Temperature: {weather.temperature_c} °C
              </p>

              <p>
                Wind: {weather.wind_speed_kmh} km/h
              </p>

              <p>
                Precipitation: {weather.precipitation_mm} mm
              </p>

            </div>

          )}

        </section>

        {/* CLASSICAL AND QUANTUM RESULTS */}

        <section className="grid bottom">

          {/* CLASSICAL */}

          <div className="panel">

            <p className="eyebrow">
              CLASSICAL OPTIMIZATION
            </p>

            <h2>Classical route</h2>

            {result ? (

              <>

                <div className="route-list">

                  {classicalRoute.map((city, i) => (

                    <div key={`${city}-${i}`}>
                      {i + 1}. {city}
                    </div>

                  ))}

                </div>

                <p>
                  {classicalRoad
                    ? "Driving distance (OSRM):"
                    : "Straight-line distance estimate:"}
                  {" "}<b>{classicalDistance} km</b>
                </p>

                {classicalRoad && (
                  <p>
                    Optimizer estimate:{" "}
                    <b>{result.classical.distance_km} km</b>
                  </p>
                )}

                <p>
                  Execution: <b>{classicalTime} ms</b>
                </p>

                <p>
                  Method: {result.classical.method}
                </p>

              </>

            ) : (

              <p className="subtitle">
                Run optimization to view results.
              </p>

            )}

          </div>

          {/* QUANTUM ENGINE */}

          <div
            className="panel"
            id="quantum-section"
          >

            <p className="eyebrow">
              QUANTUM COMPUTING
            </p>

            <h2>QAOA Quantum Engine</h2>

            {quantumLoading ? (

              <div className="quantum">

                <RefreshCw size={35} />

                <h3>Quantum simulation running...</h3>

                <p>
                  Simulating the QAOA statevector and optimizing circuit parameters.
                </p>

              </div>

             ) : quantumResult ? (
              <div className="quantum">

                <BrainCircuit size={42} />

                <h3>Quantum simulation completed</h3>

                <p>
                  {quantumRoad
                    ? "Driving distance (OSRM):"
                    : "Straight-line distance estimate:"}
                  {" "}<b>{quantumDistance} km</b>
                </p>
                {quantumRoad && (
                  <p>
                    Optimizer estimate:{" "}
                    <b>{quantumResult.distance_km} km</b>
                  </p>
                )}
                <p>Execution time: <b>{quantumTime} ms</b></p>
                <p>Qubits: <b>{quantumResult.qubits}</b></p>
                <p>QAOA layers: <b>{quantumResult.layers}</b></p>
                <p>Circuit depth: <b>{quantumResult.circuit_depth}</b></p>
                <p>Optimizer iterations: <b>{quantumResult.iterations}</b></p>
                <p>Measurement shots: <b>{quantumResult.shots}</b></p>

                <p>
                  Encoding: <b>{quantumResult.encoding || "One-hot encoding"}</b>
                </p>

                <p>
                  Direct valid measurement probability:
                  <b>
                    {(Number(quantumResult.valid_measurement_probability || 0) * 100).toFixed(2)}%
                  </b>
                </p>

                <p>
                  Repaired optimal solution probability:
                  <b>
                    {(Number(quantumResult.repaired_optimal_solution_probability || 0) * 100).toFixed(2)}%
                  </b>
                </p>

                <p>
                  Optimality gap:
                  <b>
                    {Number(quantumResult.optimality_gap_percent || 0).toFixed(2)}%
                  </b>
                </p>

                <p>
                  Decoding:
                  <b>{quantumResult.decoding_method || "Not available"}</b>
                </p>

                <p>
                  Solution source:
                  <b>{quantumResult.solution_source || "Not available"}</b>
                </p>

                <p className="map-note">{quantumResult.method}</p>
                <p className="map-note">{quantumResult.note}</p>

              </div>
            ) : (

              <div className="quantum">

                <BrainCircuit size={42} />

                <h3>Quantum engine ready</h3>

                <p>
                  Select cities and click Optimize Route
                  to execute the quantum simulation.
                </p>

              </div>

            )}

          </div>

        </section>

        {/* PERFORMANCE ANALYTICS */}

        {result && quantumResult && (

          <section className="panel comparison">

            <p className="eyebrow">PERFORMANCE ANALYTICS</p>

            <h2>Classical vs Quantum Comparison</h2>

            <div className="stats">

              <div className="stat">
                <Route />
                <small>CLASSICAL {comparisonDistanceLabel}</small>
                <strong>{comparisonClassicalDistance} km</strong>
              </div>

              <div className="stat">
                <BrainCircuit />
                <small>QAOA {comparisonDistanceLabel}</small>
                <strong>{comparisonQuantumDistance} km</strong>
              </div>

              <div className="stat">
                <Clock />
                <small>CLASSICAL EXECUTION</small>
                <strong>{classicalTime} ms</strong>
              </div>

              <div className="stat">
                <Cpu />
                <small>QAOA SIMULATION TIME</small>
                <strong>{quantumTime} ms</strong>
              </div>

              <div className="stat">
                <BrainCircuit />
                <small>QUBITS USED</small>
                <strong>{quantumResult.qubits}</strong>
              </div>

              <div className="stat">
                <Route />
                <small>OPTIMALITY GAP</small>
                <strong>
                  {Number(quantumResult.optimality_gap_percent || 0).toFixed(2)}%
                </strong>
              </div>

            </div>

            <h3>QAOA Optimized Route</h3>

            <div className="route-list">
              {quantumRoute.map((city, index) => (
                <div key={`${city}-${index}`}>
                  {index + 1}. {city}
                </div>
              ))}
            </div>

            <h3>Solution Quality</h3>

            <p>
              Direct valid measurement probability:
              <b>
                {(Number(quantumResult.valid_measurement_probability || 0) * 100).toFixed(2)}%
              </b>
            </p>

            <p>
              Repaired optimal solution probability:
              <b>
                {(Number(quantumResult.repaired_optimal_solution_probability || 0) * 100).toFixed(2)}%
              </b>
            </p>

            <p>
              Distance difference:
              <b>
                {Math.abs(
                  Number(comparisonClassicalDistance || 0) -
                  Number(comparisonQuantumDistance || 0)
                ).toFixed(2)} km
              </b>
            </p>

            <p className="map-note">
              Road distances come from OSRM when both routes are available.
              Otherwise, comparison uses the solvers' straight-line estimates.
              The classical solver uses exact permutation search.
              The QAOA-inspired solver uses one-hot penalty encoding,
              simulated statevector evolution, and classical Hungarian
              assignment for constraint-aware post-processing when needed.
              Both simulations run on classical hardware.
              Quantum advantage has not been established.
            </p>

          </section>

        )}

        <footer>
          AP QUANTUM ROUTE OPTIMIZER | DEVELOPMENT PROTOTYPE
        </footer>

      </main>

      <nav className="mobile-nav" aria-label="Main navigation">
        {menuItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              type="button"
              className={activePage === item.name ? "mobile-nav-item active" : "mobile-nav-item"}
              onClick={() => navigateTo(item.name)}
              aria-current={activePage === item.name ? "page" : undefined}
              aria-label={item.name}
            >
              <Icon size={19} />
              <span>{item.name === "Route Optimizer" ? "Routes" : item.name === "Weather Intelligence" ? "Weather" : item.name === "Quantum Engine" ? "Quantum" : item.name}</span>
            </button>
          );
        })}
      </nav>

    </div>

  );

}
