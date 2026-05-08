import React, { useState } from 'react';
import { 
  Calendar, 
  Droplet, 
  Tag, 
  Milestone,
  Fuel,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vehicle, RefuelEntry } from '../types';
import { format } from 'date-fns';

interface FuelEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicles: Vehicle[];
  onAdd: (e: RefuelEntry) => void;
}

const FUEL_PRICE = 47;

export default function FuelEntryModal({ isOpen, onClose, vehicles, onAdd }: FuelEntryModalProps) {
  const [newEntry, setNewEntry] = useState({
    vehicleId: vehicles[0]?.id || '',
    date: format(new Date(), 'yyyy-MM-dd'),
    cost: '',
    odometer: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.vehicleId || !newEntry.cost || !newEntry.odometer) return;

    const cost = parseFloat(newEntry.cost);
    const price = FUEL_PRICE;
    const amount = cost / price;
    
    onAdd({
      id: crypto.randomUUID(),
      vehicleId: newEntry.vehicleId,
      date: newEntry.date,
      amount: amount,
      pricePerUnit: price,
      odometer: parseInt(newEntry.odometer),
      totalCost: cost
    });
    
    onClose();
    setNewEntry(prev => ({ ...prev, cost: '', odometer: '' }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="w-full max-w-2xl bg-bg-surface border border-border-main rounded-[2.5rem] relative z-10 shadow-2xl flex overflow-hidden"
          >
              {/* Left Side: Visual/Context */}
              <div className="hidden md:block w-1/3 bg-bg-base p-8 border-r border-border-main relative text-text-main">
                  <div className="absolute inset-0 opacity-5 flex items-center justify-center overflow-hidden pointer-events-none">
                      <Fuel size={200} className="scale-150 rotate-12" />
                  </div>
                  <div className="relative z-10 space-y-6">
                      <div className="w-12 h-12 bg-brand rounded-2xl flex items-center justify-center shadow-lg">
                          <Fuel className="text-zinc-950" size={24} />
                      </div>
                      <h3 className="text-2xl font-bold leading-tight">Replenish Energy</h3>
                      <p className="text-text-muted text-sm">Please provide accurate transaction details for optimized analytics calculation.</p>
                      <div className="space-y-4 pt-4">
                          <div className="flex gap-3">
                              <div className="w-5 h-5 rounded overflow-hidden bg-brand/20 flex items-center justify-center"><Info size={12} className="text-brand" /></div>
                              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Sync Active</span>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Right Side: Form */}
              <form onSubmit={handleSubmit} className="flex-1 p-8 space-y-6 bg-bg-surface">
                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2 col-span-2 md:col-span-1">
                          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Vehicle Selection</label>
                          <select 
                              value={newEntry.vehicleId}
                              onChange={e => setNewEntry({...newEntry, vehicleId: e.target.value})}
                              className="w-full bg-bg-base border border-border-main text-text-main rounded-2xl py-3 px-4 focus:ring-1 focus:ring-brand outline-none transition-all font-medium appearance-none"
                          >
                              {vehicles.map(v => (
                                  <option key={v.id} value={v.id}>{v.brand} {v.model}</option>
                              ))}
                          </select>
                      </div>
                      <div className="space-y-2 col-span-2 md:col-span-1">
                          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Transaction Date</label>
                          <div className="relative">
                              <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                              <input 
                                  type="date"
                                  value={newEntry.date}
                                  onChange={e => setNewEntry({...newEntry, date: e.target.value})}
                                  className="w-full bg-bg-base border border-border-main text-text-main rounded-2xl py-3 px-4 focus:ring-1 focus:ring-brand outline-none transition-all font-mono"
                              />
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                          <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Total Cost (Da)</label>
                          <div className="relative">
                              <Tag className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                              <input 
                                  required
                                  type="number"
                                  step="0.01"
                                  placeholder="5000.00"
                                  value={newEntry.cost}
                                  onChange={e => setNewEntry({...newEntry, cost: e.target.value})}
                                  className="w-full bg-bg-base border border-border-main text-brand rounded-2xl py-3 px-4 focus:ring-1 focus:ring-brand outline-none transition-all font-mono"
                              />
                          </div>
                      </div>

                      <div className="space-y-2">
                           <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Fuel Price (Fixed)</label>
                           <div className="relative">
                               <Droplet className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted/30" size={16} />
                               <div className="w-full bg-bg-base/50 border border-border-main/50 text-text-muted/50 rounded-2xl py-3 px-4 font-mono">
                                   {FUEL_PRICE} Da / L
                               </div>
                           </div>
                      </div>
                  </div>

                  {newEntry.cost && (
                    <div className="bg-brand/5 border border-brand/20 p-4 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center">
                          <Fuel size={14} className="text-brand" />
                        </div>
                        <span className="text-sm font-medium">Calculated Volume</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-mono font-bold text-brand">
                          {(parseFloat(newEntry.cost) / FUEL_PRICE).toFixed(2)}
                        </span>
                        <span className="text-[10px] font-bold text-text-muted uppercase">Liters</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                      <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Odometer Reading (KM)</label>
                      <div className="relative">
                          <Milestone className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                          <input 
                              required
                              type="number"
                              placeholder="124500"
                              value={newEntry.odometer}
                              onChange={e => setNewEntry({...newEntry, odometer: e.target.value})}
                              className="w-full bg-bg-base border border-border-main text-text-main rounded-2xl py-3 px-4 focus:ring-1 focus:ring-brand outline-none transition-all font-mono font-bold"
                          />
                      </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                      <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
                      <button type="submit" className="btn-primary flex-[2] py-3 text-sm justify-center">Record Transaction</button>
                  </div>
              </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
