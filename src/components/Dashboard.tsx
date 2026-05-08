import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Droplet, 
  Navigation,
  ArrowUpRight,
  Plus,
  Car
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Vehicle, RefuelEntry } from '../types';
import { format, parseISO } from 'date-fns';

interface DashboardProps {
  vehicles: Vehicle[];
  entries: RefuelEntry[];
}

export default function Dashboard({ vehicles, entries }: DashboardProps) {
  const isDark = typeof window !== 'undefined' && window.document.documentElement.classList.contains('dark');
  
  const stats = useMemo(() => {
    if (entries.length === 0) return { totalSpent: 0, avgL100: 0, totalLiters: 0, distance: 0 };
    
    const totalSpent = entries.reduce((acc, sum) => acc + sum.totalCost, 0);
    const totalLiters = entries.reduce((acc, sum) => acc + sum.amount, 0);
    
    let totalTrackedDistance = 0;
    let totalTrackedLitersUsed = 0;

    vehicles.forEach(v => {
      const vEntries = [...entries]
        .filter(e => e.vehicleId === v.id)
        .sort((a, b) => a.odometer - b.odometer);
      
      if (vEntries.length > 1) {
        const vDistance = vEntries[vEntries.length - 1].odometer - vEntries[0].odometer;
        // Total fuel used across all recorded trips = sum of all liters except the first one
        // (The first fill amount was consumed *before* the first odometer reading we have)
        const vLitersUsed = vEntries.slice(1).reduce((sum, e) => sum + e.amount, 0);
        totalTrackedDistance += vDistance;
        totalTrackedLitersUsed += vLitersUsed;
      }
    });

    // Precise overall average L/100km
    const avgL100 = totalTrackedDistance > 0 ? (totalTrackedLitersUsed / totalTrackedDistance) * 100 : 0;
    const distance = totalTrackedDistance;

    return { totalSpent, avgL100, totalLiters, distance };
  }, [entries, vehicles]);

  const chartData = useMemo(() => {
    // Sort entries globally by date for the trend
    const sorted = [...entries].sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());
    
    return sorted
      .slice(-10)
      .map(entry => {
        // Calculate efficiency for this entry specifically
        const vehicleEntries = entries
          .filter(e => e.vehicleId === entry.vehicleId)
          .sort((a, b) => b.odometer - a.odometer);
        
        const entryIdx = vehicleEntries.findIndex(e => e.id === entry.id);
        const prevEntry = vehicleEntries[entryIdx + 1];
        
        let efficiency = 0;
        if (prevEntry) {
          const distance = entry.odometer - prevEntry.odometer;
          if (distance > 0) {
            efficiency = (entry.amount / distance) * 100;
          }
        }

        return {
          date: format(parseISO(entry.date), 'MMM dd'),
          cost: entry.totalCost,
          liters: entry.amount,
          efficiency: efficiency > 0 ? parseFloat(efficiency.toFixed(2)) : null
        };
      });
  }, [entries]);

  const vehicleStats = useMemo(() => {
    return vehicles.map(v => {
      const vEntries = entries.filter(e => e.vehicleId === v.id);
      const total = vEntries.reduce((acc, e) => acc + e.totalCost, 0);
      return { name: `${v.brand} ${v.model}`, total };
    });
  }, [vehicles, entries]);

  if (vehicles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 bg-bg-surface rounded-2xl flex items-center justify-center mb-6 border border-border-main">
          <Car size={40} className="text-text-muted" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No vehicles in your garage</h2>
        <p className="text-text-muted max-w-md">Start by adding your first vehicle to begin tracking your fuel consumption and efficiency performance.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold tracking-tight mb-2">Performance Dashboard</h2>
        <p className="text-text-muted">Real-time analysis of your fleet's fuel metrics.</p>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<DollarSign className="text-brand" size={20} />}
          label="Total Investment" 
          value={`${stats.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })} Da`} 
          subtext="Total lifetime cost"
        />
        <StatCard 
          icon={<TrendingUp className="text-cyan-400" size={20} />}
          label="Avg Consumption" 
          value={`${stats.avgL100.toFixed(2)}`} 
          unit="L/100km"
          subtext="Overall efficiency"
        />
        <StatCard 
          icon={<Droplet className="text-blue-400" size={20} />}
          label="Fuel Consumed" 
          value={`${stats.totalLiters.toFixed(1)}`} 
          unit="L"
          subtext="Total liters used"
        />
        <StatCard 
          icon={<Navigation className="text-purple-400" size={20} />}
          label="Driven Distance" 
          value={`${stats.distance.toLocaleString()}`} 
          unit="km"
          subtext="Tracked range"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Primary Chart */}
        <div className="lg:col-span-2 data-card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">Spending Trends</h3>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-brand/10 text-brand text-[10px] font-bold rounded-full border border-brand/20">LAST 10 ENTRIES</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#27272a" : "#e4e4e7"} vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke={isDark ? "#71717a" : "#a1a1aa"} 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke={isDark ? "#71717a" : "#a1a1aa"} 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `${val} Da`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#18181b' : '#ffffff', 
                    border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`, 
                    borderRadius: '12px',
                    color: isDark ? '#f4f4f5' : '#18181b'
                  }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="cost" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCost)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Efficiency Chart */}
        <div className="lg:col-span-2 data-card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">Efficiency Trends</h3>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-cyan-400/10 text-cyan-400 text-[10px] font-bold rounded-full border border-cyan-400/20">L/100KM</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorEff" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#27272a" : "#e4e4e7"} vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke={isDark ? "#71717a" : "#a1a1aa"} 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke={isDark ? "#71717a" : "#a1a1aa"} 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#18181b' : '#ffffff', 
                    border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`, 
                    borderRadius: '12px',
                    color: isDark ? '#f4f4f5' : '#18181b'
                  }}
                  itemStyle={{ color: '#22d3ee' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="efficiency" 
                  stroke="#22d3ee" 
                  strokeWidth={3}
                  connectNulls
                  fillOpacity={1} 
                  fill="url(#colorEff)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Stat: Distribution */}
        <div className="data-card space-y-6">
          <h3 className="font-semibold text-lg">Expense by Vehicle</h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleStats} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#27272a" : "#e4e4e7"} horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke={isDark ? "#71717a" : "#a1a1aa"} 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  width={80}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#18181b' : '#ffffff', 
                    border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`, 
                    borderRadius: '12px',
                    color: isDark ? '#f4f4f5' : '#18181b'
                  }}
                />
                <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                  {vehicleStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#10b981' : '#22d3ee'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            {vehicleStats.map((v, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-bg-base border border-border-main">
                    <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${i % 2 === 0 ? 'bg-brand' : 'bg-cyan-400'}`} />
                        <span className="text-sm font-medium">{v.name}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-text-muted">{v.total.toFixed(2)} Da</span>
                </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, unit, subtext }: { icon: React.ReactNode, label: string, value: string, unit?: string, subtext?: string }) {
  return (
    <div className="data-card group">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-bg-base rounded-lg group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <ArrowUpRight size={14} className="text-text-muted opacity-50" />
      </div>
      <p className="text-text-muted text-[10px] font-bold uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-1 mb-1">
        <h4 className="text-2xl font-mono font-bold tracking-tight text-text-main">{value}</h4>
        {unit && <span className="text-xs text-text-muted font-bold">{unit}</span>}
      </div>
      <p className="text-[10px] text-text-muted/60 font-semibold">{subtext}</p>
    </div>
  );
}
