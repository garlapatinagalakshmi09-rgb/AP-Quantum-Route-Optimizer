import React, { useEffect, useMemo, useState } from "react";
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

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE = configuredApiUrl ||
  (window.location.hostname.endsWith("github.io")
    ? "https://ap-quantum-route-optimizer-org8.vercel.app/api"
    : "/api");

const apTelanganaPlanningCities = [
  "Vijayawada", "Guntur", "Amaravati", "Tenali", "Machilipatnam",
  "Eluru", "Ongole", "Visakhapatnam", "Tirupati", "Nellore",
  "Kurnool", "Kadapa", "Anantapur", "Rajahmundry", "Kakinada",
  "Srikakulam", "Vizianagaram", "Tiruvuru", "Nandyal", "Chittoor",
  "Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam",
  "Nalgonda", "Mahbubnagar", "Sangareddy", "Adilabad", "Siddipet",
  "Anakapalli", "Rayachoti", "Paderu", "Bapatla", "Amalapuram",
  "Narasaraopet", "Puttaparthi", "Parvathipuram", "Bhimavaram",
  "Hanamkonda", "Jagtial", "Jangaon", "Bhupalpally", "Gadwal",
  "Kamareddy", "Kothagudem", "Mancherial", "Medak", "Shamirpet",
  "Mulugu", "Nagarkurnool", "Narayanpet", "Nirmal", "Peddapalli",
  "Sircilla", "Shamshabad", "Suryapet", "Vikarabad", "Wanaparthy",
  "Yadadri"
];

const quantumDemoCityCoordinates = {
  Vijayawada: [16.5062, 80.6480],
  Guntur: [16.3067, 80.4365],
  Amaravati: [16.5417, 80.5150],
  Tenali: [16.2395, 80.6493],
  Machilipatnam: [16.1875, 81.1389],
  Eluru: [16.7107, 81.0952],
  Ongole: [15.5057, 80.0499],
  Visakhapatnam: [17.6868, 83.2185],
  Tirupati: [13.6288, 79.4192],
  Nellore: [14.4426, 79.9865],
  Kurnool: [15.8281, 78.0373],
  Kadapa: [14.4673, 78.8242],
  Anantapur: [14.6819, 77.6006],
  Rajahmundry: [16.9947, 81.7800],
  Kakinada: [16.9891, 82.2475],
  Srikakulam: [18.2949, 83.8938],
  Vizianagaram: [18.1067, 83.3956],
  Tiruvuru: [16.9067, 80.5817],
  Nandyal: [15.4786, 78.4836],
  Chittoor: [13.2172, 79.1003],
  Hyderabad: [17.3850, 78.4867],
  Warangal: [17.9784, 79.5941],
  Karimnagar: [18.4386, 79.1288],
  Nizamabad: [18.6725, 78.0941],
  Khammam: [17.2473, 80.1514],
  Nalgonda: [17.0575, 79.2674],
  Mahbubnagar: [16.7488, 77.9850],
  Sangareddy: [17.6193, 78.0820],
  Adilabad: [19.6641, 78.5320],
  Siddipet: [18.1048, 78.8521],
  Anakapalli: [17.6913, 83.0039],
  Rayachoti: [14.0500, 78.7500],
  Paderu: [18.0833, 82.6667],
  Bapatla: [15.9048, 80.4673],
  Amalapuram: [16.5787, 82.0062],
  Narasaraopet: [16.2350, 80.0499],
  Puttaparthi: [14.1646, 77.8117],
  Parvathipuram: [18.7833, 83.4167],
  Bhimavaram: [16.5449, 81.5212],
  Hanamkonda: [18.0077, 79.5570],
  Jagtial: [18.7880, 78.9120],
  Jangaon: [17.7260, 79.1520],
  Bhupalpally: [18.4325, 79.8640],
  Gadwal: [16.2347, 77.7990],
  Kamareddy: [18.3218, 78.3416],
  Kothagudem: [17.5546, 80.6281],
  Mancherial: [18.8739, 79.4590],
  Medak: [18.0463, 78.2634],
  Shamirpet: [17.5746, 78.5750],
  Mulugu: [18.1896, 79.9360],
  Nagarkurnool: [16.4809, 78.3115],
  Narayanpet: [16.7490, 77.4950],
  Nirmal: [19.0963, 78.3489],
  Peddapalli: [18.6167, 79.3833],
  Sircilla: [18.3833, 78.8167],
  Shamshabad: [17.2403, 78.4291],
  Suryapet: [17.1396, 79.6210],
  Vikarabad: [17.3373, 77.9044],
  Wanaparthy: [16.3670, 78.0620],
  Yadadri: [17.5150, 78.8900]
};

const indiaPlanningLocations = [
  ["Andhra Pradesh","Visakhapatnam",17.6868,83.2185],["Andhra Pradesh","Vijayawada",16.5062,80.6480],["Andhra Pradesh","Tirupati",13.6288,79.4192],["Andhra Pradesh","Guntur",16.3067,80.4365],
  ["Arunachal Pradesh","Itanagar",27.0844,93.6053],["Arunachal Pradesh","Naharlagun",27.1031,93.6952],
  ["Assam","Guwahati",26.1445,91.7362],["Assam","Silchar",24.8333,92.7789],["Assam","Dibrugarh",27.4728,94.9120],
  ["Bihar","Patna",25.5941,85.1376],["Bihar","Gaya",24.7914,85.0002],["Bihar","Muzaffarpur",26.1209,85.3647],
  ["Chhattisgarh","Raipur",21.2514,81.6296],["Chhattisgarh","Bilaspur",22.0797,82.1409],["Chhattisgarh","Korba",22.3595,82.7501],
  ["Goa","Panaji",15.4909,73.8278],["Goa","Margao",15.2738,73.9580],
  ["Gujarat","Ahmedabad",23.0225,72.5714],["Gujarat","Surat",21.1702,72.8311],["Gujarat","Vadodara",22.3072,73.1812],["Gujarat","Rajkot",22.3039,70.8022],
  ["Haryana","Gurugram",28.4595,77.0266],["Haryana","Faridabad",28.4089,77.3178],["Haryana","Ambala",30.3782,76.7767],
  ["Himachal Pradesh","Shimla",31.1048,77.1734],["Himachal Pradesh","Manali",32.2396,77.1887],["Himachal Pradesh","Dharamshala",32.2190,76.3234],
  ["Jharkhand","Ranchi",23.3441,85.3096],["Jharkhand","Jamshedpur",22.8046,86.2029],["Jharkhand","Dhanbad",23.7957,86.4304],
  ["Karnataka","Bengaluru",12.9716,77.5946],["Karnataka","Mysuru",12.2958,76.6394],["Karnataka","Mangaluru",12.9141,74.8560],["Karnataka","Hubballi",15.3647,75.1240],
  ["Kerala","Thiruvananthapuram",8.5241,76.9366],["Kerala","Kochi",9.9312,76.2673],["Kerala","Kozhikode",11.2588,75.7804],
  ["Madhya Pradesh","Bhopal",23.2599,77.4126],["Madhya Pradesh","Indore",22.7196,75.8577],["Madhya Pradesh","Gwalior",26.2183,78.1828],["Madhya Pradesh","Jabalpur",23.1815,79.9864],
  ["Maharashtra","Mumbai",19.0760,72.8777],["Maharashtra","Pune",18.5204,73.8567],["Maharashtra","Nagpur",21.1458,79.0882],["Maharashtra","Nashik",19.9975,73.7898],
  ["Manipur","Imphal",24.8170,93.9368],
  ["Meghalaya","Shillong",25.5788,91.8933],
  ["Mizoram","Aizawl",23.7271,92.7176],
  ["Nagaland","Kohima",25.6751,94.1086],["Nagaland","Dimapur",25.9048,93.7266],
  ["Odisha","Bhubaneswar",20.2961,85.8245],["Odisha","Cuttack",20.4625,85.8830],["Odisha","Rourkela",22.2604,84.8536],
  ["Punjab","Chandigarh",30.7333,76.7794],["Punjab","Amritsar",31.6340,74.8723],["Punjab","Ludhiana",30.9010,75.8573],
  ["Rajasthan","Jaipur",26.9124,75.7873],["Rajasthan","Jodhpur",26.2389,73.0243],["Rajasthan","Udaipur",24.5854,73.7125],["Rajasthan","Kota",25.2138,75.8648],
  ["Sikkim","Gangtok",27.3389,88.6065],
  ["Tamil Nadu","Chennai",13.0827,80.2707],["Tamil Nadu","Coimbatore",11.0168,76.9558],["Tamil Nadu","Madurai",9.9252,78.1198],["Tamil Nadu","Tiruchirappalli",10.7905,78.7047],
  ["Telangana","Hyderabad",17.3850,78.4867],["Telangana","Warangal",17.9784,79.5941],["Telangana","Karimnagar",18.4386,79.1288],
  ["Tripura","Agartala",23.8315,91.2868],
  ["Uttar Pradesh","Lucknow",26.8467,80.9462],["Uttar Pradesh","Kanpur",26.4499,80.3319],["Uttar Pradesh","Varanasi",25.3176,82.9739],["Uttar Pradesh","Noida",28.5355,77.3910],
  ["Uttarakhand","Dehradun",30.3165,78.0322],["Uttarakhand","Haridwar",29.9457,78.1642],
  ["West Bengal","Kolkata",22.5726,88.3639],["West Bengal","Siliguri",26.7271,88.3953],["West Bengal","Durgapur",23.5204,87.3119],
  ["Andaman and Nicobar Islands","Port Blair",11.6234,92.7265],
  ["Chandigarh","Chandigarh",30.7333,76.7794],
  ["Dadra and Nagar Haveli and Daman and Diu","Daman",20.3974,72.8328],
  ["Delhi","New Delhi",28.6139,77.2090],["Delhi","Dwarka",28.5921,77.0460],
  ["Jammu and Kashmir","Srinagar",34.0837,74.7973],["Jammu and Kashmir","Jammu",32.7266,74.8570],
  ["Ladakh","Leh",34.1526,77.5770],["Ladakh","Kargil",34.5539,76.1349],
  ["Lakshadweep","Kavaratti",10.5593,72.6358],
  ["Puducherry","Puducherry",11.9416,79.8083]
];

const indiaPlanningLocationCoordinates = Object.fromEntries(
  indiaPlanningLocations.map(([, city, lat, lon]) => [city, [lat, lon]])
);
const indiaPlanningStates = [...new Set(indiaPlanningLocations.map(([state]) => state))].sort();
const quantumDemoCities = [...new Set([...apTelanganaPlanningCities, ...indiaPlanningLocations.map(([, city]) => city)])];
let livePlanningLocationCoordinates = {};

