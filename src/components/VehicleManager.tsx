import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Car as CarIcon, 
  Zap, 
  PlusCircle,
  Activity,
  Download,
  Edit2,
  ChevronDown,
  LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vehicle } from '../types';
import { cn, exportToCSV, exportToExcel } from '../lib/utils';
import { VEHICLE_BRANDS } from '../constants/vehicleData';
import GWMLogo from './GWMLogo';

interface VehicleManagerProps {
  vehicles: Vehicle[];
  onAdd: (v: Vehicle) => void;
  onUpdate: (v: Vehicle) => void;
  onDelete: (id: string) => void;
}

export default function VehicleManager({ vehicles, onAdd, onUpdate, onDelete }: VehicleManagerProps) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ brand: '', model: '', puissance: '' });

  const selectedBrandData = useMemo(() => {
    return VEHICLE_BRANDS.find(b => b.name === form.brand);
  }, [form.brand]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ brand: '', model: '', puissance: '' });
    setShowModal(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditingId(v.id);
    setForm({ brand: v.brand, model: v.model, puissance: v.puissance });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.brand || !form.model || !form.puissance) return;
    
    if (editingId) {
      const existing = vehicles.find(v => v.id === editingId);
      if (existing) {
        onUpdate({
          ...existing,
          brand: form.brand,
          model: form.model,
          puissance: form.puissance,
        });
      }
    } else {
      onAdd({
        id: crypto.randomUUID(),
        brand: form.brand,
        model: form.model,
        puissance: form.puissance,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`
      });
    }
    
    setShowModal(false);
  };

  const handleExportCSV = () => {
    const exportData = vehicles.map(v => ({
      Brand: v.brand,
      Model: v.model,
      Power: v.puissance,
      ID: v.id
    }));
    exportToCSV(exportData, `vehicles_garage_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportExcel = () => {
    const exportData = vehicles.map(v => ({
      Brand: v.brand,
      Model: v.model,
      Power: v.puissance,
      ID: v.id
    }));
    exportToExcel(exportData, `vehicles_garage_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Fleet Management</h2>
          <p className="text-text-muted">Add and monitor your vehicles specifications.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExportCSV}
            disabled={vehicles.length === 0}
            className={cn("btn-secondary", vehicles.length === 0 && "opacity-50 cursor-not-allowed")}
          >
            <Download size={18} />
            Export CSV
          </button>
          <button 
            onClick={handleExportExcel}
            disabled={vehicles.length === 0}
            className={cn("btn-secondary", vehicles.length === 0 && "opacity-50 cursor-not-allowed")}
          >
            <Download size={18} />
            Export XLSX
          </button>
          <button 
            onClick={openAdd}
            className="btn-primary"
          >
            <Plus size={18} />
            Add Vehicle
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {vehicles.map((vehicle) => (
            <motion.div
              layout
              key={vehicle.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="data-card group relative overflow-hidden"
            >
              <div 
                className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 opacity-5 group-hover:opacity-10 transition-opacity"
                style={{ color: vehicle.color }}
              >
                <GWMLogo size={128} />
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-bg-surface flex items-center justify-center border border-border-main shadow-sm">
                  <GWMLogo className="text-brand" size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">{vehicle.brand} {vehicle.model}</h3>
                  <div className="flex items-center gap-1 text-text-muted text-[10px] uppercase font-bold tracking-widest mt-0.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: vehicle.color }} />
                    Active Tracker
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="p-3 rounded-xl bg-bg-base border border-border-main">
                    <p className="text-[10px] text-text-muted font-bold uppercase mb-1">Engine Output</p>
                    <div className="flex items-center gap-1.5">
                        <Zap size={14} className="text-orange-400" />
                        <span className="font-mono font-bold">{vehicle.puissance} HP</span>
                    </div>
                </div>
                <div className="p-3 rounded-xl bg-bg-base border border-border-main">
                    <p className="text-[10px] text-text-muted font-bold uppercase mb-1">Configuration</p>
                    <div className="flex items-center gap-1.5">
                        <Activity size={14} className="text-brand" />
                        <span className="font-mono font-bold uppercase text-[10px]">Tracked</span>
                    </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button 
                  onClick={() => openEdit(vehicle)}
                  className="p-2 text-text-muted hover:text-brand hover:bg-brand/10 rounded-lg transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => onDelete(vehicle.id)}
                  className="p-2 text-text-muted hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {vehicles.length === 0 && !showModal && (
          <button 
            onClick={openAdd}
            className="border-2 border-dashed border-border-main rounded-2xl h-[220px] flex flex-col items-center justify-center gap-4 text-text-muted hover:border-brand/30 hover:bg-brand/5 transition-all group"
          >
            <div className="p-4 bg-bg-surface rounded-full group-hover:scale-110 transition-transform shadow-sm">
              <PlusCircle size={32} />
            </div>
            <span className="font-medium">Acquire New Vehicle</span>
          </button>
        )}
      </div>

      {/* Modal Add/Edit Vehicle */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-bg-surface border border-border-main p-8 rounded-[2.5rem] relative z-10 shadow-2xl"
            >
              <h3 className="text-2xl font-bold mb-6">
                {editingId ? 'Modify Fleet Member' : 'New Vehicle Specifications'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Brand</label>
                    <div className="relative">
                      <LayoutGrid className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                      <select 
                        required
                        value={form.brand}
                        onChange={e => setForm({...form, brand: e.target.value, model: ''})}
                        className="w-full bg-bg-base border border-border-main text-text-main rounded-2xl py-3 pl-12 pr-10 focus:ring-1 focus:ring-brand outline-none transition-all font-medium appearance-none"
                      >
                        <option value="">Select Brand</option>
                        {VEHICLE_BRANDS.map(b => (
                          <option key={b.name} value={b.name}>{b.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" size={16} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Model</label>
                    <div className="relative">
                      <CarIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                      <select 
                        required
                        disabled={!form.brand}
                        value={form.model}
                        onChange={e => setForm({...form, model: e.target.value})}
                        className="w-full bg-bg-base border border-border-main text-text-main rounded-2xl py-3 pl-12 pr-10 focus:ring-1 focus:ring-brand outline-none transition-all font-medium appearance-none disabled:opacity-50"
                      >
                        <option value="">Select Model</option>
                        {selectedBrandData?.models.map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" size={16} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest pl-1">Engine Power (HP/kW)</label>
                  <div className="relative">
                    <Zap className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                    <input 
                      required
                      placeholder="e.g. 510"
                      value={form.puissance}
                      onChange={e => setForm({...form, puissance: e.target.value})}
                      className="w-full bg-bg-base border border-border-main rounded-2xl py-3 pl-12 pr-4 focus:ring-1 focus:ring-brand outline-none transition-all font-mono font-bold text-text-main"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 py-3 text-sm">Cancel</button>
                  <button type="submit" className="btn-primary flex-[2] py-3 text-sm justify-center">
                    {editingId ? 'Update Specifications' : 'Commission Vehicle'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
