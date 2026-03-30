import { useState, useEffect } from 'react';
import { Activity, MapPin, AlertTriangle, BatteryMedium, Wifi, User, HeartPulse, RefreshCw, Shield } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase, ref, onValue, push, set } from "firebase/database"; // <-- ADDED THIS!

// --- YOUR FIREBASE CONFIGURATION ---
// --- YOUR SECURE FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getDatabase(app); // <-- ADDED THIS!

export default function App() {
  const [alerts, setAlerts] = useState([]);
  const [sensors, setSensors] = useState({ ax: 0, ay: 0, az: 0 });
  const [isOnline, setIsOnline] = useState(false);

  // --- REAL-TIME DATABASE LISTENERS ---
  useEffect(() => {
    // 1. Listen for Sensor Telemetry
    const sensorRef = ref(db, 'sensors');
    onValue(sensorRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSensors({ ax: data.ax || 0, ay: data.ay || 0, az: data.az || 0 });
        setIsOnline(true);
      }
    });

    // 2. Listen for Alerts
    const alertsRef = ref(db, 'alerts');
    onValue(alertsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convert Firebase object into an array and reverse it (newest on top)
        const alertsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).reverse();
        setAlerts(alertsArray);
      } else {
        setAlerts([]);
      }
    });
  }, []);

  // --- UPGRADED SIMULATION TOOL ---
  // This now actually writes to Firebase to test the connection!
  const simulateAlert = () => {
    const alertsRef = ref(db, 'alerts');
    const newAlertRef = push(alertsRef);
    set(newAlertRef, {
      type: 'FALL',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      message: 'Simulated Fall Detected (Cloud Test)',
      lat: 18.5225 + (Math.random() * 0.01 - 0.005), // Slightly randomizes location
      lng: 73.8540 + (Math.random() * 0.01 - 0.005)
    });
  };

  const mapCenter = [18.5204, 73.8567]; // Pune

  return (
    <div className="min-h-screen bg-[#080b12] text-slate-200 font-sans p-4 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gray-900 via-[#080b12] to-[#080b12]">
      
      {/* HEADER COMMAND CENTER */}
      <header className="flex justify-between items-center bg-[#111625]/80 backdrop-blur-md p-4 rounded-2xl border border-gray-800 mb-5 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Activity className="text-emerald-400 w-8 h-8 z-10 relative" />
            <div className="absolute inset-0 bg-emerald-500 blur-lg opacity-40 animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-widest text-white drop-shadow-md">
              SENTRI<span className="text-emerald-500">PULSE</span>
            </h1>
            <p className="text-xs text-gray-400 tracking-widest uppercase">Guardian Wear Telemetry</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button onClick={simulateAlert} className="flex items-center gap-2 text-blue-400 bg-blue-950/30 px-4 py-2 rounded-lg border border-blue-800/50 hover:bg-blue-900/50 transition-all text-sm font-bold shadow-[0_0_10px_rgba(59,130,246,0.2)]">
            <RefreshCw className="w-4 h-4" /> Simulate Signal
          </button>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border shadow-lg ${isOnline ? 'text-emerald-400 bg-emerald-950/30 border-emerald-800/50' : 'text-red-400 bg-red-950/30 border-red-800/50'}`}>
            <Wifi className={`w-4 h-4 ${isOnline ? 'animate-pulse' : ''}`} />
            <span className="font-bold text-sm">{isOnline ? 'Device Online' : 'Awaiting Connection'}</span>
          </div>
          <div className="flex items-center gap-2 text-yellow-400 bg-yellow-950/30 px-4 py-2 rounded-lg border border-yellow-800/50">
            <BatteryMedium className="w-4 h-4" />
            <span className="font-bold text-sm">84%</span>
          </div>
        </div>
      </header>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-130px)]">
        
        {/* LEFT PANEL: PROFILE & TELEMETRY */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          <div className="bg-[#111625]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5 shadow-xl">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <User className="w-4 h-4" /> Monitored Subject
            </h2>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold shadow-lg shadow-indigo-500/30">
                JD
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">Jane Doe</h3>
                <p className="text-xs text-gray-400">Device ID: SP-ESP32-001</p>
              </div>
            </div>
          </div>

          <div className="bg-[#111625]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5 shadow-xl flex-grow">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-rose-400" /> Live MPU6050 Data
            </h2>
            <div className="space-y-4">
              <div className="bg-black/40 p-3 rounded-lg border border-gray-800/50 flex justify-between items-center">
                <span className="text-gray-500 font-mono text-sm">Acc_X</span>
                <span className="font-mono text-emerald-400">{sensors.ax}</span>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-gray-800/50 flex justify-between items-center">
                <span className="text-gray-500 font-mono text-sm">Acc_Y</span>
                <span className="font-mono text-emerald-400">{sensors.ay}</span>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-gray-800/50 flex justify-between items-center">
                <span className="text-gray-500 font-mono text-sm">Acc_Z</span>
                <span className="font-mono text-blue-400">{sensors.az}</span>
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE PANEL: ALERTS */}
        <div className="lg:col-span-4 bg-[#111625]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-5 shadow-xl flex flex-col">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-500 w-4 h-4" /> Incident Log
          </h2>
          
          <div className="overflow-y-auto pr-2 space-y-4 flex-grow">
            {alerts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-600">
                <Shield className="w-12 h-12 mb-2 opacity-20" />
                <p>Monitoring active. No threats.</p>
              </div>
            ) : (
              alerts.map((alert, index) => (
                <div 
                  key={alert.id} 
                  className={`p-4 rounded-xl border-l-4 shadow-lg transition-all duration-500 ${
                    index === 0 ? 'animate-in slide-in-from-top-4 fade-in' : ''
                  } ${
                    alert.type === 'PANIC' 
                      ? 'bg-red-950/20 border-red-500 text-red-200 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                      : 'bg-orange-950/20 border-orange-500 text-orange-200 shadow-[0_0_20px_rgba(249,115,22,0.1)]'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-black tracking-wider text-sm">{alert.type} DETECTED</span>
                    <span className="text-xs font-mono bg-black/50 px-2 py-1 rounded-md">{alert.time}</span>
                  </div>
                  <p className="text-sm opacity-80">{alert.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT PANEL: MAP */}
        <div className="lg:col-span-5 bg-[#111625]/80 backdrop-blur-md rounded-2xl border border-gray-800 p-4 shadow-xl flex flex-col relative">
          <div className="w-full flex-grow rounded-xl overflow-hidden border border-gray-700/50 relative z-0">
            <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%', backgroundColor: '#0B0F19' }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; CARTO'
              />
              {alerts.map(alert => (
                <div key={alert.id}>
                  <Circle 
                    center={[alert.lat, alert.lng]} 
                    pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.2 }} 
                    radius={300} 
                  />
                  <Marker position={[alert.lat, alert.lng]}>
                    <Popup>
                      <strong className="text-red-600">{alert.type} ALERT</strong> <br/> {alert.time}
                    </Popup>
                  </Marker>
                </div>
              ))}
            </MapContainer>
          </div>
        </div>

      </div>
    </div>
  );
}