function haversineDistance(first, second) {
  const [lat1, lon1] = quantumDemoCityCoordinates[first] || indiaPlanningLocationCoordinates[first] || livePlanningLocationCoordinates[first];
  const [lat2, lon2] = quantumDemoCityCoordinates[second] || indiaPlanningLocationCoordinates[second] || livePlanningLocationCoordinates[second];
  const toRadians = degrees => degrees * Math.PI / 180;
  const earthRadiusKm = 6371;
  const latitudeDistance = toRadians(lat2 - lat1);
  const longitudeDistance = toRadians(lon2 - lon1);
  const a = Math.sin(latitudeDistance / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(longitudeDistance / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(a));
}

function runBrowserRouteFallback(cities) {
  const permutations = items => {
    if (items.length <= 1) return [items];
    return items.flatMap((item, index) =>
      permutations([...items.slice(0, index), ...items.slice(index + 1)])
        .map(rest => [item, ...rest])
    );
  };
  const [start, ...remaining] = cities;
  let bestRoute = null;
  let bestDistance = Infinity;
  for (const order of permutations(remaining)) {
    const route = [start, ...order];
    const distance = route.slice(1).reduce((total, city, index) =>
      total + haversineDistance(route[index], city), 0);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestRoute = route;
    }
  }
  const classicalRoute = [start];
  const classicalRemaining = [...remaining];
  while (classicalRemaining.length) {
    const current = classicalRoute[classicalRoute.length - 1];
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    classicalRemaining.forEach((city,index) => {
      const distance = haversineDistance(current, city);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    classicalRoute.push(classicalRemaining.splice(nearestIndex, 1)[0]);
  }
  const classicalDistance = classicalRoute.slice(1).reduce((total, city, index) =>
    total + haversineDistance(classicalRoute[index], city), 0);
  const averageSpeedKmh = 55;
  const fuelEfficiencyKmPerLitre = 7;
  const fuelPricePerLitre = 105;
  const comparison = route => {
    const distance = route.slice(1).reduce((total, city, index) =>
      total + haversineDistance(route[index], city), 0);
    return {
      distance_km: Number(distance.toFixed(2)),
      time_hours: Number((distance / averageSpeedKmh).toFixed(2)),
      fuel_litres: Number((distance / fuelEfficiencyKmPerLitre).toFixed(2)),
      estimated_cost: Number(((distance / fuelEfficiencyKmPerLitre) * fuelPricePerLitre).toFixed(2))
    };
  };
  return {
    route: bestRoute,
    distance_km: Number(bestDistance.toFixed(2)),
    valid_measurement_probability: 1,
    method: "Browser planning fallback (exact route benchmark)",
    classical_route: classicalRoute,
    classical_metrics: comparison(classicalRoute),
    planned_metrics: comparison(bestRoute)
  };
}

const logisticsQuantumUseCases = [
  {
    id: "UC038",
    title: "UC038 — Last-mile delivery",
    problem: "Routing fleets across dynamic demand, traffic and time windows is combinatorially hard and costly when done sub-optimally.",
    approach: "Quantum and quantum-inspired solvers evaluate route combinations together. QAOA and hybrid methods can be used to find a practical best route.",
    impact: "Lower fuel, time and emissions for delivery and field-service fleets.",
    applies: "E-commerce; postal/courier; field services; municipal collection."
  },
  {
    id: "UC039",
    title: "UC039 — Port optimisation",
    problem: "Berth allocation, yard stacking and crane scheduling are interlocking optimisation problems affecting throughput.",
    approach: "Quantum optimisation coordinates berth, crane and yard schedules. This can reduce waiting time and improve port throughput.",
    impact: "Higher capacity and competitiveness for Andhra Pradesh ports including Visakhapatnam, Krishnapatnam, Gangavaram and Machilipatnam.",
    applies: "Ports; maritime board; export logistics."
  },
  {
    id: "UC040",
    title: "UC040 — Warehouse optimisation",
    problem: "Placing inventory and planning picking paths to minimise handling is a large combinatorial challenge.",
    approach: "Quantum optimisation determines slotting and picking sequences; quantum-inspired demand forecasting can help place stock.",
    impact: "Faster fulfilment and lower warehouse operating cost.",
    applies: "Retail & e-commerce DCs; 3PLs; manufacturing stores."
  },
  {
    id: "UC041",
    title: "UC041 — Air cargo",
    problem: "Loading unit-load devices to maximise payload while keeping centre of gravity optimal is hard, safety-critical and traditionally manual.",
    approach: "Quantum annealing and hybrid solvers optimise container selection and placement to improve load factors and balance.",
    impact: "Potential fuel savings and faster, more consistent load planning.",
    applies: "Airports; cargo airlines; freight forwarders."
  },
  {
    id: "UC042",
    title: "UC042 — Rail freight",
    problem: "Scheduling freight rakes, paths and yard movements across a congested network is a vast scheduling problem.",
    approach: "Quantum optimisation improves rake allocation, path selection and yard sequencing under network capacity constraints.",
    impact: "Higher freight throughput and reduced detention/idle time.",
    applies: "Railways; mineral & industrial freight; ports hinterland."
  },
  {
    id: "UC043",
    title: "UC043 — Multimodal planning",
    problem: "Coordinating road, rail, port and air flows for industrial corridors requires joint optimisation across modes.",
    approach: "Hybrid quantum optimisation and quantum-inspired demand forecasting plan capacity and routes across road, rail and port modes.",
    impact: "Lower logistics cost and stronger industrial corridor competitiveness.",
    applies: "Industrial corridors; infrastructure planning; exporters."
  },
  {
    id: "UC044",
    title: "UC044 — Supply-chain resilience",
    problem: "Designing resilient supply networks under disruption such as pandemics, geopolitics and climate is a complex multi-objective problem.",
    approach: "Quantum optimisation evaluates facility locations, sourcing options and inventory buffers for cost-resilience trade-offs.",
    impact: "More robust supply chains that continue operating during floods, conflict or other disruptions.",
    applies: "Manufacturing; FMCG; pharma; strategic stockpiles."
  }
];

const decisionSupportProfiles = {
  UC038: { workloadLabel: "Delivery stops", constraintsLabel: "Time windows / vehicle limits", classical: "Route-first heuristic", quantum: "QAOA / quantum-inspired routing", metric: "route cost", classicalFactor: 0.018, quantumFactor: 0.012, potentialGain: 7 },
  UC039: { workloadLabel: "Ships / berths", constraintsLabel: "Crane and tide constraints", classical: "Priority / constraint scheduling", quantum: "QAOA / annealing-style scheduling", metric: "waiting time", classicalFactor: 0.022, quantumFactor: 0.013, potentialGain: 10 },
  UC040: { workloadLabel: "Inventory locations", constraintsLabel: "Capacity / product-family constraints", classical: "ABC slotting and shortest-pick heuristic", quantum: "Quantum-inspired slotting / assignment", metric: "handling effort", classicalFactor: 0.016, quantumFactor: 0.011, potentialGain: 8 },
  UC041: { workloadLabel: "Cargo units", constraintsLabel: "Weight / balance constraints", classical: "Greedy load planning", quantum: "Hybrid QAOA / annealing load assignment", metric: "load balance cost", classicalFactor: 0.02, quantumFactor: 0.012, potentialGain: 6 },
  UC042: { workloadLabel: "Rakes / freight jobs", constraintsLabel: "Track and yard constraints", classical: "Dispatch-priority scheduling", quantum: "Quantum-inspired scheduling", metric: "detention time", classicalFactor: 0.024, quantumFactor: 0.014, potentialGain: 9 },
  UC043: { workloadLabel: "Corridor movements", constraintsLabel: "Mode / capacity constraints", classical: "Sequential mode planning", quantum: "Hybrid multimodal optimisation", metric: "corridor cost", classicalFactor: 0.026, quantumFactor: 0.015, potentialGain: 11 },
  UC044: { workloadLabel: "Supply nodes", constraintsLabel: "Disruption / inventory constraints", classical: "Scenario ranking and MILP", quantum: "Quantum-inspired robust network design", metric: "resilience cost", classicalFactor: 0.03, quantumFactor: 0.017, potentialGain: 12 }
};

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
    ["Users", Users], ["Analytics", Activity], ["Quantum operations", Activity], ["Settings", Settings]
  ],
  Operations: [
    ["Overview", LayoutDashboard], ["Shipments", Package], ["Fleet", Truck],
    ["Live map", MapPinned], ["Quantum operations", Activity], ["Drivers", Users], ["Notifications", Bell]
  ],
  Driver: [
    ["Overview", LayoutDashboard], ["My trips", Route], ["Live map", MapPinned], ["Shipments", Package],
    ["Quantum operations", Activity], ["Notifications", Bell]
  ],
  Customer: [
    ["Overview", LayoutDashboard], ["Track shipment", Package], ["My orders", Truck],
    ["Quantum operations", Activity], ["Notifications", Bell]
  ]
};

