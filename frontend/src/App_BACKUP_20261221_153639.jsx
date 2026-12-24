import React, { useState } from "react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  ZoomControl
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
  RefreshCw
} from "lucide-react";

const API =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:5000/api";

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

  // REAL ROAD ROUTING DATA
  const [classicalRoad, setClassicalRoad] = useState(null);
  const [quantumRoad, setQuantumRoad] = useState(null);

  const [loading, setLoading] = useState(false);
  const [quantumLoading, setQuantumLoading] = useState(false);
  const [message, setMessage] = useState("");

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

    setSelected(old => {

      if (old.includes(name)) {
        return old.length > 2
          ? old.filter(city => city !== name)
          : old;
      }

      if (old.length >= 5) {
        setMessage("You can select a maximum of 5 cities.");
        return old;
      }

      setMessage("");
      return [...old, name];

    });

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
        error.message || "Could not connect to backend."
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
        error.message || "Weather service unavailable."
      );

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

  const classicalTime =
    result?.classical?.execution_time_ms;

  const quantumTime =
    quantumResult?.execution_time_ms;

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

          <span className="online">
            â— SYSTEM ONLINE
          </span>

        </header>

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
            <small>CLASSICAL DISTANCE</small>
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

            <div className="city-list">

              {cities.map(city => (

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

                  <span>
                    {selected.includes(city.name) ? "âœ“" : "+"}
                  </span>

                  {city.name}

                  <MapPin size={16} />

                </button>

              ))}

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
              disabled={loading || quantumLoading}
            >

              <CloudSun size={18} />
              CHECK WEATHER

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

              {/* CLASSICAL ROUTE */}

              {classicalCoordinates.length > 1 && (

                <Polyline
                  positions={
                    classicalRoad?.geometry?.length > 1
                      ? classicalRoad.geometry
                      : classicalCoordinates
                  }
                  pathOptions={{
                    color: "#762F43",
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
                    color: "#C58A98",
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
              Burgundy. Quantum route: Dusty Rose.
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
          >

            <CloudSun size={18} />
            CHECK WEATHER

          </button>

          {weather && (

            <div className="weather">

              <h3>{weather.city} Weather</h3>

              <p>
                Temperature: {weather.temperature_c} Â°C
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
                  Distance: <b>{classicalDistance} km</b>
                </p>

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
                  Executing QAOA circuit on Qiskit Aer.
                </p>

              </div>

            ) : quantumResult ? (

              <div className="quantum">

                <BrainCircuit size={42} />

                <h3>Quantum simulation completed</h3>

                <p>
                  Distance: <b>{quantumDistance} km</b>
                </p>

                <p>
                  Execution: <b>{quantumTime} ms</b>
                </p>

                <p>
                  Qubits: <b>{quantumResult.qubits}</b>
                </p>

                <p>
                  QAOA layers: <b>{quantumResult.layers}</b>
                </p>

                <p>
                  Circuit depth: <b>{quantumResult.circuit_depth}</b>
                </p>

                <p>
                  Iterations: <b>{quantumResult.iterations}</b>
                </p>

                <p>
                  Measurement shots: <b>{quantumResult.shots}</b>
                </p>

                <p className="map-note">
                  {quantumResult.method}
                </p>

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

            <p className="eyebrow">
              PERFORMANCE ANALYTICS
            </p>

            <h2>Classical vs Quantum comparison</h2>

            <div className="stats">

              <div className="stat">
                <Route />
                <small>CLASSICAL DISTANCE</small>
                <strong>{classicalDistance} km</strong>
              </div>

              <div className="stat">
                <BrainCircuit />
                <small>QUANTUM DISTANCE</small>
                <strong>{quantumDistance} km</strong>
              </div>

              <div className="stat">
                <Clock />
                <small>CLASSICAL TIME</small>
                <strong>{classicalTime} ms</strong>
              </div>

              <div className="stat">
                <Cpu />
                <small>QUANTUM TIME</small>
                <strong>{quantumTime} ms</strong>
              </div>

            </div>

            <h3>Quantum route</h3>

            <div className="route-list">

              {quantumRoute.map((city, index) => (

                <div key={`${city}-${index}`}>
                  {index + 1}. {city}
                </div>

              ))}

            </div>

            <p>
              Distance difference:
              <b>
                {" "}
                {Math.abs(
                  classicalDistance - quantumDistance
                ).toFixed(2)} km
              </b>
            </p>

            <p className="map-note">
              Experimental comparison between a classical
              exact-permutation solver and a QAOA-inspired
              quantum-circuit simulation. The simulator runs
              on classical hardware. No quantum advantage
              is established.
            </p>

          </section>

        )}

        <footer>
          AP QUANTUM ROUTE OPTIMIZER | DEVELOPMENT PROTOTYPE
        </footer>

      </main>

    </div>

  );

}
