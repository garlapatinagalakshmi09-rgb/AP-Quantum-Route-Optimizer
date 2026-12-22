import React, { useMemo, useState } from "react";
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
  Activity,
  AlertTriangle,
  Bell,
  ChevronRight,
  CircleCheck,
  CloudSun,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Navigation,
  Package,
  Plus,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Truck,
  Users,
  X
} from "lucide-react";

const roles = [
  { id: "Admin", label: "Admin", detail: "System & access control", color: "#705cf6" },
  { id: "Operations", label: "Operations", detail: "Fleet & dispatch", color: "#d88b45" },
  { id: "Driver", label: "Driver", detail: "Trips & live location", color: "#2a9d80" },
  { id: "Customer", label: "Customer", detail: "Track shipments", color: "#4e87cf" }
];

const shipments = [
  { id: "QT-24891", customer: "Lakshmi Stores", route: "Vijayawada → Guntur", status: "In transit", eta: "42 min", progress: 68, driver: "Ravi Kumar" },
  { id: "QT-24887", customer: "GreenLeaf Foods", route: "Guntur → Amaravati", status: "Delayed", eta: "1 hr 18 min", progress: 41, driver: "Anita R." },
  { id: "QT-24882", customer: "Nova Retail", route: "Tenali → Vijayawada", status: "Delivered", eta: "Delivered", progress: 100, driver: "Sai Teja" },
  { id: "QT-24879", customer: "AP Medical Supply", route: "Eluru → Vijayawada", status: "Assigned", eta: "2 hr 05 min", progress: 18, driver: "Mahesh P." }
];

const mapStops = [
  { name: "Vijayawada", lat: 16.5062, lon: 80.6480 },
  { name: "Guntur", lat: 16.3067, lon: 80.4365 },
  { name: "Amaravati", lat: 16.5417, lon: 80.5150 },
  { name: "Tenali", lat: 16.2395, lon: 80.6493 }
];

const navByRole = {
  Admin: [
    ["Overview", LayoutDashboard], ["Shipments", Package], ["Fleet", Truck],
    ["Users", Users], ["Analytics", Activity], ["Settings", Settings]
  ],
  Operations: [
    ["Overview", LayoutDashboard], ["Shipments", Package], ["Fleet", Truck],
    ["Live map", MapPinned], ["Drivers", Users], ["Notifications", Bell]
  ],
  Driver: [
    ["My trips", Route], ["Live map", MapPinned], ["Shipments", Package],
    ["Notifications", Bell]
  ],
  Customer: [
    ["Track shipment", Package], ["My orders", Truck],
    ["Notifications", Bell]
  ]
};