function QuantumOperationsWorkspace() {
  const [selectedUseCase, setSelectedUseCase] = useState(logisticsQuantumUseCases[0].id);
  const [frameworkStatus, setFrameworkStatus] = useState(null);
  const [selectedCities, setSelectedCities] = useState(["Vijayawada", "Guntur", "Amaravati"]);
  const [citySearch, setCitySearch] = useState("");
  const [cityPickerOpen, setCityPickerOpen] = useState(true);
  const [cityState, setCityState] = useState("All India");
  const [stateCitiesLive, setStateCitiesLive] = useState([]);
  const [stateCitiesLoading, setStateCitiesLoading] = useState(false);
  const [stateCitiesSource, setStateCitiesSource] = useState("");
  const [runResult, setRunResult] = useState(null);
  const [liveRouteGeometry, setLiveRouteGeometry] = useState(null);
  const [liveRouteStatus, setLiveRouteStatus] = useState("");
  const [liveWeather, setLiveWeather] = useState(null);
  const [runError, setRunError] = useState("");
  const [running, setRunning] = useState(false);
  const [decisionWorkload, setDecisionWorkload] = useState(100);
  const [decisionConstraints, setDecisionConstraints] = useState(20);
  const [decisionResult, setDecisionResult] = useState(null);
  const useCase = logisticsQuantumUseCases.find(item => item.id === selectedUseCase) || logisticsQuantumUseCases[0];
  const decisionProfile = decisionSupportProfiles[selectedUseCase] || decisionSupportProfiles.UC038;
  const citySuggestions = useMemo(() => {
    const query = citySearch.trim().toLowerCase();
    const localStateCities = cityState === "All India"
      ? quantumDemoCities
      : indiaPlanningLocations.filter(([state]) => state === cityState).map(([, city]) => city);
    const availableCities = cityState === "All India"
      ? localStateCities
      : [...new Set([...(stateCitiesLive.length ? stateCitiesLive : localStateCities)])];
    return availableCities
      .filter(city => !selectedCities.includes(city))
      .filter(city => !query || city.toLowerCase().includes(query));
  }, [citySearch, selectedCities, cityState, stateCitiesLive]);

  useEffect(() => {
    if (cityState === "All India") {
      setStateCitiesLive([]);
      setStateCitiesSource("");
      setStateCitiesLoading(false);
      return;
    }

    const controller = new AbortController();
    setStateCitiesLoading(true);
    setStateCitiesSource("");
    setStateCitiesLive([]);
    const escapedState = cityState.replaceAll('"', '\\"');
    const query = `[out:json][timeout:25];area["boundary"="administrative"]["admin_level"="4"]["name"="${escapedState}"]->.a;(node(area.a)["place"~"city|town"](area.a);way(area.a)["place"~"city|town"](area.a);relation(area.a)["place"~"city|town"](area.a););out center;`;
    fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal
    })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("City list unavailable")))
      .then(data => {
        const cities = (data.elements || [])
          .map(element => {
            const name = element.tags?.["name:en"] || element.tags?.name;
            const lat = element.lat || element.center?.lat;
            const lon = element.lon || element.center?.lon;
            return name && lat && lon ? { name: name.trim(), lat, lon } : null;
          })
          .filter(Boolean)
          .filter((city, index, all) => all.findIndex(item => item.name.toLowerCase() === city.name.toLowerCase()) === index)
          .sort((a, b) => a.name.localeCompare(b.name));
        if (!cities.length) throw new Error("No OSM cities found");
        cities.forEach(city => {
          livePlanningLocationCoordinates[city.name] = [city.lat, city.lon];
        });
        setStateCitiesLive(cities.map(city => city.name));
        setStateCitiesSource(`${cities.length} cities/towns from OpenStreetMap`);
      })
      .catch(() => setStateCitiesSource("Planning city list"))
      .finally(() => setStateCitiesLoading(false));

    return () => controller.abort();
  }, [cityState]);

  useEffect(() => {
    if (!API_BASE) {
      setFrameworkStatus(null);
      return;
    }
    fetch(`${API_BASE}/health`)
      .then(response => response.ok ? response.json() : Promise.reject(new Error("API health check failed")))
      .then(data => setFrameworkStatus(data.quantum_engine))
      .catch(() => setFrameworkStatus(null));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.open-meteo.com/v1/forecast?latitude=16.5062&longitude=80.6480&current=temperature_2m,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FKolkata", { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Weather unavailable")))
      .then(data => setLiveWeather(data.current))
      .catch(() => setLiveWeather(null));
    return () => controller.abort();
  }, []);

  const fetchLiveRoadRoute = async route => {
    const points = route.map(city => quantumDemoCityCoordinates[city] || indiaPlanningLocationCoordinates[city] || livePlanningLocationCoordinates[city]).filter(Boolean);
    if (points.length < 2) return;
    setLiveRouteStatus("Loading live road route...");
    try {
      const coordinates = points.map(([lat, lon]) => `${lon},${lat}`).join(";");
      const response = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`);
      const data = await response.json();
      if (!response.ok || data.code !== "Ok" || !data.routes?.[0]) throw new Error("Road route unavailable");
      setLiveRouteGeometry(data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]));
      setLiveRouteStatus(`Live public road route · ${(data.routes[0].distance / 1000).toFixed(1)} km`);
    } catch (error) {
      setLiveRouteGeometry(null);
      setLiveRouteStatus("Public road routing unavailable; showing planning line.");
    }
  };

  const addCity = city => {
    setSelectedCities(current => {
      if (current.includes(city) || current.length >= 6) return current;
      return [...current, city];
    });
    setCitySearch("");
    setCityPickerOpen(false);
  };

  const removeCity = city => {
    setSelectedCities(current => current.filter(item => item !== city));
  };

  const runQuantumDemo = async () => {
    setRunError("");
    setRunResult(null);
    setLiveRouteGeometry(null);
    setLiveRouteStatus("");
    if (selectedCities.length < 2 || selectedCities.length > 6) {
      setRunError("Select between 2 and 6 cities.");
      return;
    }

    setRunning(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 120000);
    try {
      if (API_BASE) {
        const response = await fetch(`${API_BASE}/quantum`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cities: selectedCities }),
          signal: controller.signal
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || "Quantum execution failed");
        const fallback = runBrowserRouteFallback(selectedCities);
        setRunResult({
          ...data.quantum,
          classical_route: fallback.classical_route,
          classical_metrics: fallback.classical_metrics,
          planned_metrics: fallback.planned_metrics
        });
        fetchLiveRoadRoute(data.quantum.route || fallback.route);
      } else {
        const fallback = runBrowserRouteFallback(selectedCities);
        setRunResult(fallback);
        fetchLiveRoadRoute(fallback.route);
      }
    } catch (error) {
      const fallback = runBrowserRouteFallback(selectedCities);
      setRunResult(fallback);
      fetchLiveRoadRoute(fallback.route);
    } finally {
      window.clearTimeout(timeoutId);
      setRunning(false);
    }
  };

  const runDecisionComparison = () => {
    const workload = Math.max(1, Number(decisionWorkload) || 1);
    const constraints = Math.max(0, Number(decisionConstraints) || 0);
    const complexity = workload * (1 + constraints / 100);
    const classicalEstimate = Math.max(0.1, complexity * decisionProfile.classicalFactor);
    const quantumEstimate = Math.max(0.1, complexity * decisionProfile.quantumFactor);
    const classicalCost = Math.max(1, complexity * 0.82);
    const quantumCost = classicalCost * (1 - decisionProfile.potentialGain / 100);
    setDecisionResult({
      classicalEstimate: classicalEstimate.toFixed(2),
      quantumEstimate: quantumEstimate.toFixed(2),
      classicalCost: classicalCost.toFixed(2),
      quantumCost: quantumCost.toFixed(2),
      potentialCostReduction: (((classicalCost - quantumCost) / classicalCost) * 100).toFixed(1)
    });
  };

  return (
    <div className="quantum-console">
      <section className="console-heading quantum-console-heading">
        <div>
          <p className="console-breadcrumb">AP Logistics / Quantum operations</p>
          <h1>Quantum operations</h1>
          <p>Planning and optimisation use cases for Andhra Pradesh logistics. Route demonstrations use Qiskit QAOA simulation with NumPy and SciPy parameter optimisation.</p>
        </div>
        <span className="quantum-demo-badge">Research / planning</span>
      </section>

      <section className="quantum-use-summary">
        <article><span>Use-case catalogue</span><b>{logisticsQuantumUseCases.length}</b><small>UC038–UC044</small></article>
        <article><span>Priority domain</span><b>Logistics</b><small>Routing, scheduling and network design</small></article>
        <article><span>Execution status</span><b>{frameworkStatus ? "Qiskit available" : "Planning mode"}</b><small>{frameworkStatus?.simulator || "Live operational API not connected"}</small></article>
      </section>

      <section className="quantum-offline-note" aria-label="Offline quantum planning availability">
        <b>Planning coverage: {indiaPlanningStates.length} states / UTs and {quantumDemoCities.length} curated planning locations</b>
        <p>This is curated static planning coverage, not every locality. Public road routing and weather may update live; traffic, congestion and government fleet records require authenticated sources. Real-time government operations require connected road, traffic, port, rail and weather APIs.</p>
        {liveWeather ? (
          <small>Vijayawada public weather · {liveWeather.temperature_2m}°C · precipitation {liveWeather.precipitation} mm · wind {liveWeather.wind_speed_10m} km/h</small>
        ) : (
          <small>Vijayawada public weather unavailable</small>
        )}
      </section>

      <section className="quantum-framework-panel" aria-label="Quantum framework stack">
        <div>
          <b>Quantum optimisation frameworks</b>
          <span>Python · Qiskit {frameworkStatus?.version || ""} · NumPy · SciPy · Flask API</span>
        </div>
        <div className="quantum-framework-items">
          <span>Algorithm: QAOA</span>
          <span>Circuit &amp; state simulation: Qiskit Statevector</span>
          <span>Parameter optimisation: SciPy COBYLA</span>
        </div>
      </section>

      {selectedUseCase === "UC038" && <section className="quantum-runner">
        <div className="quantum-runner-heading">
          <div><b>UC038 — Run route optimisation demo</b><span>Select 2–6 planning cities; the first selected city is fixed as the start.</span></div>
          <button type="button" className="console-primary" onClick={runQuantumDemo} disabled={running}>
          {running ? "Running..." : "Run optimisation demo"}
          </button>
        </div>
        <div className="quantum-city-picker">
          <div className="quantum-selected-cities" aria-label="Selected planning cities">
            {selectedCities.map((city, index) => (
              <span className={`quantum-city-chip ${index === 0 ? "start" : ""}`} key={city}>
                {index === 0 && <small>Start</small>}
                <b>{city}</b>
                <button type="button" onClick={() => removeCity(city)} aria-label={`Remove ${city}`}>
                  <X />
                </button>
              </span>
            ))}
            {selectedCities.length === 0 && <small className="quantum-no-cities">No cities selected</small>}
          </div>
          <div className="quantum-city-search-wrap">
            <div className="quantum-location-controls">
              <select value={cityState} onChange={event => setCityState(event.target.value)} aria-label="Filter planning cities by state">
                <option>All India</option>
                {indiaPlanningStates.map(state => <option key={state}>{state}</option>)}
              </select>
              <div className="quantum-city-search-input">
                <Search />
                <input
                  type="search"
                  value={citySearch}
                  onChange={event => setCitySearch(event.target.value)}
                  placeholder={selectedCities.length >= 6 ? "Maximum of 6 cities reached" : "Search planning cities"}
                  disabled={selectedCities.length >= 6}
                  aria-label="Search planning cities"
                />
              </div>
            </div>
            <button type="button" className="quantum-city-options-toggle" onClick={() => setCityPickerOpen(current => !current)}>
              {cityPickerOpen ? "Hide city options" : "Show city options"}
            </button>
            {cityState !== "All India" && (
              <div className="quantum-city-list-status">
                {stateCitiesLoading ? "Loading all available cities/towns..." : stateCitiesSource}
              </div>
            )}
            {cityPickerOpen && (
              <div className="quantum-city-suggestions">
                {citySuggestions.length > 0 ? citySuggestions.map(city => (
                  <button type="button" key={city} onMouseDown={event => event.preventDefault()} onClick={() => addCity(city)}>
                    <Plus />
                    {city}
                  </button>
                )) : <span>No matching cities available</span>}
              </div>
            )}
          </div>
          <div className="quantum-city-picker-meta">
            <span>{selectedCities.length} of 6 selected</span>
            {selectedCities.length > 0 && (
              <button type="button" onClick={() => setSelectedCities([])}>Clear all</button>
            )}
          </div>
        </div>
        {runError && <p className="quantum-run-error">{runError}</p>}
        {runResult && (
          <div className="quantum-run-result">
            <div><span>Qiskit route</span><b>{runResult.route.join(" → ")}</b></div>
            <div><span>Distance</span><b>{runResult.distance_km} km</b></div>
            <div><span>Valid measurements</span><b>{(runResult.valid_measurement_probability * 100).toFixed(2)}%</b></div>
            <div><span>Method</span><b>{runResult.method}</b></div>
          </div>
        )}
        {runResult && (
          <div className="quantum-route-analysis">
            <div className="quantum-route-map">
              <MapContainer center={[20.5937,78.9629]} zoom={5} scrollWheelZoom={false}>
                <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {runResult.route.map((city, index) => {
                  const coordinates = quantumDemoCityCoordinates[city] || indiaPlanningLocationCoordinates[city] || livePlanningLocationCoordinates[city];
                  return coordinates ? (
                    <CircleMarker key={city} center={coordinates} radius={index === 0 ? 8 : 6} pathOptions={{color: index === 0 ? "#d88b45" : "#174f7a", fillOpacity: 0.9}}>
                      <Popup>{index === 0 ? "Start · " : ""}{city}</Popup>
                    </CircleMarker>
                  ) : null;
                })}
                <Polyline
                  positions={liveRouteGeometry || runResult.route.map(city => quantumDemoCityCoordinates[city] || indiaPlanningLocationCoordinates[city] || livePlanningLocationCoordinates[city]).filter(Boolean)}
                  pathOptions={{color:"#174f7a", weight:3}}
                />
              </MapContainer>
              {liveRouteStatus && <div className="quantum-live-route-status">{liveRouteStatus}</div>}
            </div>
            {runResult.classical_metrics && runResult.planned_metrics && (
              <div className="quantum-comparison-table">
                <div className="quantum-comparison-head"><b>Planning comparison</b><small>Illustrative estimates; not live traffic or guaranteed quantum advantage</small></div>
                <div className="quantum-comparison-row quantum-comparison-labels"><span>Metric</span><b>Classical nearest-neighbour</b><b>Route benchmark</b></div>
                <div className="quantum-comparison-row"><span>Distance</span><b>{runResult.classical_metrics.distance_km} km</b><b>{runResult.planned_metrics.distance_km} km</b></div>
                <div className="quantum-comparison-row"><span>Travel time</span><b>{runResult.classical_metrics.time_hours} hr</b><b>{runResult.planned_metrics.time_hours} hr</b></div>
                <div className="quantum-comparison-row"><span>Fuel</span><b>{runResult.classical_metrics.fuel_litres} L</b><b>{runResult.planned_metrics.fuel_litres} L</b></div>
                <div className="quantum-comparison-row"><span>Fuel cost</span><b>₹{runResult.classical_metrics.estimated_cost}</b><b>₹{runResult.planned_metrics.estimated_cost}</b></div>
              </div>
            )}
          </div>
        )}
        {runResult && (
          <p className="quantum-run-note">When the live quantum API is unavailable, this demo uses an in-browser quantum-inspired route fallback and shows the exact route benchmark.</p>
        )}
      </section>}

      <section className="quantum-workflow">
        <div><span>1</span><b>Identify problem</b><p>Select a logistics decision and its constraints.</p></div>
        <ChevronRight />
        <div><span>2</span><b>Prepare model</b><p>Represent routes or schedules as an optimisation model.</p></div>
        <ChevronRight />
        <div><span>3</span><b>Compare solvers</b><p>Run a classical baseline and quantum-inspired or quantum backend.</p></div>
        <ChevronRight />
        <div><span>4</span><b>Validate & apply</b><p>Check feasibility, safety and operational suitability.</p></div>
      </section>

      <section className="quantum-console-layout">
        <aside className="quantum-usecase-menu" aria-label="Quantum use cases">
          {logisticsQuantumUseCases.map(item => (
            <button
              type="button"
              key={item.id}
              className={selectedUseCase === item.id ? "active" : ""}
              onClick={() => {
                setSelectedUseCase(item.id);
                setDecisionResult(null);
              }}
            >
              <span>{item.id}</span>
              <b>{item.title}</b>
            </button>
          ))}
        </aside>

        <article className="quantum-selected-usecase">
          <div className="quantum-selected-heading">
            <div><span>{useCase.id}</span><h2>{useCase.title}</h2></div>
            <small>Catalogue use case</small>
          </div>
          <dl>
            <div><dt>Use case &amp; problem</dt><dd>{useCase.problem}</dd></div>
            <div><dt>Quantum approach &amp; how it helps</dt><dd>{useCase.approach}</dd></div>
            <div><dt>Expected impact &amp; applicability</dt><dd>{useCase.impact}</dd></div>
            <div><dt>Applies to</dt><dd>{useCase.applies}</dd></div>
          </dl>
          <div className="quantum-operational-note">
            <b>How this is used in AP Logistics</b>
            <p>Use the problem description to scope a pilot, prepare operational data and constraints, establish a classical baseline, and only then compare an approved quantum or quantum-inspired solver.</p>
          </div>
        </article>
      </section>

      <section className="decision-support-panel" aria-labelledby="decision-support-title">
        <div className="decision-support-heading">
          <div>
            <p>{useCase.id} scenario comparison</p>
            <h2 id="decision-support-title">{useCase.id} — Classical vs quantum-inspired decision support</h2>
          </div>
          <small>Illustrative planning model</small>
        </div>
        <p className="decision-support-disclaimer">This is a comparative planning demonstration, not a claim of guaranteed quantum speed or advantage. Results depend on problem size, formulation, hardware, constraints and validated operational data.</p>
        <div className="decision-support-fields">
          <label>
            <span>{decisionProfile.workloadLabel}</span>
            <input type="number" min="1" value={decisionWorkload} onChange={event => setDecisionWorkload(event.target.value)} />
          </label>
          <label>
            <span>{decisionProfile.constraintsLabel}</span>
            <input type="number" min="0" value={decisionConstraints} onChange={event => setDecisionConstraints(event.target.value)} />
          </label>
          <button type="button" className="console-primary" onClick={runDecisionComparison}>Compare approaches</button>
        </div>
        <div className="decision-support-methods">
          <div><span>Classical method</span><b>{decisionProfile.classical}</b></div>
          <div><span>Quantum / quantum-inspired method</span><b>{decisionProfile.quantum}</b></div>
          <div><span>Comparison metric</span><b>{decisionProfile.metric}</b></div>
        </div>
        {decisionResult && (
          <div className="decision-support-results">
            <div>
              <span>Classical estimate</span>
              <b>{decisionResult.classicalEstimate}</b>
              <small>illustrative execution units</small>
            </div>
            <div>
              <span>Quantum-inspired estimate</span>
              <b>{decisionResult.quantumEstimate}</b>
              <small>illustrative execution units</small>
            </div>
            <div>
              <span>Classical cost index</span>
              <b>{decisionResult.classicalCost}</b>
              <small>{decisionProfile.metric}</small>
            </div>
            <div>
              <span>Potential quantum-inspired cost index</span>
              <b>{decisionResult.quantumCost}</b>
              <small>{decisionResult.potentialCostReduction}% illustrative difference</small>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function RoleOverview({ role, setActiveNav }) {
  const roleContent = {
    Operations: {
      title: "Operations overview",
      subtitle: "Network movement and dispatch control",
      primary: ["Open exceptions", "7", "Shipments"],
      metrics: [["Active consignments", "128"], ["Vehicles on duty", "42"], ["Delayed movements", "12"], ["On-time rate", "94.8%"]],
      work: [["Review delayed consignments", "12 records need review", "Shipments"], ["Allocate fleet", "5 requests awaiting assignment", "Fleet"], ["Open live network", "Regional movements", "Live map"]]
    },
    Driver: {
      title: "Driver overview",
      subtitle: "Today’s trips and delivery tasks",
      primary: ["Open assigned trips", "4", "My trips"],
      metrics: [["Assigned trips", "4"], ["In progress", "1"], ["Completed today", "2"], ["Next pickup", "08:45"]],
      work: [["Start next trip", "QT-24891", "My trips"], ["Share live location", "Location off", "Live map"], ["View assigned shipment", "Lakshmi Stores", "Shipments"]]
    }
  };
  const content = roleContent[role];

  return (
    <div className="role-overview">
      <section className="role-overview-heading">
        <div>
          <p>{role} workspace</p>
          <h1>{content.title}</h1>
          <span>{content.subtitle} · 22 December</span>
        </div>
        <button type="button" className="console-primary" onClick={() => setActiveNav(content.primary[2])}>
          {content.primary[0]} <ChevronRight size={15} />
        </button>
      </section>

      <section className="role-overview-metrics">
        {content.metrics.map(([label, value]) => (
          <article key={label}><span>{label}</span><b>{value}</b></article>
        ))}
      </section>

      <section className="role-overview-work">
        <div className="role-overview-panel-heading">
          <div><h2>Priority work</h2><p>Tasks requiring attention</p></div>
        </div>
        {content.work.map(([title, detail, target]) => (
          <button type="button" key={title} onClick={() => setActiveNav(target)}>
            <div><b>{title}</b><span>{detail}</span></div>
            <ChevronRight size={16} />
          </button>
        ))}
      </section>

      <section className="role-overview-notice">
        <AlertTriangle size={18} />
        <div><b>Current service notice</b><p>Heavy rain may affect selected coastal and Guntur corridor journeys.</p></div>
      </section>
    </div>
  );
}

function StatusPill({ status }) {
  const statusClass = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill ${statusClass}`}>{status}</span>;
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function CustomerWorkspace({ activeNav, setActiveNav }) {
  const [trackingNumber, setTrackingNumber] = React.useState("");
  const [trackingResult, setTrackingResult] = React.useState(null);

  function trackConsignment(event) {
    event.preventDefault();
    const reference = trackingNumber.trim();
    if (!reference) {
      setTrackingResult({ type: "error", message: "Enter a shipment reference." });
      return;
    }
    setTrackingResult({
      type: "success",
      reference,
      status: reference.toUpperCase() === "QT-24891" ? "In transit" : "Record found"
    });
  }

  if (activeNav === "Overview") {
    return (
      <div className="customer-workspace customer-role-overview">
        <section className="customer-heading">
          <p className="console-breadcrumb">Customer account / Overview</p>
          <h1>Good morning, Demo User</h1>
          <p>Track orders, review updates and manage shipment enquiries.</p>
        </section>
        <section className="customer-overview-actions">
          <button type="button" onClick={() => setActiveNav("Track shipment")}><Package /><div><b>Track a shipment</b><span>Enter a reference number</span></div><ChevronRight /></button>
          <button type="button" onClick={() => setActiveNav("My orders")}><Truck /><div><b>View my orders</b><span>Two linked orders</span></div><ChevronRight /></button>
          <button type="button" onClick={() => setActiveNav("Notifications")}><Bell /><div><b>Notifications</b><span>Two unread updates</span></div><ChevronRight /></button>
        </section>
        <section className="customer-current">
          <div className="customer-section-heading">
            <div><p>Most recent consignment</p><h2>QT-24891</h2></div>
            <StatusPill status="In transit" />
          </div>
          <div className="customer-home-route">
            <b>Vijayawada → Guntur</b>
            <span>Expected arrival: 42 minutes</span>
          </div>
        </section>
      </div>
    );
  }

  if (activeNav === "My orders") {
    return (
      <div className="customer-workspace">
        <section className="customer-heading">
          <p className="console-breadcrumb">Customer account / My orders</p>
          <h1>My orders</h1>
          <p>Service requests and freight orders linked to your account.</p>
        </section>
        <section className="customer-orders">
          {[
            ["QT-24891", "Vijayawada → Guntur", "In transit", "Expected today"],
            ["QT-24882", "Tenali → Vijayawada", "Delivered", "Delivered 20 Dec"]
          ].map(([reference, route, status, timing]) => (
            <article key={reference}>
              <div><span>Order reference</span><b>{reference}</b></div>
              <div><span>Route</span><b>{route}</b></div>
              <div><span>Status</span><b>{status}</b></div>
              <div><span>{timing}</span><button type="button">View details <ChevronRight /></button></div>
            </article>
          ))}
        </section>
      </div>
    );
  }

  if (activeNav === "Notifications") {
    return (
      <div className="customer-workspace">
        <section className="customer-heading">
          <p className="console-breadcrumb">Customer account / Notifications</p>
          <h1>Notifications</h1>
          <p>Updates for your consignments and account.</p>
        </section>
        <section className="customer-notifications">
          <article><b>QT-24891 movement update</b><p>The consignment is in transit through the Guntur corridor.</p><span>Today, 10:18</span></article>
          <article><b>Weather advisory</b><p>Heavy rain may affect selected coastal routes.</p><span>Yesterday</span></article>
        </section>
      </div>
    );
  }

  return (
    <div className="customer-workspace">
      <section className="customer-heading">
        <p className="console-breadcrumb">Customer account / Track shipment</p>
        <h1>Track your consignment</h1>
        <p>Enter a shipment reference to view its latest recorded status.</p>
      </section>

      <section className="customer-track-card">
        <form onSubmit={trackConsignment}>
          <label htmlFor="customer-tracking">Shipment reference</label>
          <div>
            <input
              id="customer-tracking"
              value={trackingNumber}
              onChange={event => setTrackingNumber(event.target.value)}
              placeholder="Example: QT-24891"
            />
            <button type="submit">Track consignment</button>
          </div>
        </form>
        {trackingResult && (
          <div className={trackingResult.type === "error" ? "tracking-message error" : "tracking-message"}>
            {trackingResult.type === "error"
              ? trackingResult.message
              : <><b>{trackingResult.reference}</b><span>{trackingResult.status}</span></>}
          </div>
        )}
      </section>

      <section className="customer-current">
        <div className="customer-section-heading">
          <div><p>Recent consignments</p><h2>Your active shipments</h2></div>
          <button type="button" onClick={() => setActiveNav("My orders")}>View all orders</button>
        </div>
        <article className="customer-shipment-card">
          <div className="customer-shipment-status">
            <StatusPill status="In transit" />
            <span>Reference QT-24891</span>
          </div>
          <h2>Vijayawada → Guntur</h2>
          <p>Last update: vehicle movement reported near Guntur corridor.</p>
          <div className="customer-progress" aria-label="Shipment progress">
            <i style={{ width: "68%" }} />
          </div>
          <div className="customer-shipment-meta">
            <div><span>Expected arrival</span><b>Today, 42 min</b></div>
            <div><span>Assigned vehicle</span><b>QT-91</b></div>
            <button type="button">View movement details <ChevronRight /></button>
          </div>
        </article>
      </section>

      <section className="customer-help">
        <Package />
        <div><b>Need help with this consignment?</b><p>Contact the logistics service desk or review support notices.</p></div>
        <button type="button">Get help</button>
      </section>
    </div>
  );
}

function PublicUtility({ openPublicView }) {
  return (
    <div className="public-utility">
      <div className="public-container">
        <span>AP Logistics · Independent freight and transport services</span>
        <nav aria-label="Utility navigation">
          <button type="button" onClick={() => openPublicView("notifications")}>Service updates</button>
          <button type="button" onClick={() => openPublicView("about")}>Help</button>
          <button type="button" onClick={() => openPublicView("signin")}>Sign in</button>
        </nav>
      </div>
    </div>
  );
}

function PublicHeader({ openPublicView }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigateFromMenu = view => {
    setMobileMenuOpen(false);
    openPublicView(view);
  };

  return (
    <header className="public-header">
      <div className="public-container public-header-inner">
        <button type="button" className="public-brand public-brand-button" onClick={() => openPublicView("home")} aria-label="AP Logistics Connect home">
          <span className="public-emblem ap-emblem">APL</span>
          <span><b>AP Logistics</b><small>Freight, fleet and route services</small></span>
        </button>
        <button type="button" className="public-menu" aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(open => !open)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
        <nav className={`public-nav${mobileMenuOpen ? " open" : ""}`} aria-label="Main navigation">
          <button type="button" className="active" onClick={() => navigateFromMenu("home")}>Home</button>
          <button type="button" onClick={() => navigateFromMenu("services")}>Services</button>
          <button type="button" onClick={() => navigateFromMenu("about")}>About</button>
          <button type="button" onClick={() => navigateFromMenu("network")}>Network</button>
          <button type="button" onClick={() => navigateFromMenu("quantum")}>Quantum operations</button>
          <button type="button" onClick={() => navigateFromMenu("notifications")}>Notifications</button>
          <button type="button" className="nav-signin" onClick={() => navigateFromMenu("signin")}>Sign in</button>
        </nav>
      </div>
    </header>
  );
}

function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-container">
        <b>AP Logistics</b>
        <p>Independent freight and transport services demonstration.</p>
        <nav><a href="#top">Privacy</a><a href="#top">Accessibility</a><a href="#top">Terms</a></nav>
      </div>
    </footer>
  );
}

