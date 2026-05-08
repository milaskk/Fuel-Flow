import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Car, 
  Fuel, 
  History, 
  Settings,
  X,
  Sun,
  Moon,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Vehicle, RefuelEntry } from './types';
import Dashboard from './components/Dashboard';
import VehicleManager from './components/VehicleManager';
import FuelLogs from './components/FuelLogs';
import FuelEntryModal from './components/FuelEntryModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'vehicles' | 'logs'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('fuel_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('fuel_vehicles');
    return saved ? JSON.parse(saved) : [];
  });
  const [entries, setEntries] = useState<RefuelEntry[]>(() => {
    const saved = localStorage.getItem('fuel_entries');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('fuel_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('fuel_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('fuel_theme', theme);
  }, [theme]);

  const addVehicle = (v: Vehicle) => setVehicles([...vehicles, v]);
  const updateVehicle = (v: Vehicle) => {
    setVehicles(vehicles.map(vehicle => vehicle.id === v.id ? v : vehicle));
  };
  const deleteVehicle = (id: string) => {
    setVehicles(vehicles.filter(v => v.id !== id));
    setEntries(entries.filter(e => e.vehicleId !== id));
  };

  const addEntry = (e: RefuelEntry) => setEntries([e, ...entries]);
  const deleteEntry = (id: string) => setEntries(entries.filter(e => e.id !== id));

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base text-text-main transition-colors duration-300">
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 border-r border-zinc-800/50 flex flex-col bg-zinc-950/50 backdrop-blur-md transition-transform duration-300 lg:relative lg:translate-x-0 flex-shrink-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Fuel className="text-zinc-950 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">FuelFlow</h1>
              <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold">Analytics</span>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-zinc-500 hover:text-zinc-100">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
          />
          <NavItem 
            active={activeTab === 'vehicles'} 
            onClick={() => { setActiveTab('vehicles'); setIsSidebarOpen(false); }}
            icon={<Car size={20} />}
            label="Garage"
          />
          <NavItem 
            active={activeTab === 'logs'} 
            onClick={() => { setActiveTab('logs'); setIsSidebarOpen(false); }}
            icon={<History size={20} />}
            label="Fuel Logs"
          />
        </nav>

        <div className="p-6 border-t border-border-main flex items-center justify-between gap-4">
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2.5 rounded-xl bg-bg-surface border border-border-main text-text-muted hover:text-text-main hover:border-brand/50 transition-all shadow-sm"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <div className="flex-1 flex items-center gap-3 p-2 rounded-xl bg-bg-surface shadow-inner border border-border-main overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand to-cyan-400 flex-shrink-0" />
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-medium truncate">Driver Profile</p>
              <p className="text-[9px] text-text-muted uppercase font-bold tracking-wider">Elite</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative custom-scrollbar flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-border-main bg-bg-surface/50 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center">
              <Fuel className="text-zinc-950 w-5 h-5" />
            </div>
            <h1 className="font-bold tracking-tight">FuelFlow</h1>
          </div>
          <button 
            onClick={toggleSidebar}
            className="p-2 bg-bg-surface rounded-lg border border-border-main text-text-muted"
          >
            <div className="w-5 h-0.5 bg-current mb-0.5" />
            <div className="w-5 h-0.5 bg-current mb-0.5" />
            <div className="w-5 h-0.5 bg-current" />
          </button>
        </header>

        <div className="flex-1 relative">
          {/* Aesthetic Background Accents */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand/5 blur-[120px] rounded-full -mr-64 -mt-64 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full -ml-64 -mb-64 pointer-events-none" />

          <div className="p-4 md:p-8 relative z-10 max-w-7xl mx-auto w-full">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <Dashboard vehicles={vehicles} entries={entries} />
                </motion.div>
              )}

              {activeTab === 'vehicles' && (
                <motion.div
                  key="vehicles"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <VehicleManager 
                    vehicles={vehicles} 
                    onAdd={addVehicle} 
                    onUpdate={updateVehicle}
                    onDelete={deleteVehicle} 
                  />
                </motion.div>
              )}

              {activeTab === 'logs' && (
                <motion.div
                  key="logs"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <FuelLogs 
                    vehicles={vehicles} 
                    entries={entries} 
                    onDelete={deleteEntry} 
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Floating Action Button */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsLogModalOpen(true)}
          className="fixed bottom-8 right-8 w-14 h-14 bg-brand text-zinc-950 rounded-2xl shadow-[0_10px_30px_rgba(16,185,129,0.4)] flex items-center justify-center z-40 lg:bottom-12 lg:right-12"
          title="Quick Fuel Log"
        >
          <Plus size={28} strokeWidth={3} />
        </motion.button>
      </main>

      <FuelEntryModal 
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        vehicles={vehicles}
        onAdd={addEntry}
      />
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group",
        active 
          ? "bg-brand/10 text-brand shadow-[inset_0_0_20px_rgba(16,185,129,0.05)] border border-brand/20" 
          : "text-text-muted hover:text-text-main hover:bg-bg-surface/50"
      )}
    >
      <span className={cn("transition-transform duration-300", active && "scale-110")}>{icon}</span>
      <span className="font-medium text-sm">{label}</span>
      {active && (
        <motion.div 
          layoutId="active-pill"
          className="ml-auto w-1 h-4 bg-brand rounded-full shadow-[0_0_10px_rgba(16,185,129,1)]"
        />
      )}
    </button>
  );
}
