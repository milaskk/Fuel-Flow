import React, { useState } from 'react';
import { 
  Plus, 
  Calendar, 
  Droplet, 
  Tag, 
  Milestone,
  History,
  Trash2,
  ChevronRight,
  TrendingDown,
  Info,
  Fuel,
  Car,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vehicle, RefuelEntry } from '../types';
import { format, parseISO } from 'date-fns';
import { cn, exportToCSV, exportToExcel } from '../lib/utils';

interface FuelLogsProps {
  vehicles: Vehicle[];
  entries: RefuelEntry[];
  onDelete: (id: string) => void;
}

export default function FuelLogs({ vehicles, entries, onDelete }: FuelLogsProps) {
  const getExportData = () => {
    return entries.map(entry => {
      const vehicle = vehicles.find(v => v.id === entry.vehicleId);
      return {
        Date: entry.date,
        Vehicle: vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Unknown',
        'Amount (L)': entry.amount,
        'Price per L (Da)': entry.pricePerUnit,
        'Odometer (KM)': entry.odometer,
        'Total Cost (Da)': entry.totalCost
      };
    });
  };

  const handleExportCSV = () => {
    exportToCSV(getExportData(), `fuel_logs_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  };

  const handleExportExcel = () => {
    exportToExcel(getExportData(), `fuel_logs_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Fuel Logs</h2>
          <p className="text-text-muted">History of all energy replenishment operations.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExportCSV}
            disabled={entries.length === 0}
            className={cn("btn-secondary", entries.length === 0 && "opacity-50 cursor-not-allowed")}
          >
            <Download size={18} />
            Export CSV
          </button>
          <button 
            onClick={handleExportExcel}
            disabled={entries.length === 0}
            className={cn("btn-secondary", entries.length === 0 && "opacity-50 cursor-not-allowed")}
          >
            <Download size={18} />
            Export XLSX
          </button>
        </div>
      </header>

      {/* History List */}
      <div className="space-y-4">
        {entries.length === 0 ? (
          <div className="data-card flex flex-col items-center justify-center py-20 text-text-muted">
            <History size={48} className="mb-4 opacity-20" />
            <p>No historical records found for your fleet.</p>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-bg-surface border-b border-border-main">
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Vehicle</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Trip</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Amount (L)</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Price / L</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Efficiency</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">Total</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-main">
                  {entries.map((entry) => {
                    const vehicle = vehicles.find(v => v.id === entry.vehicleId);
                    
                    // Logic for efficiency: find previous entry for THIS vehicle
                    const vehicleEntries = entries
                      .filter(e => e.vehicleId === entry.vehicleId)
                      .sort((a, b) => b.odometer - a.odometer);
                    
                    const entryIdx = vehicleEntries.findIndex(e => e.id === entry.id);
                    const nextEntry = vehicleEntries[entryIdx + 1]; // "next" in sorted descending is actually the previous one in time
                    
                    let efficiency = 0;
                    let tripDistance = 0;
                    if (nextEntry) {
                      tripDistance = entry.odometer - nextEntry.odometer;
                      if (tripDistance > 0) {
                        efficiency = (entry.amount / tripDistance) * 100;
                      }
                    }

                    return (
                      <motion.tr 
                        layout 
                        key={entry.id} 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="hover:bg-bg-surface/50 transition-colors group text-text-main"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-bg-surface border border-border-main flex items-center justify-center shadow-sm">
                              <Calendar size={14} className="text-text-muted" />
                            </div>
                            <span className="font-mono text-sm whitespace-nowrap">{format(parseISO(entry.date), 'MMM dd, yyyy')}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium whitespace-nowrap">{vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Unknown'}</span>
                        </td>
                        <td className="px-6 py-4">
                          {tripDistance > 0 ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-text-main">{tripDistance.toLocaleString()}</span>
                              <span className="text-[10px] text-text-muted font-bold tracking-tighter">KM</span>
                            </div>
                          ) : (
                            <span className="text-text-muted/40 font-mono text-xs">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-brand">{entry.amount}</span>
                            <span className="text-[10px] text-text-muted font-bold tracking-tighter">L</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs text-text-muted">{entry.pricePerUnit.toFixed(3)} Da</span>
                        </td>
                        <td className="px-6 py-4">
                          {efficiency > 0 ? (
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-brand/5 border border-brand/20 w-fit">
                              <TrendingDown size={12} className="text-brand" />
                              <span className="text-[10px] font-bold font-mono text-brand text-nowrap">{efficiency.toFixed(1)} L/100</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-bg-surface border border-border-main w-fit">
                              <Info size={12} className="text-text-muted" />
                              <span className="text-[10px] font-bold font-mono text-text-muted">Initial Fill</span>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold">{entry.totalCost.toFixed(2)} Da</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => onDelete(entry.id)}
                            className="p-2 text-text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