function QuantumUseCaseCatalogue() {
  const [expandedUseCase, setExpandedUseCase] = useState(logisticsQuantumUseCases[0].id);

  return (
    <>
      <section className="quantum-context-grid" aria-label="Quantum optimisation overview">
        <article>
          <span>1. Problem</span>
          <h2>Complex logistics decisions</h2>
          <p>Checking every delivery route, port schedule or warehouse movement can take too long on a normal computer because the number of combinations grows rapidly.</p>
        </article>
        <article>
          <span>2. Quantum solution</span>
          <h2>Explore combinations faster</h2>
          <p>Quantum and quantum-inspired solvers can evaluate many route and schedule combinations. This project includes QAOA-based and hybrid approaches.</p>
        </article>
        <article>
          <span>3. Relevance to Andhra Pradesh</span>
          <h2>Major ports and corridors</h2>
          <p>Andhra Pradesh has major logistics assets including Visakhapatnam, Krishnapatnam, Gangavaram and Machilipatnam ports and industrial corridors.</p>
        </article>
        <article>
          <span>4. Intended result</span>
          <h2>Faster, efficient delivery</h2>
          <p>Potential benefits include lower fuel use, shorter travel and scheduling time, and faster, more reliable deliveries.</p>
        </article>
      </section>
      <section className="quantum-usecase-list" aria-label="Logistics and transport quantum use cases">
        {logisticsQuantumUseCases.map(useCase => {
          const expanded = expandedUseCase === useCase.id;
          return (
            <article className="quantum-usecase-card" key={useCase.id}>
              <div className="quantum-usecase-heading">
                <button
                  type="button"
                  className="quantum-usecase-toggle"
                  aria-expanded={expanded}
                  onClick={() => setExpandedUseCase(expanded ? "" : useCase.id)}
                >
                  <span>{useCase.id}</span>
                  <b>{useCase.title.replace(`${useCase.id} — `, "")}</b>
                  <ChevronRight className={expanded ? "expanded" : ""} size={18} />
                </button>
              </div>
              {expanded && (
                <dl>
                  <div><dt>Use case &amp; problem</dt><dd>{useCase.problem}</dd></div>
                  <div><dt>Quantum approach &amp; how it helps</dt><dd>{useCase.approach}</dd></div>
                  <div><dt>Expected impact &amp; applicability</dt><dd>{useCase.impact}</dd></div>
                  <div><dt>Applies to</dt><dd>{useCase.applies}</dd></div>
                </dl>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}

const indiaNetworkHubs = [
  { name: "Andhra Pradesh · Vijayawada", state: "Andhra Pradesh", lat: 16.5062, lon: 80.6480, tier: "regional" },
  { name: "Andhra Pradesh · Visakhapatnam", state: "Andhra Pradesh", lat: 17.6868, lon: 83.2185, tier: "regional" },
  { name: "Andhra Pradesh · Tirupati", state: "Andhra Pradesh", lat: 13.6288, lon: 79.4192, tier: "regional" },
  { name: "Arunachal Pradesh · Itanagar", state: "Arunachal Pradesh", lat: 27.0844, lon: 93.6053, tier: "state" },
  { name: "Assam · Guwahati", state: "Assam", lat: 26.1445, lon: 91.7362, tier: "regional" },
  { name: "Bihar · Patna", state: "Bihar", lat: 25.5941, lon: 85.1376, tier: "state" },
  { name: "Chhattisgarh · Raipur", state: "Chhattisgarh", lat: 21.2514, lon: 81.6296, tier: "state" },
  { name: "Goa · Panaji", state: "Goa", lat: 15.4909, lon: 73.8278, tier: "state" },
  { name: "Gujarat · Ahmedabad", state: "Gujarat", lat: 23.0225, lon: 72.5714, tier: "regional" },
  { name: "Haryana · Gurugram", state: "Haryana", lat: 28.4595, lon: 77.0266, tier: "regional" },
  { name: "Himachal Pradesh · Shimla", state: "Himachal Pradesh", lat: 31.1048, lon: 77.1734, tier: "state" },
  { name: "Jharkhand · Ranchi", state: "Jharkhand", lat: 23.3441, lon: 85.3096, tier: "state" },
  { name: "Karnataka · Bengaluru", state: "Karnataka", lat: 12.9716, lon: 77.5946, tier: "regional" },
  { name: "Kerala · Kochi", state: "Kerala", lat: 9.9312, lon: 76.2673, tier: "regional" },
  { name: "Madhya Pradesh · Bhopal", state: "Madhya Pradesh", lat: 23.2599, lon: 77.4126, tier: "state" },
  { name: "Maharashtra · Mumbai", state: "Maharashtra", lat: 19.0760, lon: 72.8777, tier: "regional" },
  { name: "Manipur · Imphal", state: "Manipur", lat: 24.8170, lon: 93.9368, tier: "state" },
  { name: "Meghalaya · Shillong", state: "Meghalaya", lat: 25.5788, lon: 91.8933, tier: "state" },
  { name: "Mizoram · Aizawl", state: "Mizoram", lat: 23.7271, lon: 92.7176, tier: "state" },
  { name: "Nagaland · Kohima", state: "Nagaland", lat: 25.6751, lon: 94.1086, tier: "state" },
  { name: "Odisha · Bhubaneswar", state: "Odisha", lat: 20.2961, lon: 85.8245, tier: "regional" },
  { name: "Punjab · Ludhiana", state: "Punjab", lat: 30.9010, lon: 75.8573, tier: "regional" },
  { name: "Rajasthan · Jaipur", state: "Rajasthan", lat: 26.9124, lon: 75.7873, tier: "regional" },
  { name: "Sikkim · Gangtok", state: "Sikkim", lat: 27.3389, lon: 88.6065, tier: "state" },
  { name: "Tamil Nadu · Chennai", state: "Tamil Nadu", lat: 13.0827, lon: 80.2707, tier: "regional" },
  { name: "Telangana · Hyderabad", state: "Telangana", lat: 17.3850, lon: 78.4867, tier: "regional" },
  { name: "Tripura · Agartala", state: "Tripura", lat: 23.8315, lon: 91.2868, tier: "state" },
  { name: "Uttar Pradesh · Lucknow", state: "Uttar Pradesh", lat: 26.8467, lon: 80.9462, tier: "regional" },
  { name: "Uttarakhand · Dehradun", state: "Uttarakhand", lat: 30.3165, lon: 78.0322, tier: "state" },
  { name: "West Bengal · Kolkata", state: "West Bengal", lat: 22.5726, lon: 88.3639, tier: "regional" },
  { name: "Delhi · New Delhi", state: "Delhi", lat: 28.6139, lon: 77.2090, tier: "ut" },
  { name: "Jammu & Kashmir · Srinagar", state: "Jammu & Kashmir", lat: 34.0837, lon: 74.7973, tier: "ut" },
  { name: "Ladakh · Leh", state: "Ladakh", lat: 34.1526, lon: 77.5770, tier: "ut" },
  { name: "Chandigarh · Chandigarh", state: "Chandigarh", lat: 30.7333, lon: 76.7794, tier: "ut" },
  { name: "Puducherry · Puducherry", state: "Puducherry", lat: 11.9416, lon: 79.8083, tier: "ut" },
  { name: "Andaman & Nicobar · Port Blair", state: "Andaman & Nicobar", lat: 11.6234, lon: 92.7265, tier: "ut" },
  { name: "Lakshadweep · Kavaratti", state: "Lakshadweep", lat: 10.5667, lon: 72.6420, tier: "ut" },
  { name: "Dadra & Nagar Haveli and Daman & Diu · Daman", state: "Dadra and Nagar Haveli and Daman and Diu", lat: 20.3974, lon: 72.8328, tier: "ut" }
];

function ApNetworkMap() {
  const [regionFilter, setRegionFilter] = React.useState("All India");
  const [apFocused, setApFocused] = React.useState(true);
  const indiaBounds = [[6.4, 68.0], [37.0, 97.5]];
  const apBounds = [[12.9, 76.9], [19.2, 84.9]];
  const corridor = [
    [28.6139, 77.2090],
    [23.2599, 77.4126],
    [17.3850, 78.4867],
    [16.5062, 80.6480],
    [13.0827, 80.2707]
  ];
  const visibleCities = regionFilter === "All India"
    ? indiaNetworkHubs
    : indiaNetworkHubs.filter(city => city.state === regionFilter);
  const regionOptions = ["All India", ...Array.from(new Set(indiaNetworkHubs.map(city => city.state))).sort()];

  return (
    <section className="ap-network-map-card" aria-label="India-wide logistics network map">
      <div className="ap-network-map-heading">
        <div>
          <p className="public-section-label">Interactive network map</p>
          <h2>India network coverage</h2>
        </div>
        <div className="network-map-controls">
          <label>
            State / UT
            <select value={regionFilter} onChange={event => setRegionFilter(event.target.value)}>
              {regionOptions.map(region => <option key={region}>{region}</option>)}
            </select>
          </label>
          <button type="button" className={apFocused ? "active" : ""} onClick={() => setApFocused(value => !value)}>
            {apFocused ? "AP focused" : "National view"}
          </button>
        </div>
      </div>
      <MapContainer
        center={apFocused ? [16.3, 80.65] : [22.7, 79.0]}
        zoom={apFocused ? 6 : 4}
        minZoom={4}
        maxZoom={12}
        maxBounds={indiaBounds}
        maxBoundsViscosity={1}
        className="ap-network-map"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline positions={corridor} pathOptions={{ color: "#174f7a", weight: 4, opacity: 0.82 }} />
        {visibleCities.map(city => (
          <CircleMarker
            key={city.name}
            center={[city.lat, city.lon]}
            radius={city.state === "Andhra Pradesh" ? 7 : city.tier === "regional" ? 6 : 5}
            pathOptions={{ color: "#fff", fillColor: city.state === "Andhra Pradesh" ? "#d59b22" : "#174f7a", fillOpacity: 1, weight: 2 }}
          >
            <Popup><b>{city.name}</b><br />India network hub · {city.tier === "ut" ? "Union Territory" : city.tier === "state" ? "State hub" : "Regional hub"}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="ap-network-map-footer">
        <span><i className="network-key primary" /> Main route corridor</span>
        <span><i className="network-key city" /> State/UT and regional hubs</span>
        <p>{regionFilter === "All India" ? "36 states/UT coverage catalogue" : regionFilter} · Map for planning demonstrations; verify live road conditions separately.</p>
      </div>
    </section>
  );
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
  const [consoleNotice, setConsoleNotice] = useState("");
  const [shipmentView, setShipmentView] = useState("All shipments");
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [topNotificationsOpen, setTopNotificationsOpen] = useState(false);
  const [selectedFleetAction, setSelectedFleetAction] = useState(null);
  const [fleetActions, setFleetActions] = usePersistentState("ap-fleet-actions", [
    { id: "fleet-1", title: "Vehicle QT-82 assignment", detail: "Assign an available vehicle to consignment QT-24891.", status: "Overdue" },
    { id: "fleet-2", title: "Maintenance approval", detail: "QT-74 requires brake inspection approval before dispatch.", status: "Due today" },
    { id: "fleet-3", title: "Driver document review", detail: "Mahesh Prasad submitted a licence renewal for verification.", status: "Pending" }
  ]);
  const [userView, setUserView] = useState("All users");
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [customUsers, setCustomUsers] = useState([]);
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "Operations", region: "" });
  const [settingsDraft, setSettingsDraft] = useState({
    portalName: "AP Logistics Operations",
    alertsEmail: "operations@demo.ap.gov",
    maintenanceAlerts: true,
    weeklyReports: true
  });
  const [publicView, setPublicView] = useState("home");
  const [portalSearch, setPortalSearch] = useState("");
  const [portalSearchMessage, setPortalSearchMessage] = useState("");
  const [trackingReference, setTrackingReference] = useState("");
  const [trackingMessage, setTrackingMessage] = useState("");
  const [newShipmentOpen, setNewShipmentOpen] = useState(false);
  const [customShipments, setCustomShipments] = useState([]);
  const [bookingDraft, setBookingDraft] = useState({
    customer: "",
    origin: "",
    destination: "",
    cargo: "",
    weight: "",
    service: "Standard road freight",
    pickupDate: ""
  });

  const visibleShipments = useMemo(() => {
    const allShipments = [...shipments, ...customShipments];
    const normalized = query.trim().toLowerCase();
    if (!normalized) return allShipments;
    return allShipments.filter(item =>
      [item.id, item.customer, item.route, item.status, item.driver]
        .some(value => value.toLowerCase().includes(normalized))
    );
  }, [query, customShipments]);

  function updateBookingDraft(event) {
    const { name, value } = event.target;
    setBookingDraft(current => ({ ...current, [name]: value }));
  }

  function createShipment(event) {
    event.preventDefault();
    const id = `QT-${24900 + customShipments.length}`;
    setCustomShipments(current => [...current, {
      id,
      customer: bookingDraft.customer,
      route: `${bookingDraft.origin} → ${bookingDraft.destination}`,
      status: "Assigned",
      eta: bookingDraft.pickupDate || "Pickup scheduled",
      progress: 0,
      driver: "Awaiting assignment",
      cargo: bookingDraft.cargo,
      weight: bookingDraft.weight,
      service: bookingDraft.service
    }]);
    setConsoleNotice(`Shipment ${id} was created successfully.`);
    setNewShipmentOpen(false);
    setBookingDraft({
      customer: "",
      origin: "",
      destination: "",
      cargo: "",
      weight: "",
      service: "Standard road freight",
      pickupDate: ""
    });
  }

  function createUser(event) {
    event.preventDefault();
    if (!newUser.name.trim() || !newUser.email.trim()) return;
    setCustomUsers(current => [...current, {
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      role: newUser.role,
      region: newUser.region.trim() || "Unassigned",
      status: "Pending"
    }]);
    setConsoleNotice(`User ${newUser.name.trim()} was added for approval.`);
    setAddUserOpen(false);
    setNewUser({ name: "", email: "", role: "Operations", region: "" });
  }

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

  function openPublicView(view) {
    if (view === "signin") {
      setPublicView("home");
      window.setTimeout(() => document.getElementById("login")?.scrollIntoView({ behavior: "smooth" }), 50);
      return;
    }
    setPublicView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!session) {
    if (publicView !== "home") {
      const publicPageContent = {
        about: {
          eyebrow: "About this portal",
          title: "About Andhra Pradesh Logistics Services",
          intro: "A public-facing information and service concept for freight, transport and logistics operations.",
          sections: [
            ["Purpose", "Provide clear information on transport enquiries, consignment tracking, network coverage and service access."],
            ["Who can use it", "Businesses, field teams, fleet operators and authorised operations or customer-support staff."],
            ["Demonstration status", "This independent concept uses demonstration information and is not an official government service."]
          ]
        },
        services: {
          eyebrow: "Citizen and business services",
          title: "Logistics services",
          intro: "Choose a service and provide basic information to begin.",
          sections: [
            ["Freight transport", "Request road freight service for eligible goods between Andhra Pradesh locations."],
            ["Field-service transport", "Arrange transport for operational field teams and equipment."],
            ["Consignment tracking", "Use a reference number to view an available shipment status."]
          ]
        },
        network: {
          eyebrow: "Service network",
          title: "Network coverage",
          intro: "Regional information for the demonstration logistics network.",
          sections: [
            ["Vijayawada", "Central operations and Krishna region service information."],
            ["Guntur / Amaravati", "Regional freight and administrative corridor information."],
            ["Coastal and northern corridors", "Service notices and route advisories should be checked before travel."]
          ]
        },
        notifications: {
          eyebrow: "Notifications",
          title: "Service notices and advisories",
          intro: "Current demonstration notices for users and operators.",
          sections: [
            ["Weather advisory", "Heavy rain may affect selected coastal and Guntur corridor journeys."],
            ["Service update", "Route planning records are updated through the demonstration operations console."],
            ["Portal notice", "Authentication and live operational records require a production backend."]
          ]
        },
        quantum: {
          eyebrow: "Quantum operations",
          title: "Logistics & Transport use cases",
          intro: "Routing, scheduling, loading and network design are priority optimisation areas for Andhra Pradesh logistics. The catalogue below describes the intended quantum and quantum-inspired approach and applicability.",
          sections: []
        }
      };
      const content = publicPageContent[publicView];
      if (content) {
        return (
          <main className="login-page public-page public-detail-page">
            <PublicUtility openPublicView={openPublicView} />
            <PublicHeader openPublicView={openPublicView} />
            <nav className="public-detail-breadcrumb public-container" aria-label="Breadcrumb">
              <button type="button" onClick={() => openPublicView("home")}>Home</button>
              <span>/</span>
              <b>{content.title}</b>
            </nav>
            <section className="public-detail-hero">
              <div className="public-container">
                <p className="public-overline">{content.eyebrow}</p>
                <h1>{content.title}</h1>
                <p>{content.intro}</p>
              </div>
            </section>
            <section className="public-detail-content">
              <div className="public-container">
                {content.sections.map(([title, description]) => (
                  <article key={title}>
                    <h2>{title}</h2>
                    <p>{description}</p>
                  </article>
                ))}
                {publicView === "network" && <ApNetworkMap />}
                {publicView === "quantum" && (
                  <QuantumUseCaseCatalogue />
                )}
                <div className="public-detail-actions">
                  <button type="button" onClick={() => openPublicView("home")}>Return to home</button>
                  {publicView !== "notifications" && <button type="button" className="secondary" onClick={() => openPublicView("signin")}>Go to sign in</button>}
                </div>
              </div>
            </section>
            <PublicFooter />
          </main>
        );
      }
    }

    return (
      <main className="login-page public-page" id="top">
        <PublicUtility openPublicView={openPublicView} />
        <PublicHeader openPublicView={openPublicView} />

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
                <p className="public-overline">ANDHRA PRADESH TRANSPORT & LOGISTICS PORTAL</p>
                <h1>Information and services for people and organisations</h1>
                <p>Find transport services, submit applications, track consignments and view operational notices from one public information portal.</p>
                <form className="portal-search" onSubmit={event => {
                  event.preventDefault();
                  const queryText = portalSearch.trim();
                  setPortalSearchMessage(queryText
                    ? `Search results for “${queryText}” are available in the service catalogue below.`
                    : "Enter a service, notice or route to search.");
                }}>
                  <label htmlFor="portal-search">Search services, notices and information</label>
                  <div>
                    <Search size={19} />
                    <input id="portal-search" value={portalSearch} onChange={event => setPortalSearch(event.target.value)} placeholder="Example: consignment tracking, freight permit, network coverage" />
                    <button type="submit">Search</button>
                  </div>
                </form>
                {portalSearchMessage && <p className="portal-search-message" role="status">{portalSearchMessage}</p>}
                <div className="popular-searches">
                  <span>Popular:</span>
                  <a href="#track">Track consignment</a>
                  <a href="#request">Transport enquiry</a>
                  <a href="#coverage">Service network</a>
                </div>
              </div>
              <div className="portal-feature-image">
                <img src="/portal-image-1.jpg" alt="Freight containers and logistics operations" />
                <div className="portal-feature-caption">
                  <b>Transport network</b>
                  <span>Vijayawada · Andhra Pradesh</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="portal-service-status">
          <div className="public-container">
            <div><span>Online services</span><b>Available</b></div>
            <div><span>Road advisories</span><b>1 active</b></div>
            <div><span>Network coverage</span><b>36 states / UTs</b></div>
          </div>
        </section>

        <section className="portal-action-strip" aria-label="Primary portal actions">
          <div className="public-container">
            <a href="#request"><Package size={22} /><span><b>Apply for a service</b><small>Submit a transport or freight request</small></span><ChevronRight /></a>
            <a href="#track"><Activity size={22} /><span><b>Track application / consignment</b><small>View current status and updates</small></span><ChevronRight /></a>
            <a href="#support"><Bell size={22} /><span><b>View notifications</b><small>Read current notices and advisories</small></span><ChevronRight /></a>
            <a href="#login"><ShieldCheck size={22} /><span><b>Portal sign in</b><small>Staff, operator and customer access</small></span><ChevronRight /></a>
          </div>
        </section>

        <section className="portal-notice-bar" aria-label="Important notice">
          <div className="public-container">
            <b>Important:</b>
            <span>Heavy rain may affect selected coastal and Guntur corridor journeys.</span>
            <a href="#support">View advisory</a>
          </div>
        </section>

        <section className="public-section portal-services" id="services">
          <div className="public-container">
            <div className="portal-section-heading">
              <div><p className="public-section-label">Service catalogue</p><h2>Services for citizens and organisations</h2></div>
              <a href="#request">View all services <ChevronRight size={15} /></a>
            </div>
            <div className="portal-service-grid">
              <article><Package /><div><h3>Freight transport</h3><p>Submit road freight requirements and route information.</p><a href="#request">Apply <ChevronRight /></a></div></article>
              <article><Truck /><div><h3>Field operations</h3><p>Request transport for official field teams or equipment.</p><a href="#request">Apply <ChevronRight /></a></div></article>
              <article><MapPinned /><div><h3>Network coverage</h3><p>View regional hubs and national route coverage.</p><button type="button" onClick={() => openPublicView("network")}>View network <ChevronRight /></button></div></article>
              <article><Activity /><div><h3>Consignment tracking</h3><p>Check status using a valid reference number.</p><a href="#track">Track <ChevronRight /></a></div></article>
            </div>
          </div>
        </section>

        <section className="portal-information">
          <div className="public-container portal-information-grid">
            <article className="portal-notices">
              <div className="portal-panel-heading"><h2>Latest notices</h2><a href="#support">View all</a></div>
              <div className="notice-row"><span>22 Dec 2026</span><div><b>Weather and road advisory</b><p>Journey disruption possible along selected coastal corridors.</p></div></div>
              <div className="notice-row"><span>20 Dec 2026</span><div><b>Network information updated</b><p>Regional hub details refreshed for planning demonstrations.</p></div></div>
              <div className="notice-row"><span>18 Dec 2026</span><div><b>Service portal maintenance</b><p>Some demonstration functions may be unavailable during updates.</p></div></div>
            </article>
            <article className="portal-stats">
              <div className="portal-panel-heading"><h2>Portal information</h2></div>
              <div><b>36</b><span>states and UT coverage entries</span></div>
              <div><b>13</b><span>regional hub categories</span></div>
              <div><b>4</b><span>role-based workspaces</span></div>
              <p>Figures are demonstration catalogue values, not confirmed operational capacity.</p>
            </article>
          </div>
        </section>

        <section className="track-strip" id="track">
          <div className="public-container track-inner">
            <div><p>TRACK A SHIPMENT</p><h2>Enter a tracking number</h2></div>
            <form onSubmit={event => {
              event.preventDefault();
              setTrackingMessage(trackingReference.trim()
                ? `Tracking lookup for ${trackingReference.trim().toUpperCase()} is ready. Demonstration status: in transit.`
                : "Enter a tracking number.");
            }}>
              <label htmlFor="tracking">Tracking number</label>
              <div><input id="tracking" value={trackingReference} onChange={event => setTrackingReference(event.target.value)} placeholder="Example: QT-24891" /><button type="submit">Track <ChevronRight size={16} /></button></div>
            </form>
            {trackingMessage && <p className="track-result" role="status">{trackingMessage}</p>}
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
              <p className="public-section-label">Quantum operations</p>
              <h2>Logistics &amp; Transport use cases</h2>
            </div>
            <div>
              <p>Explore seven optimisation use cases for routing, ports, warehousing, air cargo, rail, multimodal corridors and supply-chain resilience.</p>
              <button type="button" className="quantum-view-link" onClick={() => openPublicView("quantum")}>View all use cases <ChevronRight size={15} /></button>
            </div>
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
          <div className="brand-mark small ops-emblem">AP</div>
          <div><b>AP Logistics</b><small>Operations console</small></div>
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
          <div className="console-title">
            <b>AP Logistics Operations</b>
            <span>Independent demonstration portal</span>
          </div>
          <div className="global-search">
            <Search size={17} />
            <input
              value={query}
              onChange={event => setQuery(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && query.trim()) setActiveNav("Shipments");
              }}
              placeholder="Search records"
            />
          </div>
          <button type="button" className="icon-button" aria-label="Notifications" onClick={() => setTopNotificationsOpen(current => !current)}>
            <Bell size={19} /><i />
          </button>
          {topNotificationsOpen && (
            <div className="top-notifications">
              <div><b>Notifications</b><button type="button" onClick={() => setTopNotificationsOpen(false)} aria-label="Close notifications"><X /></button></div>
              <button type="button" onClick={() => { setActiveNav("Notifications"); setTopNotificationsOpen(false); }}><b>Route delay</b><span>QT-17 · Guntur corridor</span></button>
              <button type="button" onClick={() => { setActiveNav("Users"); setTopNotificationsOpen(false); }}><b>Approval pending</b><span>New driver account awaiting verification</span></button>
              <button type="button" className="top-notifications-view" onClick={() => { setActiveNav("Notifications"); setTopNotificationsOpen(false); }}>View all notifications</button>
            </div>
          )}
          <div className="profile">
            <div className="avatar">{session.role.slice(0, 1)}</div>
            <div><b>Demo User</b><small>{session.role}</small></div>
          </div>
        </header>

        <div className={session.role === "Customer" ? "page console-page customer-console" : "page console-page"}>
          {activeNav === "Quantum operations" ? (
            <QuantumOperationsWorkspace />
          ) : session.role === "Customer" ? (
            <CustomerWorkspace activeNav={activeNav} setActiveNav={setActiveNav} />
          ) : activeNav === "Fleet" ? (
            <>
              {consoleNotice && <div className="console-notice" role="status">{consoleNotice}<button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}
              <section className="console-heading">
                <div><p className="console-breadcrumb">Operations / Fleet</p><h1>Fleet</h1><p>Assigned vehicles, availability and driver coverage.</p></div>
                <button type="button" className="console-primary" onClick={() => setActiveNav("Shipments")}><Plus size={16} /> Assign vehicle</button>
              </section>
              <section className="console-metrics">
                <article><small>Vehicles on duty</small><b>42</b><span>86% assigned</span></article>
                <article><small>Available</small><b>18</b><span>Ready for dispatch</span></article>
                <article><small>In maintenance</small><b>5</b><span>3 scheduled</span></article>
                <article><small>Coverage</small><b>94%</b><span>Regional network</span></article>
              </section>
              <section className="console-panel fleet-pending-panel">
                <div className="console-panel-title"><div><h2>Pending fleet actions</h2><p>{fleetActions.length} items requiring operator review.</p></div><button type="button" className="console-filter" onClick={() => setSelectedFleetAction({title:"Fleet action queue",detail:`Review ${fleetActions.length} pending fleet requests.`,type:"queue"})}>Open queue</button></div>
                <div className="fleet-action-list">
                  {fleetActions.length > 0 ? fleetActions.map(action => (
                    <button type="button" key={action.id} onClick={() => setSelectedFleetAction(action)}><b>{action.title}</b><span>{action.status} · {action.detail}</span><ChevronRight /></button>
                  )) : <p className="fleet-actions-empty">No pending fleet actions.</p>}
                </div>
              </section>
              {selectedFleetAction && (
                <div className="detail-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedFleetAction(null); }}>
                  <section className="shipment-detail fleet-action-detail" role="dialog" aria-modal="true" aria-labelledby="fleet-action-title">
                    <header><div><p className="console-breadcrumb">Pending fleet action</p><h2 id="fleet-action-title">{selectedFleetAction.title}</h2></div><button type="button" onClick={() => setSelectedFleetAction(null)} aria-label="Close fleet action"><X /></button></header>
                    <p>{selectedFleetAction.detail}</p>
                    <footer>
                      <button type="button" className="console-secondary" onClick={() => setSelectedFleetAction(null)}>Close</button>
                      {selectedFleetAction.id && (
                        <button type="button" className="console-primary" onClick={() => {
                          setFleetActions(current => current.filter(action => action.id !== selectedFleetAction.id));
                          setConsoleNotice(`${selectedFleetAction.title} completed.`);
                          setSelectedFleetAction(null);
                        }}>Complete action</button>
                      )}
                    </footer>
                  </section>
                </div>
              )}
              <section className="console-panel">
                <div className="console-panel-title"><div><h2>Fleet register</h2><p>Demonstration vehicle assignments.</p></div><button type="button" className="console-filter" onClick={() => setConsoleNotice("Fleet register refreshed.")}>Refresh</button></div>
                <div className="table-wrap"><table className="console-table"><thead><tr><th>Vehicle</th><th>Driver</th><th>Region</th><th>Status</th><th></th></tr></thead><tbody>
                  <tr><td><b>QT-91</b></td><td>Ravi Kumar</td><td>Vijayawada</td><td><span className="console-status active">On duty</span></td><td><button type="button" className="row-action" onClick={() => setConsoleNotice("QT-91 details opened.")}>Details</button></td></tr>
                  <tr><td><b>QT-87</b></td><td>Anita R.</td><td>Guntur</td><td><span className="console-status active">On duty</span></td><td><button type="button" className="row-action" onClick={() => setConsoleNotice("QT-87 details opened.")}>Details</button></td></tr>
                  <tr><td><b>QT-82</b></td><td>Unassigned</td><td>Amaravati</td><td><span className="console-status review">Available</span></td><td><button type="button" className="row-action" onClick={() => setActiveNav("Shipments")}>Assign</button></td></tr>
                </tbody></table></div>
              </section>
            </>
          ) : activeNav === "Analytics" ? (
            <>
              {consoleNotice && <div className="console-notice" role="status">{consoleNotice}<button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}
              <section className="console-heading"><div><p className="console-breadcrumb">Operations / Analytics</p><h1>Analytics</h1><p>Network performance and operational trends.</p></div><button type="button" className="console-secondary" onClick={() => setConsoleNotice("Analytics report prepared.")}>Export report</button></section>
              <section className="console-metrics"><article><small>On-time movements</small><b>94.8%</b><span>+1.2% this period</span></article><article><small>Average route time</small><b>2.4 hr</b><span>-8 min this period</span></article><article><small>Delayed consignments</small><b>12</b><span>9.4% of open records</span></article><article><small>Fleet utilisation</small><b>86%</b><span>Target 82%</span></article></section>
              <section className="console-panel"><div className="console-panel-title"><div><h2>Movement trend</h2><p>Completed consignments by reporting period.</p></div><button type="button" className="console-filter" onClick={() => setConsoleNotice("Showing the current reporting period.")}>This month <ChevronRight size={14} /></button></div><div className="analytics-bars" aria-label="Movement trend chart">{[58,72,64,81,76,92,88].map((height,index) => <div key={index}><i style={{height: `${height}%`}} /><span>{["M","T","W","T","F","S","S"][index]}</span></div>)}</div></section>
            </>
          ) : activeNav === "Settings" ? (
            <>
              {consoleNotice && <div className="console-notice" role="status">{consoleNotice}<button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}
              <section className="console-heading"><div><p className="console-breadcrumb">Administration / Settings</p><h1>Settings</h1><p>Configure the demonstration workspace.</p></div><button type="button" className="console-primary" onClick={() => setConsoleNotice("Workspace settings saved.")}>Save changes</button></section>
              <section className="console-panel settings-panel">
                <div className="console-panel-title"><div><h2>Workspace preferences</h2><p>These settings apply to the local demonstration session.</p></div></div>
                <div className="settings-fields">
                  <label><span>Workspace name</span><input value={settingsDraft.portalName} onChange={event => setSettingsDraft(current => ({...current, portalName: event.target.value}))} /></label>
                  <label><span>Operations alert email</span><input type="email" value={settingsDraft.alertsEmail} onChange={event => setSettingsDraft(current => ({...current, alertsEmail: event.target.value}))} /></label>
                  <label className="settings-check"><input type="checkbox" checked={settingsDraft.maintenanceAlerts} onChange={event => setSettingsDraft(current => ({...current, maintenanceAlerts: event.target.checked}))} /><span>Maintenance and system alerts</span></label>
                  <label className="settings-check"><input type="checkbox" checked={settingsDraft.weeklyReports} onChange={event => setSettingsDraft(current => ({...current, weeklyReports: event.target.checked}))} /><span>Weekly operations report</span></label>
                </div>
              </section>
            </>
          ) : activeNav === "Notifications" ? (
            <>
              {consoleNotice && <div className="console-notice" role="status">{consoleNotice}<button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}
              <section className="console-heading"><div><p className="console-breadcrumb">Workspace / Notifications</p><h1>Notifications</h1><p>Service notices and operational advisories.</p></div><button type="button" className="console-secondary" onClick={() => setConsoleNotice("Notifications marked as read.")}>Mark all read</button></section>
              <section className="console-panel"><div className="exception-list"><div><AlertTriangle /><b>Route delay</b><span>QT-17 · Guntur corridor · 24 minute estimate</span><small>18 min ago</small></div><div><Bell /><b>Approval pending</b><span>New driver account awaiting verification</span><small>32 min ago</small></div><div><CloudSun /><b>Weather advisory</b><span>Heavy rain reported near coastal Guntur</span><small>1 hr ago</small></div></div></section>
            </>
          ) : activeNav === "Users" ? (
            <>
              {consoleNotice && <div className="console-notice" role="status">{consoleNotice}<button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button></div>}
              <section className="console-heading">
                <div>
                  <p className="console-breadcrumb">Administration / Users</p>
                  <h1>Users and permissions</h1>
                  <p>Manage portal accounts, assigned roles and account status.</p>
                </div>
                <button type="button" className="console-primary" onClick={() => setAddUserOpen(true)}><Plus size={16} /> Add user</button>
              </section>

              {addUserOpen && (
                <div className="detail-overlay booking-overlay" role="presentation" onMouseDown={event => {
                  if (event.target === event.currentTarget) setAddUserOpen(false);
                }}>
                  <section className="booking-detail" role="dialog" aria-modal="true" aria-labelledby="add-user-title">
                    <header><div><p className="console-breadcrumb">User administration</p><h2 id="add-user-title">Add user</h2></div><button type="button" onClick={() => setAddUserOpen(false)} aria-label="Close add user"><X /></button></header>
                    <form onSubmit={createUser}>
                      <div className="booking-form-content">
                        <div className="booking-fields booking-fields-two">
                          <label><span>Name</span><input value={newUser.name} onChange={event => setNewUser(current => ({...current, name: event.target.value}))} required /></label>
                          <label><span>Email</span><input type="email" value={newUser.email} onChange={event => setNewUser(current => ({...current, email: event.target.value}))} required /></label>
                          <label><span>Role</span><select value={newUser.role} onChange={event => setNewUser(current => ({...current, role: event.target.value}))}><option>Operations</option><option>Driver</option><option>Customer</option><option>Admin</option></select></label>
                          <label><span>Department / region</span><input value={newUser.region} onChange={event => setNewUser(current => ({...current, region: event.target.value}))} /></label>
                        </div>
                      </div>
                      <footer><button type="button" className="console-secondary" onClick={() => setAddUserOpen(false)}>Cancel</button><button type="submit" className="console-primary">Add user</button></footer>
                    </form>
                  </section>
                </div>
              )}

              <section className="console-tabs" aria-label="User views">
                {[["All users","24"],["Pending approval","3"],["Inactive","2"]].map(([label,count]) => (
                  <button type="button" key={label} className={userView === label ? "active" : ""} onClick={() => setUserView(label)}>{label} <b>{count}</b></button>
                ))}
              </section>

              <section className="console-panel">
                <div className="console-panel-title">
                  <div><h2>Portal users</h2><p>Accounts with access to this demonstration system.</p></div>
                  <button type="button" className="console-filter" onClick={() => setConsoleNotice(`${userView} filter applied.`)}>Filter <ChevronRight size={14} /></button>
                </div>
                <div className="table-wrap">
                  <table className="console-table">
                    <thead><tr><th>Name</th><th>User role</th><th>Department / region</th><th>Status</th><th>Last sign in</th><th></th></tr></thead>
                    <tbody>
                      <tr><td><b>K. S. Rao</b><small>rao.k@demo.ap.gov</small></td><td>Operations manager</td><td>Central region</td><td><span className="console-status active">Active</span></td><td>22 Dec, 10:18</td><td><button type="button" className="row-action" onClick={() => setConsoleNotice("Managing K. S. Rao.")}>Manage</button></td></tr>
                      <tr><td><b>Anita Reddy</b><small>anita.r@demo.ap.gov</small></td><td>Fleet coordinator</td><td>Guntur</td><td><span className="console-status active">Active</span></td><td>22 Dec, 09:42</td><td><button type="button" className="row-action" onClick={() => setConsoleNotice("Managing Anita Reddy.")}>Manage</button></td></tr>
                      <tr><td><b>Mahesh Prasad</b><small>mahesh.p@demo.ap.gov</small></td><td>Driver</td><td>Vijayawada</td><td><span className="console-status review">Pending</span></td><td>Not signed in</td><td><button type="button" className="row-action" onClick={() => setConsoleNotice("Mahesh Prasad account opened for review.")}>Review</button></td></tr>
                      <tr><td><b>GreenLeaf Foods</b><small>dispatch@greenleaf.example</small></td><td>Customer</td><td>Business account</td><td><span className="console-status inactive">Inactive</span></td><td>18 Dec, 16:03</td><td><button type="button" className="row-action" onClick={() => setConsoleNotice("Managing GreenLeaf Foods.")}>Manage</button></td></tr>
                      {customUsers.map(user => (
                        <tr key={user.email}><td><b>{user.name}</b><small>{user.email}</small></td><td>{user.role}</td><td>{user.region}</td><td><span className="console-status review">{user.status}</span></td><td>Not signed in</td><td><button type="button" className="row-action" onClick={() => setConsoleNotice(`${user.name} account opened for review.`)}>Review</button></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="role-summary">
                <article><h2>Role summary</h2><p>Review access assigned across the portal.</p></article>
                <div><b>6</b><span>Administrators</span></div>
                <div><b>8</b><span>Operations users</span></div>
                <div><b>7</b><span>Drivers</span></div>
                <div><b>3</b><span>Customers</span></div>
              </section>
            </>
          ) : activeNav === "Shipments" ? (
            <>
              {consoleNotice && (
                <div className="console-notice" role="status">
                  {consoleNotice}
                  <button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button>
                </div>
              )}
              <section className="console-heading">
                <div>
                  <p className="console-breadcrumb">Operations / Consignment register</p>
                  <h1>Shipments</h1>
                  <p>Review consignments, assignments and exceptions.</p>
                </div>
                <div className="console-heading-actions">
                  <button type="button" className="console-secondary" onClick={() => setConsoleNotice("Export is ready for the demonstration register.")}>Export</button>
                  <button type="button" className="console-primary" onClick={() => setNewShipmentOpen(true)}><Plus size={16} /> New shipment</button>
                </div>
              </section>

              {newShipmentOpen && (
                <div className="detail-overlay booking-overlay" role="presentation" onMouseDown={event => {
                  if (event.target === event.currentTarget) setNewShipmentOpen(false);
                }}>
                  <section className="booking-detail" role="dialog" aria-modal="true" aria-labelledby="new-shipment-title">
                    <header>
                      <div>
                        <p className="console-breadcrumb">Shipment booking</p>
                        <h2 id="new-shipment-title">New booking details</h2>
                      </div>
                      <button type="button" onClick={() => setNewShipmentOpen(false)} aria-label="Close booking"><X /></button>
                    </header>
                    <form onSubmit={createShipment}>
                      <div className="booking-form-content">
                        <div className="booking-section-heading">
                          <b>Consignor and cargo</b>
                          <span>Enter the primary booking information.</span>
                        </div>
                        <div className="booking-fields booking-fields-two">
                          <label><span>Customer / consignor</span><input name="customer" value={bookingDraft.customer} onChange={updateBookingDraft} placeholder="Company or customer name" required /></label>
                          <label><span>Service type</span><select name="service" value={bookingDraft.service} onChange={updateBookingDraft}><option>Standard road freight</option><option>Priority road freight</option><option>Field operations transport</option></select></label>
                          <label><span>Cargo description</span><input name="cargo" value={bookingDraft.cargo} onChange={updateBookingDraft} placeholder="e.g. Packaged retail goods" required /></label>
                          <label><span>Approx. weight</span><input name="weight" value={bookingDraft.weight} onChange={updateBookingDraft} placeholder="e.g. 850 kg" required /></label>
                        </div>

                        <div className="booking-section-heading">
                          <b>Route and collection</b>
                          <span>Add origin, destination and preferred pickup date.</span>
                        </div>
                        <div className="booking-fields booking-fields-two">
                          <label><span>Origin</span><input name="origin" value={bookingDraft.origin} onChange={updateBookingDraft} placeholder="Pickup city" required /></label>
                          <label><span>Destination</span><input name="destination" value={bookingDraft.destination} onChange={updateBookingDraft} placeholder="Delivery city" required /></label>
                          <label><span>Preferred pickup date</span><input name="pickupDate" type="date" value={bookingDraft.pickupDate} onChange={updateBookingDraft} required /></label>
                        </div>
                      </div>
                      <footer>
                        <button type="button" className="console-secondary" onClick={() => setNewShipmentOpen(false)}>Cancel</button>
                        <button type="submit" className="console-primary">Create booking</button>
                      </footer>
                    </form>
                  </section>
                </div>
              )}

              <section className="console-tabs shipment-tabs" aria-label="Shipment views">
                {[
                  ["All shipments", "128"],
                  ["In transit", "46"],
                  ["Delayed", "12"],
                  ["Awaiting action", "7"],
                  ["Delivered", "63"]
                ].map(([label, count]) => (
                  <button
                    type="button"
                    key={label}
                    className={shipmentView === label ? "active" : ""}
                    onClick={() => setShipmentView(label)}
                  >
                    {label} <b>{count}</b>
                  </button>
                ))}
              </section>

              <section className="console-panel shipment-register">
                <div className="console-panel-title shipment-tools">
                  <div>
                    <h2>{shipmentView}</h2>
                    <p>Demonstration consignment records · updated 22 December</p>
                  </div>
                  <div>
                    <button type="button" className="console-filter" onClick={() => setConsoleNotice("Shipment filters applied.")}>Status / route filter <ChevronRight size={14} /></button>
                    <button type="button" className="console-filter" onClick={() => setConsoleNotice("Search is available in the top search field.")}>Search <Search size={14} /></button>
                  </div>
                </div>
                <div className="table-wrap">
                  <table className="console-table shipment-table">
                    <thead>
                      <tr><th>Reference</th><th>Customer / consignor</th><th>Route</th><th>Driver / vehicle</th><th>Status</th><th>Expected arrival</th><th></th></tr>
                    </thead>
                    <tbody>
                      {visibleShipments.map(shipment => (
                        <tr key={shipment.id}>
                          <td><b>{shipment.id}</b><small>Freight consignment</small></td>
                          <td>{shipment.customer}</td>
                          <td><b>{shipment.route}</b><small>Standard road movement</small></td>
                          <td>{shipment.driver}<small>Vehicle QT-{shipment.id.slice(-2)}</small></td>
                          <td><StatusPill status={shipment.status} /></td>
                          <td>{shipment.eta}</td>
                          <td><button type="button" className="row-action" onClick={() => setSelectedShipment(shipment)}>View</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {visibleShipments.length === 0 && <p className="no-results">No shipments match “{query}”.</p>}
                </div>
              </section>

              {selectedShipment && (
                <div className="detail-overlay" role="presentation" onMouseDown={event => {
                  if (event.target === event.currentTarget) setSelectedShipment(null);
                }}>
                  <section className="shipment-detail" role="dialog" aria-modal="true" aria-labelledby="shipment-detail-title">
                    <header>
                      <div>
                        <p className="console-breadcrumb">Consignment record</p>
                        <h2 id="shipment-detail-title">{selectedShipment.id}</h2>
                      </div>
                      <button type="button" onClick={() => setSelectedShipment(null)} aria-label="Close shipment details"><X /></button>
                    </header>
                    <div className="shipment-detail-status">
                      <StatusPill status={selectedShipment.status} />
                      <span>Expected arrival: <b>{selectedShipment.eta}</b></span>
                    </div>
                    <div className="shipment-detail-grid">
                      <dl>
                        <dt>Customer / consignor</dt><dd>{selectedShipment.customer}</dd>
                        <dt>Route</dt><dd>{selectedShipment.route}</dd>
                        <dt>Driver</dt><dd>{selectedShipment.driver}</dd>
                      </dl>
                      <dl>
                        <dt>Vehicle</dt><dd>QT-{selectedShipment.id.slice(-2)}</dd>
                        <dt>Movement type</dt><dd>Road freight</dd>
                        <dt>Reference status</dt><dd>{selectedShipment.status}</dd>
                      </dl>
                    </div>
                    <div className="shipment-timeline">
                      <h3>Movement timeline</h3>
                      <ol>
                        <li className="complete"><span /><div><b>Consignment recorded</b><small>22 Dec · 08:10</small></div></li>
                        <li className="complete"><span /><div><b>Driver and vehicle assigned</b><small>22 Dec · 08:35</small></div></li>
                        <li className={selectedShipment.status === "Delivered" ? "complete" : "current"}><span /><div><b>{selectedShipment.status === "Delivered" ? "Delivered" : "Movement in progress"}</b><small>{selectedShipment.status === "Delivered" ? "22 Dec · 14:20" : "Latest system update"}</small></div></li>
                      </ol>
                    </div>
                    <footer>
                      <button type="button" className="console-secondary" onClick={() => setSelectedShipment(null)}>Close</button>
                      <button type="button" className="console-primary" onClick={() => setConsoleNotice(`Action opened for ${selectedShipment.id}.`)}>Open actions</button>
                    </footer>
                  </section>
                </div>
              )}

              <section className="shipment-summary">
                <article><h2>Register summary</h2><p>Current demonstration reporting period</p></article>
                <div><b>128</b><span>Total consignments</span></div>
                <div><b>46</b><span>In transit</span></div>
                <div><b>12</b><span>Delayed</span></div>
                <div><b>63</b><span>Delivered</span></div>
              </section>
            </>
          ) : session.role === "Admin" && activeNav === "Overview" ? (
            <>
              {consoleNotice && (
                <div className="console-notice" role="status">
                  {consoleNotice}
                  <button type="button" onClick={() => setConsoleNotice("")} aria-label="Dismiss notice"><X size={15} /></button>
                </div>
              )}
              <header className="admin-overview-header">
                <div>
                  <p>Administration / Overview</p>
                  <h1>System administration</h1>
                  <span>Tuesday, 22 December 2026 · 24 active portal accounts</span>
                </div>
                <div>
                  <button type="button" className="console-secondary" onClick={() => setConsoleNotice("Administration report prepared.")}>Export report</button>
                  <button type="button" className="console-primary" onClick={() => setActiveNav("Users")}><Plus size={16} /> Manage users</button>
                </div>
              </header>

              <section className="admin-inline-status" aria-label="Administration status">
                <div><span>Portal users</span><b>24</b><small>6 administrators</small></div>
                <div className="warning"><span>Pending action</span><b>3</b><small>Account reviews</small></div>
                <div><span>Active sessions</span><b>17</b><small>Last 24 hours</small></div>
                <div><span>Permission changes</span><b>2</b><small>Awaiting confirmation</small></div>
              </section>

              <section className="admin-workspace-grid">
                <article className="admin-work-queue">
                  <div className="admin-work-heading">
                    <div><h2>Work queue</h2><p>Actions requiring administrator attention</p></div>
                    <button type="button" onClick={() => setActiveNav("Users")}>View all users</button>
                  </div>
                  <div className="admin-work-table">
                    <div className="admin-work-row admin-work-head"><span>Account</span><span>Request</span><span>Status</span><span></span></div>
                    <button type="button" onClick={() => setActiveNav("Users")}>
                      <span><b>Mahesh Prasad</b><small>mahesh.p@demo.ap.gov</small></span>
                      <span>Driver account approval</span>
                      <em className="pending">Pending</em>
                      <ChevronRight />
                    </button>
                    <button type="button" onClick={() => setActiveNav("Users")}>
                      <span><b>Anita Reddy</b><small>anita.r@demo.ap.gov</small></span>
                      <span>Fleet coordinator role change</span>
                      <em className="review">Review</em>
                      <ChevronRight />
                    </button>
                    <button type="button" onClick={() => setActiveNav("Users")}>
                      <span><b>GreenLeaf Foods</b><small>dispatch@greenleaf.example</small></span>
                      <span>Customer account reactivation</span>
                      <em className="inactive">Inactive</em>
                      <ChevronRight />
                    </button>
                  </div>
                </article>

                <aside className="admin-system-panel">
                  <div className="admin-work-heading">
                    <div><h2>Access summary</h2><p>Assigned portal roles</p></div>
                  </div>
                  <div className="admin-role-list">
                    <div><span>Administrators</span><b>6</b></div>
                    <div><span>Operations</span><b>8</b></div>
                    <div><span>Drivers</span><b>7</b></div>
                    <div><span>Customers</span><b>3</b></div>
                  </div>
                  <div className="admin-system-health">
                    <span>System status</span>
                    <b>Operational</b>
                    <small>Last checked 2 minutes ago</small>
                  </div>
                </aside>
              </section>

              <section className="admin-recent-panel">
                <div className="admin-work-heading">
                  <div><h2>Recent administration activity</h2><p>Latest account and permission changes</p></div>
                  <button type="button" onClick={() => setConsoleNotice("Audit log view selected.")}>View audit log</button>
                </div>
                <div className="admin-recent-list">
                  <div><time>10:18</time><b>K. S. Rao</b><span>Updated operations manager permissions</span></div>
                  <div><time>09:42</time><b>Anita Reddy</b><span>Submitted a role change request</span></div>
                  <div><time>Yesterday</time><b>System</b><span>Completed scheduled access review</span></div>
                </div>
              </section>
            </>
          ) : session.role !== "Admin" && activeNav === "Overview" ? (
            <RoleOverview role={session.role} setActiveNav={setActiveNav} />
          ) : (
            <>
              {activeNav === "Overview" && (
                <section className="role-task-strip" aria-label="Workspace tasks">
                  <div>
                    <p className="console-breadcrumb">{session.role} workspace</p>
                    <h2>{session.role === "Admin"
                      ? "Administration tasks"
                      : session.role === "Operations"
                        ? "Operations tasks"
                        : session.role === "Driver"
                          ? "Today’s work"
                          : "Your services"}</h2>
                  </div>
                  <div className="role-task-grid">
                    {(session.role === "Admin"
                      ? [
                          ["Pending account reviews", "3", "Users"],
                          ["Permission changes", "2", "Users"],
                          ["Access audit", "Due today", "Analytics"]
                        ]
                      : session.role === "Operations"
                        ? [
                            ["Consignment exceptions", "7", "Shipments"],
                            ["Fleet status", "42 on duty", "Fleet"],
                            ["Dispatch approvals", "5", "Shipments"]
                          ]
                        : session.role === "Driver"
                          ? [
                              ["Assigned trips", "4", "My trips"],
                              ["Open shipment", "QT-24891", "Shipments"],
                              ["Location sharing", "Off", "Live map"]
                            ]
                          : [
                              ["Track consignment", "QT-24891", "Track shipment"],
                              ["Active orders", "2", "My orders"],
                              ["Support notices", "1", "Notifications"]
                            ]).map(([title, value, target]) => (
                              <button
                                type="button"
                                key={title}
                                onClick={() => setActiveNav(target)}
                              >
                                <span>{title}</span>
                                <b>{value}</b>
                                <ChevronRight size={15} />
                              </button>
                            ))}
                  </div>
                </section>
              )}
              <section className="console-heading">
                <div>
                  <p className="console-breadcrumb">Operations / {activeNav}</p>
                  <h1>{activeNav === "Overview" ? "Operations overview" : activeNav}</h1>
                  <p>Tuesday, 22 December · Andhra Pradesh network · Demonstration data</p>
                </div>
                {session.role !== "Customer" && <button type="button" className="console-primary" onClick={() => {
                  if (activeNav === "Users") setAddUserOpen(true);
                  else setActiveNav("Shipments");
                  setNewShipmentOpen(activeNav !== "Users");
                }}><Plus size={16} /> New record</button>}
              </section>

              <section className="console-metrics">
                <article><small>Open consignments</small><b>128</b><span>12 require attention</span></article>
                <article><small>Vehicles on duty</small><b>42</b><span>86% of assigned fleet</span></article>
                <article><small>Pending approvals</small><b>7</b><span>3 overdue for review</span></article>
                <article><small>On-time movements</small><b>94.8%</b><span>Current reporting period</span></article>
              </section>

              <section className="console-grid">
                <article className="console-panel">
                  <div className="console-panel-title"><div><h2>Attention required</h2><p>Items requiring a review or action.</p></div><button type="button" className="console-filter" onClick={() => setActiveNav("Shipments")}>View all</button></div>
                  <div className="exception-list">
                    <div><AlertTriangle /><b>Route delay</b><span>QT-17 · Guntur corridor · 24 minute estimate</span><small>18 min ago</small></div>
                    <div><AlertTriangle /><b>Approval pending</b><span>New driver account awaiting verification</span><small>32 min ago</small></div>
                    <div><CloudSun /><b>Weather advisory</b><span>Heavy rain reported near coastal Guntur</span><small>1 hr ago</small></div>
                  </div>
                </article>
                <article className="console-panel">
                  <div className="console-panel-title"><div><h2>Network status</h2><p>Assigned regional movements.</p></div></div>
                  <div className="network-status">
                    <div><b>Vijayawada</b><span>18 active</span></div>
                    <div><b>Guntur</b><span>14 active</span></div>
                    <div><b>Amaravati</b><span>9 active</span></div>
                    <div><b>Tenali</b><span>6 active</span></div>
                  </div>
                </article>
              </section>

              <section className="console-panel">
                <div className="console-panel-title"><div><h2>Recent consignments</h2><p>Latest records submitted or updated.</p></div><button type="button" className="console-filter" onClick={() => setActiveNav("Shipments")}>View all</button></div>
                <div className="table-wrap">
                  <table className="console-table">
                    <thead><tr><th>Reference</th><th>Customer</th><th>Route</th><th>Assigned to</th><th>Status</th><th>Updated</th></tr></thead>
                    <tbody>
                      {visibleShipments.map(shipment => (
                        <tr key={shipment.id}><td><b>{shipment.id}</b></td><td>{shipment.customer}</td><td>{shipment.route}</td><td>{shipment.driver}</td><td><StatusPill status={shipment.status} /></td><td>{shipment.eta}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
