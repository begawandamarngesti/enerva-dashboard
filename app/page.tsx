"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { 
  Zap, Leaf, ShieldAlert, DollarSign, User, 
  BarChart3, Layers
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, LabelList
} from 'recharts';

export default function EnervaHighPerformanceDashboard() {
  const [user] = useState({
    nama: "Abdul Damar Manda Property",
    email: "Aruna123@gmail.com",
    token: "Aktif sampai 2 tahun"
  });

  const [perovskiteArea, setPerovskiteArea] = useState(191); 
  const [cigsArea, setCigsArea] = useState(228); 

  const WP_P = 240; 
  const WP_C = 200;
  const SUN_HOURS = 4.5;
  const PLN_RATE = 1444.70;
  const CARBON_FACTOR = 0.757;
  const CARBON_PRICE_IDR = 52295;

  const ehari = ((perovskiteArea * WP_P) + (cigsArea * WP_C)) / 1000 * SUN_HOURS;
  const ebulan = ehari * 30;
  const etahun = ehari * 365;
  const reduksiTonTahun = (etahun * CARBON_FACTOR / 1000);
  const vpln_bulanan = ebulan * PLN_RATE;
  const nilaiKarbonTergadang = reduksiTonTahun * CARBON_PRICE_IDR;
  const avgEfficiency = ((perovskiteArea * 24) + (cigsArea * 20)) / (perovskiteArea + cigsArea || 1);

  const projectionTrendData = [
    { bulan: 'Jan', prod: 110 },
    { bulan: 'Feb', prod: 145 },
    { bulan: 'Mar', prod: 190 },
    { bulan: 'Apr', prod: 240 },
    { bulan: 'Mei', prod: 310 },
    { bulan: 'Jun', prod: 420 },
  ];

  const productionData = [
    { jam: '06:00', prod: 10, cons: 80 },
    { jam: '09:00', prod: 150, cons: 120 },
    { jam: '12:00', prod: 290, cons: 150 },
    { jam: '15:00', prod: 210, cons: 140 },
    { jam: '18:00', prod: 20, cons: 200 },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans p-4 md:p-8">
      
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-slate-100 pb-6">
        <div className="flex items-center gap-4">
          <img 
            src="/logo-enerva.png" 
            alt="Enerva Logo" 
            className="h-16 w-auto object-contain" 
          />
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-[#003B95] leading-none uppercase">
              ENERVA <span className="text-slate-400 font-light text-lg italic uppercase tracking-widest ml-2">Smart Energy Ecosystem</span>
            </h1>
            <p className="text-[#F97316] text-sm font-bold tracking-[0.1em] uppercase mt-1">Building Integration Monitoring</p>
          </div>
        </div>
        
        <button className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-2xl transition-all">
          <div className="bg-[#003B95] p-2 rounded-xl text-white">
            <User size={24} />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-bold text-[#003B95]">{user.nama}</h4>
            <p className="text-[10px] text-slate-500">{user.email}</p>
          </div>
        </button>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        <div className="xl:col-span-8 space-y-6">
          <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95]"><Zap className="text-[#F97316]" /> ENERGY MONITORING</h2>
              <span className="bg-orange-50 text-[#F97316] text-[10px] px-2 py-1 rounded-full border border-orange-100 font-bold uppercase">Live Data</span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Hari Ini", val: "145.2", unit: "kWh" },
                { label: "Bulan Ini", val: "4,320", unit: "kWh" },
                { label: "Total Sejak Awal", val: "62,890", unit: "kWh" },
                { label: "Efisien Hari Ini", val: "22.4", unit: "%" },
                { label: "Peak Time", val: "12:15", unit: "WIB" },
                { label: "Eksport PLN", val: "12.5", unit: "kWh" },
                { label: "Real-time Output", val: "4,200", unit: "Watt" },
                { label: "Cons vs Prod", val: "-15", unit: "%" },
              ].map((item, i) => (
                <div key={i} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl hover:border-blue-200 transition-colors">
                  <p className="text-[10px] text-slate-400 uppercase font-black mb-1">{item.label}</p>
                  <p className="text-xl font-mono font-bold text-[#003B95]">{item.val} <span className="text-xs text-slate-400 font-normal">{item.unit}</span></p>
                </div>
              ))}
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={productionData}>
                  <defs>
                    <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#003B95" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#003B95" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="jam" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="prod" name="Produksi" stroke="#003B95" fillOpacity={1} fill="url(#colorProd)" strokeWidth={3} />
                  <Area type="monotone" dataKey="cons" name="Konsumsi" stroke="#F97316" fill="none" strokeDasharray="5 5" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95]"><Leaf size={20}/> CARBON & ESG METRICS</h2>
              <button className="text-[10px] font-black text-[#F97316] border border-orange-200 px-3 py-1 rounded-md hover:bg-orange-50 transition-colors uppercase">
                Download Report
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: "Reduksi Hari Ini", val: "109.9", unit: "kg" },
                { label: "Reduksi Bulan Ini", val: "3.2", unit: "ton" },
                { label: "Carbon Credit", val: "532", unit: "Unit" },
                { label: "ESG Score", val: "AA+", unit: "Rating" },
                { label: "Net Zero Target", val: "42", unit: "%" },
                { label: "Setara Pohon", val: "2,450", unit: "Pohon" },
                { label: "Hemat BBM", val: "1,200", unit: "Liter" },
                { label: "IDX Carbon Price", val: "52,295", unit: "IDR" },
                { label: "Monthly Report", val: "Ready", unit: "" },
                { label: "Reduksi Total", val: "128", unit: "ton" },
              ].map((item, i) => (
                <div key={i} className="bg-white border border-slate-100 p-3 rounded-xl hover:shadow-md transition-shadow">
                  <p className="text-[9px] text-slate-400 uppercase mb-1 font-bold">{item.label}</p>
                  <p className="text-sm font-bold text-[#003B95]">{item.val} <span className="text-[10px] text-slate-400 font-normal">{item.unit}</span></p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-[#003B95]"><BarChart3 size={20} /> PANEL HEALTH PERFORMANCE</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-[#003B95] p-4 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-blue-100">
                 <p className="text-3xl font-black text-white">1,240</p>
                 <p className="text-[10px] text-blue-100 uppercase font-black">Panel Aktif</p>
              </div>
              {[
                { label: "Status Kesehatan", val: "Optimal", color: "text-emerald-600" },
                { label: "Suhu Rata-rata", val: "42.5°C", color: "text-[#F97316]" },
                { label: "Tegangan DC", val: "410V", color: "text-slate-700" },
                { label: "Tingkat Degradasi", val: "0.5%", color: "text-red-500" },
              ].map((item, i) => (
                <div key={i} className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[10px] text-slate-400 uppercase mb-1 font-black">{item.label}</p>
                  <p className={`text-lg font-bold ${item.color}`}>{item.val}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
              <ShieldAlert className="text-red-500" size={18} />
              <p className="text-xs text-red-700 font-medium italic underline">Alert: Cluster B-12 memerlukan pembersihan debu rutin.</p>
            </div>
          </section>
        </div>

        <div className="xl:col-span-4 space-y-6">
          <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-[#003B95]"><DollarSign size={20} /> FINANCIAL METRICS</h2>
            <div className="space-y-4">
              {[
                { label: "Hemat Bulan Ini", val: "Rp 12.450.000", hl: true },
                { label: "Total Hemat", val: "Rp 240.890.000", hl: false },
                { label: "ROI Progress", val: "32.5%", hl: false },
                { label: "Carbon Credit Sales", val: "Rp 8.200.000", hl: false },
              ].map((item, i) => (
                <div key={i} className={`flex justify-between items-center p-3 rounded-xl border ${item.hl ? 'bg-orange-50 border-orange-100' : 'bg-slate-50 border-slate-100'}`}>
                  <span className="text-xs text-slate-500 font-black uppercase tracking-tighter">{item.label}</span>
                  <span className={`font-black ${item.hl ? 'text-[#F97316]' : 'text-[#003B95]'}`}>{item.val}</span>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-[10px] text-slate-400 mb-3 uppercase font-black tracking-widest text-center">Proyeksi Produksi (Trend Naik)</p>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projectionTrendData} margin={{ top: 20 }}>
                    <Bar dataKey="prod" fill="#003B95" radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="prod" position="top" fill="#003B95" fontSize={10} fontWeight="black" />
                    </Bar>
                    <XAxis dataKey="bulan" axisLine={false} tickLine={false} fontSize={10} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-inner">
            <h2 className="text-xl font-bold text-[#003B95] mb-6 flex items-center gap-2">
              <Layers size={20} /> PEDULI PROPERTIMU!
            </h2>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs text-slate-500 uppercase font-black tracking-widest">Perovskite Area (m²)</label>
                  <span className="text-[#003B95] font-mono font-black">{perovskiteArea} m²</span>
                </div>
                <input type="range" min="0" max="500" value={perovskiteArea} onChange={(e) => setPerovskiteArea(parseInt(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#003B95]" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-xs text-slate-500 uppercase font-black tracking-widest">CIGS Area (m²)</label>
                  <span className="text-[#F97316] font-mono font-black">{cigsArea} m²</span>
                </div>
                <input type="range" min="0" max="500" value={cigsArea} onChange={(e) => setCigsArea(parseInt(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#F97316]" />
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-sm">
                <div className="flex justify-between items-end border-b border-slate-50 pb-2">
                  <span className="text-xs text-slate-400 font-bold uppercase">Estimasi Energi/Tahun</span>
                  <span className="text-xl font-black text-[#003B95] font-mono">{Math.round(etahun).toLocaleString()} <span className="text-[10px] font-normal italic">kWh</span></span>
                </div>
                <div className="flex justify-between items-end border-b border-slate-50 pb-2">
                  <span className="text-xs text-slate-400 font-bold uppercase">Reduksi CO₂/Tahun</span>
                  <span className="text-xl font-black text-[#003B95] font-mono">{reduksiTonTahun.toFixed(2)} <span className="text-[10px] font-normal italic">Ton</span></span>
                </div>
                <div className="flex justify-between items-end border-b border-[#003B95]/10 pb-2 bg-blue-50 px-2 -mx-2 rounded-lg">
                  <span className="text-[10px] text-[#003B95] font-black uppercase">Nilai Karbon Terdagang</span>
                  <span className="text-xl font-black text-emerald-600 font-mono">Rp {Math.round(nilaiKarbonTergadang).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-xs text-slate-400 font-bold uppercase">Hemat Listrik/Bulan</span>
                  <span className="text-xl font-black text-[#F97316] font-mono">Rp {Math.round(vpln_bulanan).toLocaleString('id-ID')}</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 italic text-center leading-tight">
                *Menggunakan basis PCE 24% (Perovskite) & 20% (CIGS) dengan rata-rata 4.5 jam matahari/hari di Indonesia.
              </p>
            </div>
          </section>
        </div>
      </div>
      <footer className="mt-8 text-center text-slate-400 text-[10px] tracking-widest uppercase font-black pb-4 border-t border-slate-50 pt-4">
        © 2026 ENERVA TECHNOLOGY INDONESIA • SECURED BY IOT DATA NETWORK
      </footer>
    </div>
  );
}