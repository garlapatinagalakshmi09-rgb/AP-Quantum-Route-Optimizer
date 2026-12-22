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
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signInError, setSignInError] = useState("");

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

  function submitDemoSignIn(event) {
    event.preventDefault();
    if (!signInEmail.trim() || !signInPassword.trim()) {
      setSignInError("Enter an email address and password to continue.");
      return;
    }
    setSignInError("");
    enterDemo();
  }

  if (!session) {
    return (
      <main className="login-page public-page" id="top">
        <div className="public-utility">
          <div className="public-container">
            <span>Independent logistics demonstration · Not an official government website</span>
            <nav aria-label="Utility navigation">
              <a href="#accessibility">Screen Reader Access</a>
              <a href="#accessibility">A- A A+</a>
              <a href="#top">English | తెలుగు</a>
            </nav>
          </div>
        </div>

        <header className="public-header">
          <div className="public-container public-header-inner">
            <a className="public-brand" href="#top" aria-label="AP Logistics Connect home">
              <span className="public-emblem ap-emblem">AP</span>
              <span><b>Andhra Pradesh Logistics Services</b><small>Transport & logistics information portal — Demonstration</small></span>
            </a>
            <button type="button" className="public-menu" aria-label="Open navigation"><Menu /></button>
            <nav className="public-nav" aria-label="Main navigation">
              <a className="active" href="#top">Home</a>
              <a href="#services">About</a>
              <a href="#request">Citizen/Business Services</a>
              <a href="#coverage">Network</a>
              <a href="#support">Notifications</a>
              <a href="#login">Sign in</a>
            </nav>
          </div>
        </header>

        <div className="public-department-bar">
          <div className="public-container">
            <span>Transport & Logistics Services</span>
            <a href="#support">Service information</a>
            <a href="#login">Portal login</a>
          </div>
        </div>

        <section className="public-hero">
          <div className="public-container">
            <nav className="breadcrumb" aria-label="Breadcrumb"><a href="#top">Home</a><span>/</span><b>Transport & Logistics</b></nav>
            <div className="public-hero-grid">
              <div className="public-hero-copy">
                <p className="public-overline">FREIGHT & LOGISTICS INFORMATION</p>
                <a className="research-badge" href="#quantum-research">
                  <ShieldCheck size={14} />
                  <span><b>Quantum research pilot</b><small>Route optimization research · simulated</small></span>
                </a>
                <h1>Transport and logistics services</h1>
                <p>Find information, submit service requests and track eligible consignments through a single public-services demonstration portal.</p>
                <div className="public-hero-actions">
                  <a href="#login">Portal sign in</a>
                  <a className="secondary" href="#request">Apply for service</a>
                </div>
              </div>
              <div className="business-steps">
                <p>QUICK SERVICES</p>
                <ol>
                  <li><span>1</span><div><b>Apply for service</b><small>Submit origin, destination and load details</small></div></li>
                  <li><span>2</span><div><b>Track application</b><small>View application or consignment status</small></div></li>
                  <li><span>3</span><div><b>Access notifications</b><small>View service notices and advisories</small></div></li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="track-strip" id="track">
          <div className="public-container track-inner">
            <div><p>TRACK A SHIPMENT</p><h2>Enter a tracking number</h2></div>
            <form onSubmit={event => event.preventDefault()}>
              <label htmlFor="tracking">Tracking number</label>
              <div><input id="tracking" placeholder="Example: QT-24891" /><button type="submit">Track <ChevronRight size={16} /></button></div>
            </form>
          </div>
        </section>

        <section className="public-section" id="services">
          <div className="public-container">
            <p className="public-section-label">Services</p>
            <h2>How can we help?</h2>
            <div className="public-service-grid">
              <a href="#track" className="public-service-card"><span><Package /></span><div><b>Track a shipment</b><p>Check status, route progress and estimated arrival.</p></div><ChevronRight /></a>
              <a href="#request" className="public-service-card"><span><Truck /></span><div><b>Request transport</b><p>Submit freight or field-service transport requirements.</p></div><ChevronRight /></a>
              <a href="#coverage" className="public-service-card"><span><MapPinned /></span><div><b>Coverage and routes</b><p>Find service locations and network availability.</p></div><ChevronRight /></a>
              <a href="#support" className="public-service-card"><span><Bell /></span><div><b>Alerts and support</b><p>View service notices, disruptions and contact options.</p></div><ChevronRight /></a>
            </div>
          </div>
        </section>

        <section className="coverage-section" id="coverage">
          <div className="public-container coverage-grid">
            <div><p className="public-section-label">Coverage</p><h2>Network information</h2><p>Explore service coverage across major Andhra Pradesh corridors.</p><a href="#request">View coverage map <ChevronRight size={16} /></a></div>
            <div className="coverage-list"><div><b>13</b><span>district service hubs</span></div><div><b>26</b><span>route corridors</span></div><div><b>6</b><span>operational regions</span></div></div>
          </div>
        </section>

        <section className="public-section request-section" id="request">
          <div className="public-container request-grid">
            <div><p className="public-section-label">Request a service</p><h2>Start a transport enquiry</h2><p>Provide basic information and a service team can assess the request.</p></div>
            <form onSubmit={event => event.preventDefault()}>
              <label>Service type<select><option>Freight transport</option><option>Field-service transport</option><option>Public outreach</option></select></label>
              <label>Origin<input placeholder="District or city" /></label>
              <label>Destination<input placeholder="District or city" /></label>
              <button type="submit">Continue <ChevronRight size={16} /></button>
            </form>
          </div>
        </section>

        <section className="public-section support-news" id="support">
          <div className="public-container three-column">
            <article><p className="public-section-label">Support</p><h2>Get help</h2><p>Contact support, find service notices or report a problem.</p><a href="#top">View help options</a></article>
            <article><p className="public-section-label">News</p><h2>Service updates</h2><p>Road advisories and service changes are published here.</p><a href="#top">View updates</a></article>
            <article><p className="public-section-label">Careers</p><h2>Work with us</h2><p>Explore operations, driver and support opportunities.</p><a href="#top">View opportunities</a></article>
          </div>
        </section>

        <section className="quantum-research" id="quantum-research">
          <div className="public-container quantum-research-inner">
            <div>
              <p className="public-section-label">Innovation research</p>
              <h2>Quantum-inspired route research</h2>
            </div>
            <p>
              This platform investigates QAOA and classical routing approaches.
              Current demonstrations run on classical hardware and do not establish
              quantum advantage.
            </p>
          </div>
        </section>

        <section className="public-login" id="login">
          <div className="public-container login-grid">
            <div><p className="public-section-label">Secure access</p><h2>Staff and customer sign in</h2><p>Choose a demonstration workspace. Production access requires authenticated accounts and role permissions.</p></div>
            <form className="public-signin-form" onSubmit={submitDemoSignIn}>
              <div className="public-role-list">
                {roles.map(role => (
                  <button type="button" key={role.id} className={selectedRole === role.id ? "public-role selected" : "public-role"} onClick={() => setSelectedRole(role.id)}>
                    <i style={{ background: role.color }} /><span><b>{role.label}</b><small>{role.detail}</small></span><ChevronRight />
                  </button>
                ))}
              </div>
              <label>Email address<input type="email" value={signInEmail} onChange={event => setSignInEmail(event.target.value)} placeholder="name@example.com" /></label>
              <label>Password<input type="password" value={signInPassword} onChange={event => setSignInPassword(event.target.value)} placeholder="Enter a demo password" /></label>
              {signInError && <p className="signin-error" role="alert">{signInError}</p>}
              <button type="submit" className="public-enter">Sign in to demo <ChevronRight /></button>
              <small className="demo-signin-note">Demo only: no credentials are sent or stored. Use any email and password.</small>
            </form>
          </div>
        </section>

        <footer className="public-footer">
          <div className="public-container"><b>AP Logistics Connect</b><p>This is an independent service demonstration, not an official government website.</p><nav><a href="#top">Privacy</a><a href="#top">Accessibility</a><a href="#top">Terms</a></nav></div>
        </footer>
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