function StatusPill({ status }) {
  const statusClass = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill ${statusClass}`}>{status}</span>;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [activeNav, setActiveNav] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const visibleShipments = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return shipments;
    return shipments.filter(item =>
      [item.id, item.customer, item.route, item.status, item.driver]
        .some(value => value.toLowerCase().includes(normalized))
    );
  }, [query]);

  function enterDemo() {
    setSession({ name: "Demo User", role: selectedRole });
    setActiveNav(navByRole[selectedRole][0][0]);
  }

  if (!session) {
    return (
      <main className="login-page">
        <section className="login-brand">
          <div className="brand-mark"><Navigation size={25} /></div>
          <div>
            <p className="brand-name">QLogix</p>
            <p>Quantum-aware logistics command</p>
          </div>
        </section>

        <section className="login-shell">
          <div className="login-copy">
            <p className="eyebrow">LOGISTICS OPERATIONS PLATFORM</p>
            <h1>Move every shipment with clarity.</h1>
            <p>One workspace for dispatch, fleet visibility, drivers, customers and route intelligence.</p>
            <div className="trust-row">
              <span><ShieldCheck size={16} /> Role-based access</span>
              <span><Activity size={16} /> Live operations</span>
            </div>
          </div>

          <div className="login-card">
            <p className="eyebrow">DEMO ACCESS</p>
            <h2>Choose your workspace</h2>
            <p className="muted">Preview role-specific navigation and dashboards.</p>
            <div className="role-grid">
              {roles.map(role => (
                <button
                  key={role.id}
                  type="button"
                  className={selectedRole === role.id ? "role-card selected" : "role-card"}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <i style={{ background: role.color }} />
                  <span>
                    <b>{role.label}</b>
                    <small>{role.detail}</small>
                  </span>
                  <ChevronRight size={17} />
                </button>
              ))}
            </div>
            <button type="button" className="login-button" onClick={enterDemo}>
              Enter {selectedRole} workspace
              <ChevronRight size={18} />
            </button>
            <p className="auth-note">Production login requires Auth0 configuration. Demo mode stores no credentials.</p>
          </div>
        </section>
      </main>
    );
  }

  const navigation = navByRole[session.role];

  return (
    <div className="app-shell">
      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <div className="sidebar-brand">
          <div className="brand-mark small"><Navigation size={20} /></div>
          <div><b>QLogix</b><small>Operations</small></div>
          <button type="button" className="close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {navigation.map(([label, Icon]) => (
            <button
              type="button"
              key={label}
              className={activeNav === label ? "side-link active" : "side-link"}
              onClick={() => { setActiveNav(label); setMenuOpen(false); }}
            >
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="help-card">
            <CircleCheck size={19} />
            <div><b>All systems normal</b><small>Last check 2 min ago</small></div>
          </div>
          <button type="button" className="sign-out" onClick={() => setSession(null)}>
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>

      {menuOpen && <button type="button" className="menu-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <button type="button" className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="global-search">
            <Search size={17} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search shipments, routes, drivers..." />
          </div>
          <button type="button" className="icon-button" aria-label="Notifications"><Bell size={19} /><i /></button>
          <div className="profile">
            <div className="avatar">{session.role.slice(0, 1)}</div>
            <div><b>Demo User</b><small>{session.role}</small></div>
          </div>
        </header>

        <div className="page">
          <section className="page-heading">
            <div>
              <p className="eyebrow">LIVE OPERATIONS</p>
              <h1>{session.role === "Customer" ? "Track your shipments" : session.role === "Driver" ? "Today’s trips" : "Operations overview"}</h1>
              <p>Tuesday, 22 December · Andhra Pradesh network</p>
            </div>
            {session.role !== "Customer" && (
              <button type="button" className="primary-button"><Plus size={17} /> New shipment</button>
            )}
          </section>

          <section className="metrics">
            <article><span className="metric-icon purple"><Package /></span><div><small>Active shipments</small><b>128</b><em>+12.5%</em></div></article>
            <article><span className="metric-icon orange"><Truck /></span><div><small>Fleet in service</small><b>42</b><em>86% utilized</em></div></article>
            <article><span className="metric-icon green"><CircleCheck /></span><div><small>On-time delivery</small><b>94.8%</b><em>+2.1%</em></div></article>
            <article><span className="metric-icon blue"><AlertTriangle /></span><div><small>Needs attention</small><b>7</b><em className="negative">3 delayed</em></div></article>
          </section>

          <section className="dashboard-grid">
            <article className="panel network-panel">
              <div className="panel-heading">
                <div><p className="eyebrow">LIVE NETWORK</p><h2>Fleet movement</h2></div>
                <span className="live-label"><i /> 42 vehicles live</span>
              </div>
              <MapContainer center={[16.25, 80.78]} zoom={8} className="operations-map" zoomControl={false}>
                <ZoomControl position="topright" />
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                <Polyline positions={mapStops.map(stop => [stop.lat, stop.lon])} pathOptions={{ color: "#705cf6", weight: 5, opacity: 0.8 }} />
                {mapStops.map(stop => (
                  <CircleMarker
                    key={stop.name}
                    center={[stop.lat, stop.lon]}
                    radius={7}
                    pathOptions={{ color: "#fff", fillColor: "#705cf6", fillOpacity: 1, weight: 3 }}
                  >
                    <Popup><b>{stop.name}</b><br />Active route hub</Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
              <div className="map-footer">
                <span><i className="legend route" /> Planned route</span>
                <span><i className="legend vehicle" /> Live vehicle</span>
                <button type="button">Open live map <ChevronRight size={15} /></button>
              </div>
            </article>

            <article className="panel alerts-panel">
              <div className="panel-heading"><div><p className="eyebrow">CONTROL CENTER</p><h2>Attention required</h2></div></div>
              <div className="alert-list">
                <div className="alert-item risk"><AlertTriangle /><div><b>Weather risk</b><p>Heavy rain near Guntur route corridor</p><small>10 min ago</small></div></div>
                <div className="alert-item"><Truck /><div><b>Vehicle QT-17 delayed</b><p>Traffic delay estimated at 24 minutes</p><small>18 min ago</small></div></div>
                <div className="alert-item"><CloudSun /><div><b>Weather watch</b><p>High winds reported in coastal region</p><small>31 min ago</small></div></div>
              </div>
            </article>
          </section>

          <section className="panel shipments-panel">
            <div className="panel-heading shipments-heading">
              <div><p className="eyebrow">SHIPMENTS</p><h2>Recent activity</h2></div>
              <button type="button" className="text-button">View all <ChevronRight size={15} /></button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Shipment</th><th>Customer</th><th>Route</th><th>Driver</th><th>Status</th><th>ETA</th><th></th></tr></thead>
                <tbody>
                  {visibleShipments.map(shipment => (
                    <tr key={shipment.id}>
                      <td><b>{shipment.id}</b></td>
                      <td>{shipment.customer}</td>
                      <td>{shipment.route}</td>
                      <td>{shipment.driver}</td>
                      <td><StatusPill status={shipment.status} /></td>
                      <td>{shipment.eta}</td>
                      <td><button type="button" className="row-action" aria-label={`Open ${shipment.id}`}><ChevronRight /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {visibleShipments.length === 0 && <p className="no-results">No shipments match “{query}”.</p>}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
