"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text } from '@react-three/drei';
import {
  User, Zap, Shield, RefreshCw, BarChart2, Activity, Layers, Sun,
  TrendingUp, DollarSign, Leaf, Sliders, AlertTriangle, Box,
  LayoutDashboard, SlidersHorizontal, Settings, Upload, X, CheckCircle, Calendar
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend,
  LineChart, Line
} from "recharts";

// ==========================================
// KONSTANTA GLOBAL
// ==========================================
const PSH_TAB1        = 5;          // jam/hari (Tab 1 fixed)
const PR_CIGS         = 0.78;
const PR_PEROV        = 0.85;
const ETA_CIGS        = 0.228;
const ETA_PEROV       = 0.264;
const TARIF_LISTRIK   = 1444.70;
const FAKTOR_CO2      = 0.82;
const HARGA_KARBON    = 144000;
const HARGA_UNIT_CIGS  = 1776750;
const HARGA_UNIT_PEROV = 1776750;

// ==========================================
// MOCK DATA GRAFIK (dipakai Tab 2)
// ==========================================
const mockPowerData = [
  { name: '06:00', Konsumsi: 75, Produksi: 90 },
  { name: '09:00', Konsumsi: 120, Produksi: 140 },
  { name: '12:00', Konsumsi: 210, Produksi: 280 },
  { name: '15:00', Konsumsi: 140, Produksi: 210 },
  { name: '18:00', Konsumsi: 180, Produksi: 110 },
];

const mockMonthlySavings = [
  { name: 'Jan', Hemat: 110 },
  { name: 'Feb', Hemat: 145 },
  { name: 'Mar', Hemat: 190 },
  { name: 'Apr', Hemat: 240 },
  { name: 'Mei', Hemat: 310 },
  { name: 'Jun', Hemat: 420 },
];

// ==========================================
// DATA KODE UNIK TAB 3
// ==========================================
const RAW_CODES_LIST = [
  "NX71-CIGS","TR24-CIGS","MK89-CIGS","ZV35-CIGS","QP42-CIGS","BL18-CIGS","FX63-CIGS","JW91-CIGS","HD57-CIGS","CN26-CIGS",
  "RK83-CIGS","TY14-CIGS","PL68-CIGS","VE49-CIGS","GW37-CIGS","QX52-CIGS","BM19-CIGS","ZC84-CIGS","FT73-CIGS","KV46-CIGS",
  "JP92-CIGS","LN15-CIGS","DR61-CIGS","WS38-CIGS","HG74-CIGS","XB29-CIGS","YF53-CIGS","MJ81-CIGS","VT47-CIGS","PK62-CIGS",
  "QL13-CIGS","ND86-CIGS","CZ25-CIGS","RF59-CIGS","TW41-CIGS","GS77-CIGS","HB93-CIGS","JV68-CIGS","LK34-CIGS","MX12-CIGS",
  "WN56-CIGS","BC88-CIGS","YT23-CIGS","PD49-CIGS","VR71-CIGS","KZ36-CIGS","FL95-CIGS","JW17-CIGS","NX82-CIGS","QP54-CIGS",
  "NX71-PEROV","TR24-PEROV","MK89-PEROV","ZV35-PEROV","QP42-PEROV","BL18-PEROV","FX63-PEROV","JW91-PEROV","HD57-PEROV","CN26-PEROV",
  "RK83-PEROV","TY14-PEROV","PL68-PEROV","VE49-PEROV","GW37-PEROV","QX52-PEROV","BM19-PEROV","ZC84-PEROV","FT73-PEROV","KV46-PEROV",
  "JP92-PEROV","LN15-PEROV","DR61-PEROV","WS38-PEROV","HG74-PEROV","XB29-PEROV","YF53-PEROV","MJ81-PEROV","VT47-PEROV","PK62-PEROV",
  "QL13-PEROV","ND86-PEROV","CZ25-PEROV","RF59-PEROV","TW41-PEROV","GS77-PEROV","HB93-PEROV","JV68-PEROV","LK34-PEROV","MX12-PEROV",
  "WN56-PEROV","BC88-PEROV","YT23-PEROV","PD49-PEROV","VR71-PEROV","KZ36-PEROV","FL95-PEROV","JW17-PEROV","NX82-PEROV","QP54-PEROV"
];

// ==========================================
// HELPER — hitung hari antar 2 tanggal
// ==========================================
function hariSejak(tglPasang: string): number {
  if (!tglPasang) return 0;
  const pasang = new Date(tglPasang);
  const hari = new Date();
  hari.setHours(0,0,0,0);
  pasang.setHours(0,0,0,0);
  const diff = Math.floor((hari.getTime() - pasang.getTime()) / 86400000);
  return Math.max(diff, 0);
}

function hariDalamBulanIni(tglPasang: string): number {
  if (!tglPasang) return 0;
  const pasang = new Date(tglPasang);
  const hari = new Date();
  // Jika bulan & tahun sama → hitung hari terpasang di bulan ini
  if (pasang.getFullYear() === hari.getFullYear() && pasang.getMonth() === hari.getMonth()) {
    const diff = hari.getDate() - pasang.getDate();
    return Math.max(diff, 0);
  }
  // Sudah lintas bulan → ambil hari yg sudah dilalui di bulan ini (1 s.d. hari ini)
  return hari.getDate();
}

function hariDalamTahunIni(tglPasang: string): number {
  if (!tglPasang) return 0;
  const pasang = new Date(tglPasang);
  const hari = new Date();
  const awalTahun = new Date(hari.getFullYear(), 0, 1);
  // Jika pasang di tahun ini, hitung sejak pasang
  if (pasang.getFullYear() === hari.getFullYear()) {
    const diff = Math.floor((hari.getTime() - pasang.getTime()) / 86400000);
    return Math.max(diff, 0);
  }
  // Sudah lintas tahun → hari sejak 1 Jan tahun ini
  const diff = Math.floor((hari.getTime() - awalTahun.getTime()) / 86400000);
  return Math.max(diff, 0);
}

// ==========================================
// KOMPONEN 3D MODEL KACA
// ==========================================
function ModelKaca3D({ tipe, exploded }: { tipe: string; exploded: boolean }) {
  const gap = exploded ? 0.7 : 0;
  const layersInfo = [
    { pos: 2,  label: "6mm Tempered Recycled Glass",    color: tipe === 'perovskite' ? '#fef08a' : '#e2e8f0', h: 0.06, op: 0.5,  trans: true  },
    { pos: 1,  label: "Upper Encapsulant (EVA)",          color: "#ffffff",  h: 0.02, op: 0.3,  trans: true  },
    { pos: 0,  label: tipe === 'perovskite' ? "Perovskite Cell Core" : "CIGS Thin-Film Core", color: tipe === 'perovskite' ? '#b45309' : '#1e293b', h: 0.04, op: 1, trans: false },
    { pos: -1, label: "Lower Encapsulant (EVA)",          color: "#ffffff",  h: 0.02, op: 0.3,  trans: true  },
    { pos: -2, label: "0.45mm POE Encapsulant Layer",     color: "#475569",  h: 0.05, op: 0.8,  trans: true  }
  ];
  return (
    <group rotation={[0.3, 0.5, 0]} position={[0, 0, 0]}>
      {layersInfo.map((lyr, index) => (
        <group key={index} position={[0, lyr.pos * gap, 0]}>
          <mesh>
            <boxGeometry args={[3.2, lyr.h, 3.2]} />
            {lyr.trans ? (
              <meshPhysicalMaterial color={lyr.color} transmission={0.8} roughness={0.1} transparent opacity={lyr.op} />
            ) : (
              <meshStandardMaterial color={lyr.color} metalness={0.6} roughness={0.2} />
            )}
          </mesh>
          {exploded && (
            <Text position={[2.0, 0, 0]} fontSize={0.14} color="#ffffff" anchorX="left" anchorY="middle">
              {`← ${lyr.label}`}
            </Text>
          )}
        </group>
      ))}
    </group>
  );
}

// ==========================================
// KOMPONEN MODAL FORMULIR TRANSAKSI
// ==========================================
interface TransaksiModalProps {
  jenis: 'carbon' | 'listrik';
  onClose: () => void;
  kodeUnikAktif: string;
}

function TransaksiModal({ jenis, onClose, kodeUnikAktif }: TransaksiModalProps) {
  const [form, setForm] = useState({
    namaPJ: '', jabatan: '', perusahaan: '',
    kodeEnerva: kodeUnikAktif, surel: '', pernyataan: '', file: null as File | null
  });
  const [submitted, setSubmitted] = useState(false);

  const judulJenis = jenis === 'carbon' ? 'Carbon Credit' : 'Capaian Listrik';
  const teksPernyataan = jenis === 'carbon'
    ? `Saya atas nama ${form.namaPJ || 'XXX'}, mewakili dari ${form.perusahaan || 'perusahaan atau instansi'}, bertanggung jawab atas penyerahan kewenangan transaksi penjualan credit carbon kepada perusahaan enerva`
    : `Saya atas nama ${form.namaPJ || 'XXX'}, mewakili dari ${form.perusahaan || 'perusahaan atau instansi'}, bertanggung jawab atas penyerahan kewenangan transaksi penjualan capaian listrik kepada perusahaan enerva`;

  const handleSubmit = () => {
    if (!form.namaPJ || !form.jabatan || !form.perusahaan || !form.surel || !form.pernyataan) {
      alert("Harap lengkapi semua field sebelum submit.");
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-10 max-w-md w-full text-center shadow-2xl"
        >
          <CheckCircle className="text-emerald-500 mx-auto mb-4" size={56} />
          <h3 className="text-xl font-black text-[#003B95] mb-2">Transaksi Berhasil!</h3>
          <p className="text-sm text-slate-600 font-medium leading-relaxed">
            Selamat atas transaksi anda, selanjutnya pihak enerva akan menghubungi anda dalam surel yang ada cantumkan.
          </p>
          <button onClick={onClose} className="mt-6 px-8 py-3 bg-[#003B95] text-white font-black rounded-2xl text-sm hover:bg-blue-800 transition">
            Tutup
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl my-8"
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider mb-2 ${jenis === 'carbon' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
              {jenis === 'carbon' ? '📊 IDX × ENERVA' : '⚡ PLN × ENERVA'}
            </div>
            <h3 className="text-xl font-black text-[#003B95]">Formulir Penjualan {judulJenis}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Nama Penanggung Jawab *</label>
            <input
              type="text" value={form.namaPJ}
              onChange={e => setForm({...form, namaPJ: e.target.value})}
              placeholder="Nama lengkap penanggung jawab"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] transition"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Jabatan Penanggung Jawab *</label>
            <input
              type="text" value={form.jabatan}
              onChange={e => setForm({...form, jabatan: e.target.value})}
              placeholder="Jabatan / posisi"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] transition"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Perusahaan / Instansi *</label>
            <input
              type="text" value={form.perusahaan}
              onChange={e => setForm({...form, perusahaan: e.target.value})}
              placeholder="Nama perusahaan atau instansi"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] transition"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Kode Produk ENERVA *</label>
            <input
              type="text" value={form.kodeEnerva}
              onChange={e => setForm({...form, kodeEnerva: e.target.value})}
              placeholder="Kode produk ENERVA Anda"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] transition"
            />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Surel (@gmail.com) *</label>
            <input
              type="email" value={form.surel}
              onChange={e => setForm({...form, surel: e.target.value})}
              placeholder="nama@gmail.com"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] transition"
            />
          </div>

          {/* Pernyataan */}
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Pernyataan *</label>
            <p className="text-[10px] text-slate-400 font-medium mb-2 bg-amber-50 border border-amber-100 rounded-xl p-2.5 leading-relaxed">
              📝 Tulis kembali kalimat ini: <span className="text-amber-700 font-bold italic">"{teksPernyataan}"</span>
            </p>
            <textarea
              rows={3} value={form.pernyataan}
              onChange={e => setForm({...form, pernyataan: e.target.value})}
              placeholder="Tulis ulang kalimat pernyataan di atas..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] transition resize-none"
            />
          </div>

          {/* Upload */}
          <div>
            <label className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1">Upload Dokumen (PDF/DOCX)</label>
            <label className="flex items-center gap-3 px-4 py-3 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer hover:border-[#003B95] hover:bg-blue-50/30 transition">
              <Upload size={18} className="text-slate-400" />
              <span className="text-sm font-bold text-slate-500">
                {form.file ? form.file.name : 'Klik untuk upload dokumen...'}
              </span>
              <input
                type="file" accept=".pdf,.docx" className="hidden"
                onChange={e => setForm({...form, file: e.target.files?.[0] || null})}
              />
            </label>
          </div>

          <button
            onClick={handleSubmit}
            className={`w-full py-3.5 font-black text-sm tracking-wider uppercase rounded-2xl text-white transition shadow-md mt-2 ${
              jenis === 'carbon' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#003B95] hover:bg-blue-800'
            }`}
          >
            Submit Formulir
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT
// ==========================================
// ==========================================
// TUTORIAL SYSTEM — TIPE & LANGKAH
// ==========================================
interface TutorialStep {
  id: number;
  tab: 'dashboard' | 'simulator' | 'customizer';
  title: string;
  description: string;
  // Posisi card: selalu kanan atas, tapi bisa dikustom
  cardPosition?: 'top-right' | 'center-right' | 'bottom-right';
  // Anak panah SVG menunjuk ke elemen target
  // null = tidak ada panah
  arrowTarget?: {
    // Koordinat persentase layar (0-100)
    toX: number; toY: number;
    // Label tooltip di ujung panah
    label: string;
  };
  waitForAction?: boolean;
  waitHint?: string;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 1,
    tab: 'dashboard',
    title: '👋 Selamat Datang di ENERVA!',
    description: 'Dashboard ini sahabat ENERVA gunakan untuk memantau secara real-time analitik IoT dari kaca pintar penghasil listrik ENERVA. TAPIII, Sahabat ENERVA harus kustomisasi terlebih dahulu — karena tanpa kustomisasi, hasil dashboard akan nol. Klik Selanjutnya untuk mulai kustomisasi! 🚀',
    cardPosition: 'center-right',
    arrowTarget: { toX: 18, toY: 3, label: 'Tab Dashboard ENERVA Utama' },
  },
  {
    id: 2,
    tab: 'customizer',
    title: '📅 Langkah 1 — Isi Tanggal Pemasangan',
    description: 'Isi tanggal pemasangan kaca ENERVA milik Sahabat. Contoh: pilih Desember 2025. Tanggal ini digunakan untuk menghitung capaian energi secara akurat sejak pertama kali dipasang.',
    cardPosition: 'top-right',
    arrowTarget: { toX: 25, toY: 38, label: 'Kolom Tanggal Pemasangan' },
    waitForAction: true,
    waitHint: '⏳ Silakan isi tanggal pemasangan terlebih dahulu...',
  },
  {
    id: 3,
    tab: 'customizer',
    title: '🔑 Langkah 2 — Registrasi Kode Unik',
    description: 'Masukkan Kode Registrasi ENERVA di kolom "Registrasi Kode Unik IoT Enerva". Ketik: ENERVA01, ENERVA02, ENERVA03, atau ENERVA04 — lalu klik tombol KODE. Unit CIGS dan Perovskite Sahabat akan otomatis terkoneksi! ✅',
    cardPosition: 'top-right',
    arrowTarget: { toX: 28, toY: 58, label: 'Kolom Kode Unik ENERVA' },
    waitForAction: true,
    waitHint: '⏳ Masukkan kode dan klik tombol konfirmasi terlebih dahulu...',
  },
  {
    id: 4,
    tab: 'dashboard',
    title: '📊 Langkah 3 — Lihat Hasil Dashboard',
    description: 'Yeay! Kustomisasi berhasil 🎉 Sekarang Sahabat bisa melihat produksi energi harian, penghematan listrik, hingga carbon credit secara real-time. Klik Selanjutnya untuk mengenal fitur simulator! ⚡',
    cardPosition: 'center-right',
    arrowTarget: { toX: 15, toY: 35, label: 'Panel Energy Monitoring' },
  },
  {
    id: 5,
    tab: 'simulator',
    title: '🎮 Langkah 4 — LUXON Interactive Simulator',
    description: 'Fitur ini untuk demo calon pengguna — melihat estimasi capaian energi, reduksi CO₂, hingga emisi karbon. Sahabat juga dapat memainkan komponen ENERVA secara 3D interaktif! Klik Selanjutnya untuk mengisi data estimasi. 🌱',
    cardPosition: 'center-right',
    arrowTarget: { toX: 20, toY: 3, label: 'Tab LUXON Interactive Simulator' },
  },
  {
    id: 6,
    tab: 'simulator',
    title: '🔢 Langkah 5 — Isi Data Simulator',
    description: 'Isi kolom Unit CIGS, Unit Perovskite, dan pilih Lokasi dari dropdown. Setelah diisi, estimasi daya, penghematan, dan emisi karbon akan muncul secara langsung! 🌿',
    cardPosition: 'top-right',
    arrowTarget: { toX: 15, toY: 72, label: 'Kolom Unit CIGS & Perovskite' },
    waitForAction: true,
    waitHint: '⏳ Isi unit CIGS, Perovskite, dan pilih lokasi terlebih dahulu...',
  },
];

// ==========================================
// KOMPONEN TUTORIAL OVERLAY
// ==========================================
interface TutorialOverlayProps {
  step: TutorialStep;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onSkip: () => void;
  actionDone?: boolean;
}

function TutorialOverlay({ step, stepIndex, totalSteps, onNext, onSkip, actionDone = true }: TutorialOverlayProps) {
  const cardPos = step.cardPosition ?? 'top-right';

  const cardClass: Record<string, string> = {
    'top-right':    'top-24 right-6',
    'center-right': 'top-1/2 -translate-y-1/2 right-6',
    'bottom-right': 'bottom-24 right-6',
  };

  const canProceed = !step.waitForAction || actionDone;

  // Hitung koordinat garis panah dari card ke target
  // Card selalu di kanan (~kanan 6px, lebar ~380px)
  // Titik asal panah: kiri tengah card
  // Perkiraan: card mulai di x=calc(100%-400px), y tergantung cardPos
  const cardOriginX = 72; // % dari kiri layar (approx kiri card)
  const cardOriginY = cardPos === 'top-right' ? 32 : cardPos === 'center-right' ? 50 : 68;

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Backdrop ringan agar form tetap bisa diklik */}
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />

      {/* SVG Anak Panah animasi */}
      {step.arrowTarget && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 10000 }}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <marker id="arrowhead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 Z" fill="#F97316" />
            </marker>
            <filter id="glow">
              <feGaussianBlur stdDeviation="0.5" result="coloredBlur"/>
              <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          {/* Garis putus-putus animasi */}
          <line
            x1={`${cardOriginX}%`} y1={`${cardOriginY}%`}
            x2={`${step.arrowTarget.toX}%`} y2={`${step.arrowTarget.toY}%`}
            stroke="#F97316"
            strokeWidth="0.4"
            strokeDasharray="2 1.5"
            markerEnd="url(#arrowhead)"
            filter="url(#glow)"
            style={{
              strokeDashoffset: 0,
              animation: 'dashMove 1.2s linear infinite',
            }}
          />
          {/* Lingkaran target berkedip */}
          <circle
            cx={`${step.arrowTarget.toX}%`} cy={`${step.arrowTarget.toY}%`}
            r="2"
            fill="none"
            stroke="#F97316"
            strokeWidth="0.4"
            style={{ animation: 'pulseCircle 1s ease-in-out infinite' }}
          />
          <circle
            cx={`${step.arrowTarget.toX}%`} cy={`${step.arrowTarget.toY}%`}
            r="0.8"
            fill="#F97316"
          />
        </svg>
      )}

      {/* CSS Animasi panah */}
      <style>{`
        @keyframes dashMove {
          from { stroke-dashoffset: 10; }
          to   { stroke-dashoffset: 0; }
        }
        @keyframes pulseCircle {
          0%, 100% { r: 2; opacity: 1; }
          50%       { r: 3.5; opacity: 0.4; }
        }
      `}</style>

      {/* Label target panah */}
      {step.arrowTarget && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: `${step.arrowTarget.toX}%`,
            top:  `${step.arrowTarget.toY + 4}%`,
            transform: 'translateX(-50%)',
            zIndex: 10001,
          }}
        >
          <span className="bg-[#F97316] text-white text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap shadow-lg">
            ↑ {step.arrowTarget.label}
          </span>
        </div>
      )}

      {/* Card Tutorial — selalu di kanan */}
      <motion.div
        key={step.id}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className={`absolute pointer-events-auto w-80 ${cardClass[cardPos]}`}
        style={{ zIndex: 10002 }}
      >
        <div className="bg-[#003B95] text-white rounded-2xl shadow-2xl p-5">

          {/* Header */}
          <div className="flex justify-between items-start mb-3">
            <div className="flex items-center gap-2">
              <span className="bg-white/20 text-white text-[10px] font-black px-2.5 py-1 rounded-full tracking-wider uppercase">
                {stepIndex + 1} / {totalSteps}
              </span>
              <span className="text-[10px] text-blue-200 font-bold uppercase tracking-wider">Panduan</span>
            </div>
            <button onClick={onSkip} className="text-blue-200 hover:text-white transition text-xs font-bold underline underline-offset-2">
              Lewati Semua
            </button>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-white/20 rounded-full h-1.5 mb-4">
            <div
              className="bg-[#F97316] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
            />
          </div>

          {/* Title */}
          <h3 className="text-sm font-black mb-2 leading-snug">{step.title}</h3>

          {/* Description */}
          <p className="text-xs text-blue-100 font-medium leading-relaxed mb-3">{step.description}</p>

          {/* Wait / success hint */}
          {step.waitForAction && !actionDone && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-orange-500/20 border border-orange-400/40 rounded-xl px-3 py-2 mb-3">
              <p className="text-xs text-orange-200 font-bold">{step.waitHint}</p>
            </motion.div>
          )}
          {step.waitForAction && actionDone && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-emerald-500/20 border border-emerald-400/40 rounded-xl px-3 py-2 mb-3">
              <p className="text-xs text-emerald-200 font-bold">✅ Berhasil! Klik Selanjutnya untuk lanjut.</p>
            </motion.div>
          )}

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              onClick={canProceed ? onNext : undefined}
              disabled={!canProceed}
              className={`flex-1 font-black text-xs py-2.5 rounded-xl transition shadow-md text-white ${
                canProceed ? 'bg-[#F97316] hover:bg-orange-500 cursor-pointer' : 'bg-white/20 cursor-not-allowed opacity-60'
              }`}
            >
              {stepIndex === totalSteps - 1 ? '✅ Selesai!' : 'Selanjutnya →'}
            </button>
            <button onClick={onSkip}
              className="px-3 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition border border-white/20">
              Skip
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}


export default function IntegratedEnervaDashboard() {
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'simulator' | 'customizer'>('dashboard');
  const [mounted, setMounted] = useState(false);

  // ── TUTORIAL STATE ──
  const [tutorialActive, setTutorialActive] = useState(true);
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  // Track apakah aksi wajib sudah dilakukan untuk step saat ini
  const [tutorialActionDone, setTutorialActionDone] = useState(false);

  const currentTutorialStep = TUTORIAL_STEPS[tutorialStepIndex];

  const handleTutorialNext = () => {
    const nextIndex = tutorialStepIndex + 1;
    if (nextIndex >= TUTORIAL_STEPS.length) {
      setTutorialActive(false);
      return;
    }
    const nextStep = TUTORIAL_STEPS[nextIndex];
    // Reset actionDone untuk step berikutnya
    setTutorialActionDone(false);
    // Pindah tab otomatis sesuai langkah tutorial
    if (nextStep.tab !== currentTab) {
      setCurrentTab(nextStep.tab);
    }
    setTutorialStepIndex(nextIndex);
  };

  const handleTutorialSkip = () => {
    setTutorialActive(false);
  };

  useEffect(() => { setMounted(true); }, []);

  // ── SHARED USER STATE ──
  const [user, setUser] = useState({ nama: "Abdul Damar Manda Property", email: "Aruna123@gmail.com" });

  // ── TAB 3: CUSTOMIZER STATE ──
  const [typedCode, setTypedCode]           = useState("");
  const [cigsUnitCount, setCigsUnitCount]   = useState(0);
  const [perovUnitCount, setPerovUnitCount] = useState(0);
  const [tglPasang, setTglPasang]           = useState(""); // YYYY-MM-DD
  const [kodeUnikAktif, setKodeUnikAktif]   = useState("");
  const [modalJenis, setModalJenis]         = useState<'carbon' | 'listrik' | null>(null);

  // Saat tanggal diisi & tutorial step 2 aktif → unlock tombol Selanjutnya
  const handleTglPasangChange = (val: string) => {
    setTglPasang(val);
    if (tutorialActive && tutorialStepIndex === 1 && val) {
      setTutorialActionDone(true);
    }
  };

  const handleConfirmCode = () => {
    const c = typedCode.trim().toUpperCase();
    if (c === "ENERVA01") { setCigsUnitCount(100); setPerovUnitCount(150); setKodeUnikAktif(c); alert("Selamat Anda saat ini merupakan bagian dari ENERVA"); }
    else if (c === "ENERVA02") { setCigsUnitCount(200); setPerovUnitCount(90);  setKodeUnikAktif(c); alert("Selamat Anda saat ini merupakan bagian dari ENERVA"); }
    else if (c === "ENERVA03") { setCigsUnitCount(120); setPerovUnitCount(200); setKodeUnikAktif(c); alert("Selamat Anda saat ini merupakan bagian dari ENERVA"); }
    else if (c === "ENERVA04") { setCigsUnitCount(175); setPerovUnitCount(130); setKodeUnikAktif(c); alert("Selamat Anda saat ini merupakan bagian dari ENERVA"); }
    else { alert("Kode unik tidak valid atau salah. Silakan coba lagi."); return; }
    // Kode valid → tutorial step 3 unlock
    if (tutorialActive && tutorialStepIndex === 2) {
      setTutorialActionDone(true);
    }
  };

  // ── TAB 1: KALKULASI ENERGI DINAMIS ──
  // Luas kaca berdasarkan unit (1 unit = 1 m²)
  const A_CIGS_T1  = cigsUnitCount;
  const A_PEROV_T1 = perovUnitCount;

  // Ed per tipe (kWh/hari)
  const edCigsT1  = PSH_TAB1 * PR_CIGS  * ETA_CIGS  * A_CIGS_T1;
  const edPerovT1 = PSH_TAB1 * PR_PEROV * ETA_PEROV * A_PEROV_T1;
  const edTotalT1 = edCigsT1 + edPerovT1;

  // Hari-hari berdasarkan tanggal pasang
  const hariTotal   = hariSejak(tglPasang);
  const hariBulanIni = hariDalamBulanIni(tglPasang);
  const hariTahunIni = hariDalamTahunIni(tglPasang);

  // Energi berdasarkan hari
  const energiBulanIni  = edTotalT1 * hariBulanIni;
  const energiTahunIni  = edTotalT1 * hariTahunIni;
  const energiTotal     = edTotalT1 * hariTotal;

  // Energi per tipe untuk total
  const energiTotalCigs  = edCigsT1  * hariTotal;
  const energiTotalPerov = edPerovT1 * hariTotal;

  // Konsumsi energi = 20% * Ed harian
  const konsumsiHarian = edTotalT1 * 0.20;

  // Financial Tab 1
  const hematHariIni   = edTotalT1  * TARIF_LISTRIK;
  const hematBulanIni  = energiBulanIni * TARIF_LISTRIK;
  const hematTahunIni  = energiTahunIni * TARIF_LISTRIK;

  const carbonDihasilkan = energiTotal * FAKTOR_CO2 * HARGA_KARBON;  // Rp
  const carbonTerjual    = carbonDihasilkan * 0.80;
  const carbonDitahan    = carbonDihasilkan - carbonTerjual;

  // ROI Progress
  const investasiTotal = (A_CIGS_T1 * HARGA_UNIT_CIGS) + (A_PEROV_T1 * HARGA_UNIT_PEROV);
  const benefitSampaiIni = hematTahunIni + carbonDihasilkan;
  const roiProgressPct   = investasiTotal > 0 ? Math.min((benefitSampaiIni / investasiTotal) * 100, 100) : 0;

  // Tahun pemasangan untuk label grafik
  const tahunPasang = tglPasang ? new Date(tglPasang).getFullYear() : new Date().getFullYear();

  // Grafik proyeksi bulanan sampai Desember
  const bulanNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const proyeksiData = useMemo(() => {
    return bulanNames.map((b, i) => {
      const multiplier = i + 1;
      const hematB  = edTotalT1 * 30 * TARIF_LISTRIK * multiplier / 1e6;  // dalam juta Rp
      const karbonB = edTotalT1 * 30 * FAKTOR_CO2 * HARGA_KARBON / 1e6 * multiplier;
      const energiB = edTotalT1 * 30 * multiplier;
      return { name: `${b} ${tahunPasang}`, HematListrik: parseFloat(hematB.toFixed(2)), KarbonKredit: parseFloat(karbonB.toFixed(2)), Energi: parseFloat(energiB.toFixed(0)) };
    });
  }, [edTotalT1, tahunPasang]);

  // Area Chart Tab 1 — pakai data riil
  const areaChartData = [
    { name: '06:00', Produksi: parseFloat((edTotalT1 * 0.05).toFixed(2)), Konsumsi: parseFloat((konsumsiHarian * 0.05).toFixed(2)) },
    { name: '09:00', Produksi: parseFloat((edTotalT1 * 0.15).toFixed(2)), Konsumsi: parseFloat((konsumsiHarian * 0.20).toFixed(2)) },
    { name: '12:00', Produksi: parseFloat((edTotalT1 * 0.35).toFixed(2)), Konsumsi: parseFloat((konsumsiHarian * 0.25).toFixed(2)) },
    { name: '15:00', Produksi: parseFloat((edTotalT1 * 0.30).toFixed(2)), Konsumsi: parseFloat((konsumsiHarian * 0.30).toFixed(2)) },
    { name: '18:00', Produksi: parseFloat((edTotalT1 * 0.15).toFixed(2)), Konsumsi: parseFloat((konsumsiHarian * 0.20).toFixed(2)) },
  ];

  // Pie chart data komparasi energi
  const pieData = [
    { name: 'CIGS (Luxon Film)',       value: parseFloat(energiTotalCigs.toFixed(2)),  color: '#3b82f6' },
    { name: 'Perovskite (Luxon Glass)', value: parseFloat(energiTotalPerov.toFixed(2)), color: '#f97316' },
  ];

  // ── TAB 2: STATE ──
  const [perovskiteArea, setPerovskiteArea] = useState(191);
  const [cigsArea, setCigsArea]             = useState(228);
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);
  const [explodeLayers, setExplodeLayers]   = useState(false);
  const [selected3DModel, setSelected3DModel] = useState('perovskite');
  const [simUnitCigs, setSimUnitCigs]       = useState<number | ''>('');
  const [simUnitPerov, setSimUnitPerov]     = useState<number | ''>('');
  const [simLokasi, setSimLokasi]           = useState('');

  const lokasiPSH: Record<string, { cigs: number; perov: number }> = {
    Jakarta:   { cigs: 4.70, perov: 4.70 }, Tangerang: { cigs: 4.64, perov: 4.64 },
    Bekasi:    { cigs: 4.78, perov: 4.78 }, Depok:     { cigs: 4.71, perov: 4.71 },
    Bogor:     { cigs: 4.64, perov: 4.64 }, Bandung:   { cigs: 4.91, perov: 4.91 },
    Surabaya:  { cigs: 5.45, perov: 5.45 }, Bali:      { cigs: 4.39, perov: 4.39 },
  };
  const G_STANDAR = 1000;
  const VOC_CIGS  = 0.89; const VOC_PEROV = 1.2;
  const ISC_CIGS  = 320;  const ISC_PEROV = 250;
  const FF_CIGS   = 0.80; const FF_PEROV  = 0.85;

  const A_CIGS_SIM  = Number(simUnitCigs)  || 0;
  const A_PEROV_SIM = Number(simUnitPerov) || 0;
  const hasUnits    = A_CIGS_SIM > 0 || A_PEROV_SIM > 0;

  // Watch simulator fields untuk step 6 (index 5) — harus setelah deklarasi sim state
  useEffect(() => {
    if (tutorialActive && tutorialStepIndex === 5) {
      if (simUnitCigs !== '' && Number(simUnitCigs) > 0 &&
          simUnitPerov !== '' && Number(simUnitPerov) > 0 &&
          simLokasi !== '') {
        setTutorialActionDone(true);
      }
    }
  }, [simUnitCigs, simUnitPerov, simLokasi, tutorialActive, tutorialStepIndex]);

  const pshCigs  = simLokasi ? lokasiPSH[simLokasi].cigs  : 0;
  const pshPerov = simLokasi ? lokasiPSH[simLokasi].perov : 0;

  const simEdCigs   = pshCigs  * PR_CIGS  * ETA_CIGS  * A_CIGS_SIM;
  const simEdPerov  = pshPerov * PR_PEROV * ETA_PEROV * A_PEROV_SIM;
  const simEdTotal  = simEdCigs + simEdPerov;
  const simEmCigs   = simEdCigs  * 30; const simEmPerov  = simEdPerov * 30; const simEmTotal  = simEdTotal * 30;
  const simEyCigs   = simEmCigs  * 12; const simEyPerov  = simEmPerov * 12; const simEyTotal  = simEmTotal * 12;

  const simDayaHarian  = simEdTotal;
  const simDayaBulanan = simEmTotal;
  const simDayaTahunan = simEyTotal;

  const simCo2Tahunan  = (simEyTotal * FAKTOR_CO2).toFixed(2);
  const simHematBulan  = Math.round(simEmTotal * TARIF_LISTRIK);
  const simHematTahun  = Math.round(simEyTotal * TARIF_LISTRIK);

  const esgHematHarian   = simEdTotal * TARIF_LISTRIK;
  const esgHematBulanan  = simEmTotal * TARIF_LISTRIK;
  const esgHematTahunan  = simEyTotal * TARIF_LISTRIK;
  const esgEmisiHarian   = simEdTotal * FAKTOR_CO2;
  const esgEmisiBulanan  = simEmTotal * FAKTOR_CO2;
  const esgEmisiTahunan  = simEyTotal * FAKTOR_CO2;
  const esgKarbonBulanan = (esgEmisiBulanan  / 1000) * HARGA_KARBON;
  const esgKarbonTahunan = (esgEmisiTahunan  / 1000) * HARGA_KARBON;

  const hematTahunanCigs   = simEyCigs  * TARIF_LISTRIK;
  const hematTahunanPerov  = simEyPerov * TARIF_LISTRIK;
  const emisiTahunanCigs   = simEyCigs  * FAKTOR_CO2;
  const emisiTahunanPerov  = simEyPerov * FAKTOR_CO2;
  const karbonTahunanCigs  = (emisiTahunanCigs  / 1000) * HARGA_KARBON;
  const karbonTahunanPerov = (emisiTahunanPerov / 1000) * HARGA_KARBON;
  const roiInvestasi  = (A_CIGS_SIM * HARGA_UNIT_CIGS) + (A_PEROV_SIM * HARGA_UNIT_PEROV);
  const roiBenefit    = hematTahunanCigs + karbonTahunanCigs + hematTahunanPerov + karbonTahunanPerov;
  const roiGabungan   = roiBenefit > 0 ? (roiInvestasi / roiBenefit) : 0;

  const estimasiEnergiTh = Math.round((perovskiteArea * 24 * 4.5) + (cigsArea * 20 * 4.5));
  const reduksiCo2       = (estimasiEnergiTh * 0.75 / 1000).toFixed(2);
  const nilaiKarbon      = Math.round(parseFloat(reduksiCo2) * 52295);
  const hematListrik     = Math.round(estimasiEnergiTh * 1500 / 12);

  const handleModuleClick = (type: string) => {
    setActiveSimulation(prev => prev === type ? null : type);
  };

  const fmt = (n: number, d = 2) => n.toLocaleString("id-ID", { maximumFractionDigits: d });

  if (!mounted) return <div className="min-h-screen bg-slate-50" />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 font-sans">

      {/* MODAL TRANSAKSI */}
      {modalJenis && (
        <TransaksiModal
          jenis={modalJenis}
          kodeUnikAktif={kodeUnikAktif}
          onClose={() => setModalJenis(null)}
        />
      )}

      {/* TUTORIAL OVERLAY */}
      <AnimatePresence>
        {tutorialActive && currentTutorialStep && (
          <TutorialOverlay
            key={currentTutorialStep.id}
            step={currentTutorialStep}
            stepIndex={tutorialStepIndex}
            totalSteps={TUTORIAL_STEPS.length}
            onNext={handleTutorialNext}
            onSkip={handleTutorialSkip}
            actionDone={tutorialActionDone}
          />
        )}
      </AnimatePresence>

      {/* NAV TABS */}
      <div className="bg-[#003B95] px-6 py-3 flex flex-wrap gap-4 border-b border-blue-900 sticky top-0 z-50 shadow-md">
        {[
          { key: 'dashboard',   label: '1. ENERVA DASHBOARD UTAMA',       icon: <LayoutDashboard size={16} /> },
          { key: 'simulator',   label: '2. LUXON INTERACTIVE SIMULATOR',   icon: <SlidersHorizontal size={16} /> },
          { key: 'customizer',  label: '3. KUSTOMISASI KONEKSI UNIT ENERVA', icon: <Settings size={16} /> },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setCurrentTab(tab.key as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black tracking-wide transition-all ${currentTab === tab.key ? 'bg-white text-[#003B95] shadow' : 'text-blue-100 hover:bg-blue-800'}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {/* ================================================================
            TAB 1 — ENERVA DASHBOARD UTAMA
        ================================================================ */}
        {currentTab === 'dashboard' && (
          <motion.div key="dashboard-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-6">

            <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="bg-[#003B95] p-2.5 rounded-xl text-white"><Layers size={24} /></div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-black text-[#003B95] tracking-tight">ENERVA</h1>
                    <span className="text-xs font-medium text-slate-400 tracking-widest uppercase pt-1">Smart Energy Ecosystem</span>
                  </div>
                  <p className="text-xs font-bold text-orange-600 tracking-wider uppercase">Building Integration Monitoring</p>
                </div>
              </div>
              <button className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 transition p-2 rounded-xl border border-slate-200 text-left">
                <div className="bg-[#003B95] p-2.5 rounded-full text-white"><User size={20} /></div>
                <div>
                  <h4 className="text-sm font-bold text-[#003B95]">{user.nama}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">{user.email}</p>
                </div>
              </button>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-8 space-y-6">

                {/* ENERGY MONITORING */}
                <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95]">
                      <Zap className="text-[#F97316]" /> Energy Monitoring
                    </h2>
                    <span className="bg-orange-50 text-[#F97316] text-[10px] px-2 py-1 rounded-full border border-orange-100 font-bold uppercase tracking-wider">Live Data</span>
                  </div>

                  {/* ROW 1 — ENERGI UTAMA */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    {/* Energi Hari Ini */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Energi Hari Ini (Ed)</p>
                      <p className="text-xl font-black text-slate-800 mt-1">{fmt(edTotalT1)} <span className="text-xs font-normal text-slate-400">kWh</span></p>
                      <div className="mt-1.5 space-y-0.5">
                        <p className="text-[9px] text-blue-500 font-bold">CIGS: {fmt(edCigsT1)} kWh</p>
                        <p className="text-[9px] text-orange-500 font-bold">Perov: {fmt(edPerovT1)} kWh</p>
                      </div>
                    </div>

                    {/* Energi Bulan Ini */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Energi Bulan Ini</p>
                      <p className="text-xl font-black text-slate-800 mt-1">{fmt(energiBulanIni, 0)} <span className="text-xs font-normal text-slate-400">kWh</span></p>
                      <p className="text-[9px] text-slate-400 mt-1">{hariBulanIni} hari ditempuh bulan ini</p>
                    </div>

                    {/* Energi Tahun Ini */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Energi Tahun Ini</p>
                      <p className="text-xl font-black text-slate-800 mt-1">{fmt(energiTahunIni, 0)} <span className="text-xs font-normal text-slate-400">kWh</span></p>
                      <p className="text-[9px] text-slate-400 mt-1">{hariTahunIni} hari di tahun ini</p>
                    </div>

                    {/* Energi Total */}
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Energi Total Sejak Awal</p>
                      <p className="text-xl font-black text-blue-600 mt-1">{fmt(energiTotal, 0)} <span className="text-xs font-normal text-blue-400">kWh</span></p>
                      <p className="text-[9px] text-blue-400 mt-1">{hariTotal} hari sejak pasang</p>
                    </div>
                  </div>

                  {/* ROW 2 — PARAMETER OPERASIONAL */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Peak Sun Hour</p>
                      <p className="text-xl font-black text-slate-800 mt-1">5 <span className="text-xs font-normal text-slate-400">jam/hari</span></p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Peak Time Energy</p>
                      <p className="text-xl font-black text-slate-800 mt-1">12.10 <span className="text-xs font-normal text-slate-400">WIB</span></p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Konsumsi Energi</p>
                      <p className="text-xl font-black text-slate-800 mt-1">{fmt(konsumsiHarian)} <span className="text-xs font-normal text-slate-400">kWh</span></p>
                      <p className="text-[9px] text-slate-400 mt-1">20% dari Ed harian</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Cons vs Prod</p>
                      <p className="text-xl font-black text-blue-600 mt-1">-20 <span className="text-xs font-normal text-blue-400">%</span></p>
                    </div>
                  </div>

                  {/* AREA CHART */}
                  <div className="h-64 w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={areaChartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorProd" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#003B95" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#003B95" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorCons" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#EA580C" stopOpacity={0.05}/>
                            <stop offset="95%" stopColor="#EA580C" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <Tooltip />
                        <Area type="monotone" dataKey="Produksi" stroke="#003B95" strokeWidth={3} fillOpacity={1} fill="url(#colorProd)" />
                        <Area type="monotone" dataKey="Konsumsi" stroke="#EA580C" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorCons)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                {/* CARBON & ESG METRICS */}
                <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95]">
                      <Leaf className="text-emerald-500" size={18} /> Carbon & ESG Metrics
                    </h2>
                    <button className="text-[10px] bg-slate-100 hover:bg-slate-200 transition text-slate-600 px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider border border-slate-200">
                      Download Report
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                      { l: "Reduksi Hari Ini",   v: `${fmt(edTotalT1 * FAKTOR_CO2)} kg` },
                      { l: "Reduksi Bulan Ini",  v: `${fmt(energiBulanIni * FAKTOR_CO2 / 1000, 3)} ton` },
                      { l: "Carbon Credit",       v: `${fmt(energiTotal * FAKTOR_CO2 / 1000, 2)} ton` },
                      { l: "ESG Score",           v: "AA+ Rating", c: "text-emerald-600" },
                      { l: "Net Zero Target",     v: "42 %" }
                    ].map((item, i) => (
                      <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{item.l}</p>
                        <p className={`text-sm font-black mt-1 ${item.c || 'text-slate-800'}`}>{item.v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
                    {[
                      { l: "Setara Pohon",       v: `${fmt(energiTotal * FAKTOR_CO2 / 21, 0)} Pohon` },
                      { l: "Hemat BBM",           v: "1.200 Liter" },
                      { l: "IDX Carbon Price",    v: "Rp 144.000 /ton" },
                      { l: "Carbon Credit Terjual", v: `Rp ${fmt(carbonTerjual, 0)}`, c: "text-blue-600" },
                      { l: "Reduksi Total",       v: `${fmt(energiTotal * FAKTOR_CO2 / 1000, 2)} ton` }
                    ].map((item, i) => (
                      <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{item.l}</p>
                        <p className={`text-sm font-black mt-1 ${item.c || 'text-slate-800'}`}>{item.v}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* PANEL HEALTH PERFORMANCE */}
                <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
                  <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95] mb-4">
                    <Activity className="text-blue-500" size={18} /> Panel Health Performance
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div className="bg-[#003B95] p-4 rounded-2xl text-white text-center md:col-span-1">
                      <h3 className="text-2xl font-black">{cigsUnitCount + perovUnitCount}</h3>
                      <p className="text-[10px] uppercase font-bold tracking-wider opacity-80 mt-1">Panel Aktif</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:col-span-4 w-full">
                      <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center">
                        <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Status Kesehatan</p>
                        <p className="text-sm font-black text-emerald-600 mt-1">● Optimal</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Suhu Rata-rata</p>
                        <p className="text-sm font-black text-orange-600 mt-1">45.6°C</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center col-span-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Deteksi Performa</p>
                        <p className="text-sm font-black text-emerald-600 mt-1">Panel Aktif Sehat</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-center gap-2 text-xs text-rose-700 font-medium">
                    <AlertTriangle size={15} className="shrink-0 text-rose-600" />
                    <p>ENERVA akan memberikan alert apabila terdapat penurunan fungsi dari kaca panel serta apabila terjadi kerusakan.</p>
                  </div>
                </section>

              </div>

              {/* KOLOM KANAN */}
              <div className="xl:col-span-4 space-y-6">

                {/* FINANCIAL METRICS */}
                <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
                  <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95] mb-6">
                    <DollarSign className="text-slate-700" size={18} /> Financial Metrics
                  </h2>
                  <div className="space-y-3 text-xs font-bold">
                    <div className="flex justify-between items-center p-3.5 bg-orange-50 rounded-xl border border-orange-100">
                      <span className="text-slate-500 uppercase tracking-wider">Hemat Listrik Hari Ini</span>
                      <span className="text-base font-black text-orange-600">Rp {fmt(hematHariIni, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-500 uppercase tracking-wider">Hemat Listrik Bulan Ini</span>
                      <span className="text-base font-black text-[#003B95]">Rp {fmt(hematBulanIni, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-500 uppercase tracking-wider">Hemat Listrik Tahun Ini</span>
                      <span className="text-base font-black text-slate-800">Rp {fmt(hematTahunIni, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
                      <span className="text-emerald-600 uppercase tracking-wider">Carbon Credit Dihasilkan</span>
                      <span className="text-base font-black text-emerald-700">Rp {fmt(carbonDihasilkan, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3.5 bg-blue-50 rounded-xl border border-blue-100">
                      <span className="text-blue-500 uppercase tracking-wider">Carbon Credit Terjual (80%)</span>
                      <span className="text-base font-black text-blue-600">Rp {fmt(carbonTerjual, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-slate-500 uppercase tracking-wider">Carbon Credit Ditahan (20%)</span>
                      <span className="text-base font-black text-slate-700">Rp {fmt(carbonDitahan, 0)}</span>
                    </div>
                    <div className="flex justify-between items-center p-3.5 bg-amber-50 rounded-xl border border-amber-100">
                      <span className="text-amber-600 uppercase tracking-wider">ROI Progress</span>
                      <span className="text-base font-black text-amber-700">{roiProgressPct.toFixed(1)} %</span>
                    </div>
                  </div>

                  {/* ROI progress bar */}
                  <div className="mt-4">
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-[#003B95] to-blue-400 h-2 rounded-full transition-all duration-700"
                        style={{ width: `${roiProgressPct}%` }}
                      />
                    </div>
                    <p className="text-[9px] text-slate-400 font-medium mt-1 text-right">{roiProgressPct.toFixed(1)}% dari investasi tertutupi</p>
                  </div>

                  {/* LINE CHART PROYEKSI */}
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider text-center mb-4">
                      Proyeksi Progres s.d. Desember {tahunPasang}
                    </p>
                    <div className="h-48 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={proyeksiData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                          <XAxis dataKey="name" stroke="#94A3B8" fontSize={8} tickLine={false} interval={1} />
                          <YAxis stroke="#94A3B8" fontSize={8} tickLine={false} />
                          <Tooltip formatter={(v: any) => `${v}`} />
                          <Legend wrapperStyle={{ fontSize: '9px' }} />
                          <Line type="monotone" dataKey="HematListrik"  name="Hemat Listrik (jt Rp)" stroke="#003B95" strokeWidth={2} dot={false} />
                          <Line type="monotone" dataKey="KarbonKredit"  name="Karbon Kredit (jt Rp)" stroke="#10b981" strokeWidth={2} dot={false} />
                          <Line type="monotone" dataKey="Energi"        name="Energi (kWh)"           stroke="#f97316" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </section>

                {/* KOMPARASI ENERGI — PIE CHART */}
                <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
                  <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95] mb-2">
                    <BarChart2 className="text-orange-500" size={18} /> Komparasi Energi
                  </h2>
                  <p className="text-[10px] text-slate-400 font-medium mb-4">Persentase capaian energi total CIGS vs Perovskite sejak tanggal pemasangan.</p>

                  {energiTotal > 0 ? (
                    <>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                              {pieData.map((entry, i) => (
                                <Cell key={i} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(v: any) => `${fmt(v, 2)} kWh`} />
                            <Legend wrapperStyle={{ fontSize: '10px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-2 gap-3 mt-2 text-xs font-bold">
                        <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-center">
                          <p className="text-[9px] text-blue-500 uppercase tracking-wider">CIGS Total</p>
                          <p className="text-sm font-black text-blue-700 mt-0.5">{fmt(energiTotalCigs, 1)} kWh</p>
                        </div>
                        <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 text-center">
                          <p className="text-[9px] text-orange-500 uppercase tracking-wider">Perovskite Total</p>
                          <p className="text-sm font-black text-orange-700 mt-0.5">{fmt(energiTotalPerov, 1)} kWh</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="h-40 flex items-center justify-center text-slate-300 text-sm font-bold">
                      Daftarkan kode unit di Tab 3 &amp; atur tanggal pemasangan untuk melihat komparasi
                    </div>
                  )}
                </section>

              </div>
            </div>
          </motion.div>
        )}

        {/* ================================================================
            TAB 2 — LUXON INTERACTIVE SIMULATOR (TIDAK DIUBAH)
        ================================================================ */}
        {currentTab === 'simulator' && (
          <motion.div key="simulator-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-4 md:p-8">

            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-6 border-b border-slate-100">
              <div>
                <h1 className="text-3xl font-black tracking-tighter text-[#003B95]">LUXON <span className="text-slate-400 font-light text-lg italic">Smart Energy Ecosystem</span></h1>
                <p className="text-[#F97316] text-sm font-bold tracking-widest uppercase mt-1">Building Integration Monitoring</p>
              </div>
              <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-3 rounded-2xl mt-4 md:mt-0">
                <div className="bg-[#003B95] p-2 rounded-xl text-white"><User size={24} /></div>
                <div>
                  <h4 className="text-sm font-bold text-[#003B95]">{user.nama}</h4>
                  <p className="text-[10px] text-slate-500">{user.email}</p>
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

              {/* INTERACTIVE BUILDING POWER SIMULATION */}
              <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95] mb-2">
                    <Zap className="text-[#F97316]" /> INTERACTIVE BUILDING POWER SIMULATION
                  </h2>
                  <p className="text-xs text-slate-400 font-medium mb-4">Klik modul di bawah untuk mengalirkan daya listrik menuju gedung.</p>
                </div>

                <div className="bg-slate-950 rounded-2xl p-6 min-h-[360px] flex flex-col justify-center relative overflow-hidden border border-slate-800 shadow-inner">
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:20px_20px] opacity-20" />

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10 w-full my-auto px-2">

                    <div className="flex flex-col gap-4 w-full sm:w-2/5">
                      <div
                        onClick={() => handleModuleClick('perovskite')}
                        className={`cursor-pointer p-3 rounded-xl border text-center transition-all select-none ${activeSimulation === 'perovskite' ? 'bg-orange-950 border-orange-500 text-orange-400 scale-105 shadow-[0_0_20px_rgba(234,88,12,0.4)]' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                      >
                        <div className="h-10 bg-gradient-to-r from-orange-600 to-amber-600 rounded-lg flex items-center justify-center font-mono font-bold text-white text-xs tracking-wider mb-2 shadow-inner">LUXON GLASS</div>
                        <p className={`text-[10px] font-black uppercase tracking-wider ${activeSimulation === 'perovskite' ? 'text-orange-400 animate-pulse' : 'text-slate-400'}`}>
                          {activeSimulation === 'perovskite' ? '⚡ Perovskite Active' : 'Perovskite Core'}
                        </p>
                      </div>

                      <div
                        onClick={() => handleModuleClick('cigs')}
                        className={`cursor-pointer p-3 rounded-xl border text-center transition-all select-none ${activeSimulation === 'cigs' ? 'bg-blue-950 border-blue-500 text-blue-400 scale-105 shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                      >
                        <div className="h-10 bg-gradient-to-r from-blue-700 to-indigo-800 rounded-lg flex items-center justify-center font-mono font-bold text-white text-xs tracking-wider mb-2 shadow-inner">LUXON FILM</div>
                        <p className={`text-[10px] font-black uppercase tracking-wider ${activeSimulation === 'cigs' ? 'text-blue-400 animate-pulse' : 'text-slate-400'}`}>
                          {activeSimulation === 'cigs' ? '⚡ CIGS Active' : 'CIGS Core'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center items-center h-20 sm:h-32 w-full sm:w-1/5 relative">
                      <svg className="w-full h-12 absolute top-0 sm:top-4" viewBox="0 0 100 20" fill="none" preserveAspectRatio="none">
                        <path d="M0,5 Q50,-5 100,10" stroke={activeSimulation === 'perovskite' ? '#f97316' : '#334155'} strokeWidth="3" strokeLinecap="round" strokeDasharray={activeSimulation === 'perovskite' ? "6 4" : "none"} style={{ animation: activeSimulation === 'perovskite' ? 'enervaElectricFlow 0.8s linear infinite' : 'none' }} />
                      </svg>
                      <svg className="w-full h-12 absolute bottom-0 sm:bottom-4" viewBox="0 0 100 20" fill="none" preserveAspectRatio="none">
                        <path d="M0,15 Q50,25 100,10" stroke={activeSimulation === 'cigs' ? '#3b82f6' : '#334155'} strokeWidth="3" strokeLinecap="round" strokeDasharray={activeSimulation === 'cigs' ? "6 4" : "none"} style={{ animation: activeSimulation === 'cigs' ? 'enervaElectricFlow 0.8s linear infinite' : 'none' }} />
                      </svg>
                      <style>{`@keyframes enervaElectricFlow { 0% { stroke-dashoffset: 20; } 100% { stroke-dashoffset: 0; } }`}</style>
                    </div>

                    <div className="w-full sm:w-2/5 flex justify-center p-2 relative">
                      <div className={`w-36 h-52 transition-all duration-700 relative overflow-hidden rounded-lg shadow-2xl ${activeSimulation === 'perovskite' ? 'shadow-[0_0_50px_rgba(234,88,12,0.5)]' : activeSimulation === 'cigs' ? 'shadow-[0_0_50px_rgba(37,99,235,0.5)]' : 'border border-slate-800'}`}>
                        <div className={`absolute inset-0 transition-opacity duration-500 ${activeSimulation ? 'opacity-30' : 'opacity-100'}`} style={{ background: 'linear-gradient(165deg, #1e293b 0%, #0f172a 100%)' }} />
                        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #334155 0px, #334155 1px, transparent 1px, transparent 10px)' }} />
                        <div className="relative z-10 grid grid-cols-5 gap-px p-4 h-full">
                          {[...Array(60)].map((_, i) => (
                            <div key={i} className={`aspect-[3/4] transition-all duration-500 rounded-sm ${activeSimulation === 'perovskite' ? 'bg-gradient-to-br from-amber-300 to-orange-500 shadow-[0_0_8px_#f97316]' : activeSimulation === 'cigs' ? 'bg-gradient-to-br from-cyan-300 to-blue-500 shadow-[0_0_8px_#3b82f6]' : 'bg-[#1a2236]'}`} style={{ opacity: activeSimulation ? 0.75 + (Math.sin(i + 2) * 0.25) : 1 }} />
                          ))}
                        </div>
                        {activeSimulation && <div className={`absolute inset-0 z-20 pointer-events-none transition-opacity duration-500 ${activeSimulation === 'perovskite' ? 'bg-orange-600/10' : 'bg-blue-600/10'}`} />}
                        <div className="absolute bottom-0 left-0 right-0 h-8 bg-slate-800/80 border-t border-slate-700/50 z-30 flex items-center justify-center">
                          <div className="text-[9px] font-black tracking-widest text-slate-400 uppercase">
                            {activeSimulation === 'perovskite' && <span className="text-orange-300 animate-pulse">PEROV ACTIVE</span>}
                            {activeSimulation === 'cigs' && <span className="text-blue-300 animate-pulse">CIGS ACTIVE</span>}
                            {!activeSimulation && <span className="text-slate-500">ENERVA HQ</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-900 pt-3 flex justify-between text-[10px] font-mono font-bold text-slate-500 relative z-10">
                    <p>SYSTEM STATUS: {activeSimulation ? 'LOAD BALANCED GENERATION' : 'IDLE'}</p>
                    <p className={activeSimulation ? 'text-emerald-500' : 'text-slate-600'}>{activeSimulation ? '▲ SUPPLYING CLEAN ENERGY' : '○ WAITING SOURCE'}</p>
                  </div>
                </div>
              </section>

              {/* 3D STRUCTURAL EXPLORER */}
              <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                    <div>
                      <h2 className="text-xl font-bold flex items-center gap-2 text-[#003B95]"><Box className="text-[#F97316]" /> INTERACTIVE 3D STRUCTURAL EXPLORER</h2>
                      <p className="text-xs text-slate-400 font-medium">Klik visualisasi material kaca fotovoltaik terintegrasi di bawah ini.</p>
                    </div>
                    <button onClick={() => setExplodeLayers(!explodeLayers)} className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition ${explodeLayers ? 'bg-orange-500 text-white border-orange-400 shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'}`}>
                      {explodeLayers ? "Collapse Layers" : "Explode Layers"}
                    </button>
                  </div>
                  <div className="flex gap-2 mb-4">
                    <button onClick={() => setSelected3DModel('perovskite')} className={`px-3 py-1 rounded-lg text-xs font-bold transition ${selected3DModel === 'perovskite' ? 'bg-[#003B95] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>Perovskite Layer Glass</button>
                    <button onClick={() => setSelected3DModel('cigs')} className={`px-3 py-1 rounded-lg text-xs font-bold transition ${selected3DModel === 'cigs' ? 'bg-[#003B95] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>CIGS Layer Glass</button>
                  </div>
                </div>
                <div className="h-[320px] w-full bg-slate-900 rounded-2xl overflow-hidden relative border border-slate-800 shadow-inner">
                  <Canvas>
                    <PerspectiveCamera makeDefault position={[0, 3, 5]} fov={50} />
                    <ambientLight intensity={0.7} />
                    <pointLight position={[10, 10, 10]} intensity={1.5} />
                    <directionalLight position={[-5, 8, -5]} intensity={0.5} />
                    <ModelKaca3D tipe={selected3DModel} exploded={explodeLayers} />
                    <OrbitControls enableZoom={true} minDistance={3} maxDistance={8} />
                  </Canvas>
                  <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur px-2.5 py-1.5 rounded-lg border border-slate-800 text-[10px] font-mono text-slate-400 font-bold pointer-events-none">
                    Drag 3D Model untuk rotasi bebas • Scroll untuk Zoom
                  </div>
                </div>
              </section>
            </div>

            {/* SIMULASIKAN KONTRIBUSI */}
            <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
              <h2 className="text-xl font-bold text-[#003B95] mb-1 flex items-center gap-2"><TrendingUp className="text-emerald-500" /> SIMULASIKAN KONTRIBUSIMU MELALUI ENERVA</h2>
              <p className="text-xs text-slate-400 font-medium mb-6">Masukkan jumlah unit dan lokasi pemasangan untuk melihat estimasi kontribusi energi &amp; penghematan Anda.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Unit CIGS Dipasang</label>
                  <div className="relative">
                    <input type="number" min={0} value={simUnitCigs} onChange={(e) => setSimUnitCigs(e.target.value === '' ? '' : Number(e.target.value))} placeholder="Contoh: 10" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] focus:bg-white transition" />
                    <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">unit</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">Luxon Film · CIGS Thin-Film Core · 200 Wp/unit</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Unit Perovskite Dipasang</label>
                  <div className="relative">
                    <input type="number" min={0} value={simUnitPerov} onChange={(e) => setSimUnitPerov(e.target.value === '' ? '' : Number(e.target.value))} placeholder="Contoh: 10" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] focus:bg-white transition" />
                    <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">unit</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">Luxon Glass · Perovskite Core · 240 Wp/unit</p>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">Lokasi Pemasangan</label>
                  <select value={simLokasi} onChange={(e) => setSimLokasi(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] focus:bg-white transition appearance-none cursor-pointer">
                    <option value="">-- Pilih Kota --</option>
                    {['Jakarta','Tangerang','Bali','Bekasi','Depok','Bogor','Bandung','Surabaya'].map((kota) => (
                      <option key={kota} value={kota}>{kota}</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 font-medium">{simLokasi ? `PSH: ${lokasiPSH[simLokasi].cigs} jam/hari` : 'Pilih kota untuk menyesuaikan sun peak hours'}</p>
                </div>
              </div>

              <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 transition-opacity duration-500 ${simDayaHarian === 0 ? 'opacity-40' : 'opacity-100'}`}>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimasi Harian</p>
                  <p className="text-xl font-black text-slate-800 mt-1">{simDayaHarian.toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-xs font-normal text-slate-400 ml-1">kWh/hari</span></p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimasi Bulanan</p>
                  <p className="text-xl font-black text-slate-800 mt-1">{simDayaBulanan.toLocaleString("id-ID", { maximumFractionDigits: 0 })} <span className="text-xs font-normal text-slate-400 ml-1">kWh/bln</span></p>
                </div>
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                  <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Estimasi Tahunan</p>
                  <p className="text-xl font-black text-blue-600 mt-1">{simDayaTahunan.toLocaleString("id-ID", { maximumFractionDigits: 0 })} <span className="text-xs font-normal text-slate-400 ml-1">kWh/thn</span></p>
                </div>
                <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Reduksi CO₂/Thn</p>
                  <p className="text-xl font-black text-emerald-700 mt-1">{parseFloat(simCo2Tahunan).toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-xs font-normal text-slate-400 ml-1">Kg CO₂</span></p>
                </div>
              </div>

              {simDayaHarian > 0 && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-gradient-to-r from-[#003B95] to-blue-700 text-white rounded-2xl px-6 py-4">
                  <div><p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Lokasi</p><p className="text-lg font-black mt-0.5">{simLokasi || '—'}</p></div>
                  <div><p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Hemat Listrik / Bulan</p><p className="text-xl font-black mt-0.5">Rp {simHematBulan.toLocaleString("id-ID")}</p></div>
                  <div><p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Hemat Listrik / Tahun</p><p className="text-xl font-black mt-0.5">Rp {simHematTahun.toLocaleString("id-ID")}</p></div>
                </div>
              )}
              {simDayaHarian === 0 && (
                <div className="mt-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 text-center text-xs text-slate-400 font-medium">
                  Isi jumlah unit dan pilih lokasi di atas untuk melihat estimasi kontribusi energimu 🌱
                </div>
              )}
            </section>

            {/* ESG METRICS */}
            <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 mt-6">
              <h2 className="text-xl font-bold text-[#003B95] mb-1 flex items-center gap-2"><Leaf className="text-emerald-500" /> ESG METRICS</h2>
              <p className="text-xs text-slate-400 font-medium mb-6">Nilai ekonomi &amp; dampak lingkungan berdasarkan estimasi produksi energi gabungan CIGS &amp; Perovskite.</p>

              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">💡 Penghematan Listrik</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4"><p className="text-[9px] font-black text-blue-500 uppercase tracking-wider">Nilai Konversi Listrik</p><p className="text-base font-black text-blue-700 mt-1">Rp 1.444,70 <span className="text-[10px] font-normal text-slate-400">/kWh</span></p></div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4"><p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Hemat Harian</p><p className="text-base font-black text-slate-800 mt-1">{esgHematHarian > 0 ? `Rp ${Math.round(esgHematHarian).toLocaleString("id-ID")}` : <span className="text-slate-300">—</span>}</p></div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4"><p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Hemat Bulanan</p><p className="text-base font-black text-slate-800 mt-1">{esgHematBulanan > 0 ? `Rp ${Math.round(esgHematBulanan).toLocaleString("id-ID")}` : <span className="text-slate-300">—</span>}</p></div>
                <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4"><p className="text-[9px] font-black text-orange-500 uppercase tracking-wider">Hemat Tahunan</p><p className="text-base font-black text-orange-600 mt-1">{esgHematTahunan > 0 ? `Rp ${Math.round(esgHematTahunan).toLocaleString("id-ID")}` : <span className="text-slate-300">—</span>}</p></div>
              </div>

              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">🌿 Reduksi Emisi CO₂</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4"><p className="text-[9px] font-black text-emerald-600 uppercase tracking-wider">Konversi Emisi CO₂ PLTS</p><p className="text-base font-black text-emerald-700 mt-1">0,82 <span className="text-[10px] font-normal text-slate-400">Kg/kWh</span></p></div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4"><p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Emisi Reduksi Harian</p><p className="text-base font-black text-slate-800 mt-1">{esgEmisiHarian > 0 ? <>{esgEmisiHarian.toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-[10px] font-normal text-slate-400">Kg</span></> : <span className="text-slate-300">—</span>}</p></div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4"><p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Emisi Reduksi Bulanan</p><p className="text-base font-black text-slate-800 mt-1">{esgEmisiBulanan > 0 ? <>{esgEmisiBulanan.toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-[10px] font-normal text-slate-400">Kg</span></> : <span className="text-slate-300">—</span>}</p></div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4"><p className="text-[9px] font-black text-emerald-600 uppercase tracking-wider">Emisi Reduksi Tahunan</p><p className="text-base font-black text-emerald-700 mt-1">{esgEmisiTahunan > 0 ? <>{esgEmisiTahunan.toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-[10px] font-normal text-slate-400">Kg</span></> : <span className="text-slate-300">—</span>}</p></div>
              </div>

              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">📈 Nilai Carbon Trading IDX PLTS</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-[#003B95]/5 border border-[#003B95]/20 rounded-2xl p-4"><p className="text-[9px] font-black text-[#003B95] uppercase tracking-wider">Harga Carbon Trading IDX PLTS</p><p className="text-base font-black text-[#003B95] mt-1">Rp 144.000 <span className="text-[10px] font-normal text-slate-400">/ton CO₂</span></p></div>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4"><p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Nilai Karbon Diperdagangkan / Bulan</p><p className="text-base font-black text-slate-800 mt-1">{esgKarbonBulanan > 0 ? `Rp ${Math.round(esgKarbonBulanan).toLocaleString("id-ID")}` : <span className="text-slate-300">—</span>}</p></div>
                <div className="bg-[#003B95]/5 border border-[#003B95]/20 rounded-2xl p-4"><p className="text-[9px] font-black text-[#003B95] uppercase tracking-wider">Nilai Karbon Diperdagangkan / Tahun</p><p className="text-base font-black text-[#003B95] mt-1">{esgKarbonTahunan > 0 ? `Rp ${Math.round(esgKarbonTahunan).toLocaleString("id-ID")}` : <span className="text-slate-300">—</span>}</p></div>
              </div>
            </section>

            {/* ROI CALCULATOR */}
            <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 mt-6">
              <h2 className="text-xl font-bold text-[#003B95] mb-1 flex items-center gap-2"><TrendingUp className="text-orange-500" /> ROI CALCULATOR</h2>
              <p className="text-xs text-slate-400 font-medium mb-6">Estimasi waktu pengembalian investasi (payback period) berdasarkan unit yang terpasang.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
                  <p className="text-[9px] font-black text-blue-500 uppercase tracking-wider mb-1">ROI CIGS per Unit</p>
                  <p className="text-3xl font-black text-blue-700">3,70 <span className="text-sm font-normal text-slate-400">tahun</span></p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Luxon Film · CIGS Thin-Film</p>
                </div>
                <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
                  <p className="text-[9px] font-black text-amber-600 uppercase tracking-wider mb-1">ROI Perovskite per Unit</p>
                  <p className="text-3xl font-black text-amber-700">3,67 <span className="text-sm font-normal text-slate-400">tahun</span></p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">Luxon Glass · Perovskite Core</p>
                </div>
                <div className={`rounded-2xl p-5 border ${roiGabungan > 0 ? 'bg-gradient-to-br from-[#003B95] to-blue-700 border-blue-400 text-white' : 'bg-slate-50 border-slate-100'}`}>
                  <p className={`text-[9px] font-black uppercase tracking-wider mb-1 ${roiGabungan > 0 ? 'text-blue-200' : 'text-slate-400'}`}>ROI Gabungan (Payback Period)</p>
                  {roiGabungan > 0 ? (
                    <>
                      <p className="text-3xl font-black text-white">{roiGabungan.toLocaleString("id-ID", { maximumFractionDigits: 2 })} <span className="text-sm font-normal opacity-70">tahun</span></p>
                      <div className="mt-3 pt-3 border-t border-white/20 space-y-1 text-[10px] text-blue-100 font-medium">
                        <div className="flex justify-between"><span>Investasi Total</span><span className="font-black text-white">Rp {Math.round(roiInvestasi).toLocaleString("id-ID")}</span></div>
                        <div className="flex justify-between"><span>Benefit / Tahun</span><span className="font-black text-white">Rp {Math.round(roiBenefit).toLocaleString("id-ID")}</span></div>
                      </div>
                    </>
                  ) : (
                    <p className="text-base font-black text-slate-300 mt-1">Isi unit untuk kalkulasi</p>
                  )}
                </div>
              </div>

              {roiGabungan > 0 && (
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Rincian Benefit Tahunan</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-bold">
                    <div className="bg-white border border-slate-100 rounded-xl p-3"><p className="text-[9px] text-slate-400 uppercase tracking-wider">Hemat Listrik CIGS/Thn</p><p className="text-sm font-black text-slate-700 mt-0.5">Rp {Math.round(hematTahunanCigs).toLocaleString("id-ID")}</p></div>
                    <div className="bg-white border border-slate-100 rounded-xl p-3"><p className="text-[9px] text-slate-400 uppercase tracking-wider">Karbon CIGS/Thn</p><p className="text-sm font-black text-slate-700 mt-0.5">Rp {Math.round(karbonTahunanCigs).toLocaleString("id-ID")}</p></div>
                    <div className="bg-white border border-slate-100 rounded-xl p-3"><p className="text-[9px] text-slate-400 uppercase tracking-wider">Hemat Listrik Perov/Thn</p><p className="text-sm font-black text-slate-700 mt-0.5">Rp {Math.round(hematTahunanPerov).toLocaleString("id-ID")}</p></div>
                    <div className="bg-white border border-slate-100 rounded-xl p-3"><p className="text-[9px] text-slate-400 uppercase tracking-wider">Karbon Perov/Thn</p><p className="text-sm font-black text-slate-700 mt-0.5">Rp {Math.round(karbonTahunanPerov).toLocaleString("id-ID")}</p></div>
                  </div>
                </div>
              )}

              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-5 flex gap-4 items-start">
                <div className="text-3xl shrink-0">🌍</div>
                <div>
                  <h4 className="text-sm font-black text-emerald-800 mb-1">Menjaga Bumi Melalui ENERVA</h4>
                  <p className="text-xs text-emerald-700 font-medium leading-relaxed">Setiap unit LUXON yang Anda pasang bukan sekadar investasi finansial — ia adalah komitmen nyata terhadap planet yang lebih sehat. Dengan teknologi kaca fotovoltaik CIGS &amp; Perovskite, gedung Anda bertransformasi menjadi pembangkit energi bersih yang menekan emisi karbon, mendukung target net-zero Indonesia 2060, dan membuka peluang pendapatan baru melalui perdagangan karbon IDX PLTS.</p>
                  <p className="text-[10px] text-emerald-600 font-bold mt-2 uppercase tracking-wider">ENERVA · Smart Energy Ecosystem · Building a Greener Future Together</p>
                </div>
              </div>
            </section>

            {/* UKURAN TEKNIS CAPAIAN */}
            <section className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 mt-6">
              <h2 className="text-xl font-bold text-[#003B95] mb-1 flex items-center gap-2"><Activity className="text-orange-500" /> UKURAN TEKNIS CAPAIAN</h2>
              <p className="text-xs text-slate-400 font-medium mb-6">Parameter teknis dihitung otomatis berdasarkan unit dan lokasi yang dipilih. Isi input di atas untuk mengaktifkan seluruh nilai.</p>

              {(() => {
                const dash = <span className="text-slate-300 font-black">—</span>;
                const pshCigsDisplay  = simLokasi ? <>{lokasiPSH[simLokasi].cigs} <span className="text-[10px] font-normal text-slate-400">jam/hari</span></> : dash;
                const pshPerovDisplay = simLokasi ? <>{lokasiPSH[simLokasi].perov} <span className="text-[10px] font-normal text-slate-400">jam/hari</span></> : dash;
                const show = hasUnits;
                const prCigsDisplay   = show ? <>0.78</> : dash;
                const prPerovDisplay  = show ? <>0.85</> : dash;
                const etaCigsDisplay  = show ? <>22.8 <span className="text-[10px] font-normal text-slate-400">%</span></> : dash;
                const etaPerovDisplay = show ? <>26.4 <span className="text-[10px] font-normal text-slate-400">%</span></> : dash;
                const gDisplay        = show ? <>1,000 <span className="text-[10px] font-normal text-slate-400">W/m²</span></> : dash;
                const vocCigsDisplay  = show ? <>0.89 <span className="text-[10px] font-normal text-slate-400">V</span></> : dash;
                const vocPerovDisplay = show ? <>1.2 <span className="text-[10px] font-normal text-slate-400">V</span></> : dash;
                const iscCigsDisplay  = show ? <>320 <span className="text-[10px] font-normal text-slate-400">A/m²</span></> : dash;
                const iscPerovDisplay = show ? <>250 <span className="text-[10px] font-normal text-slate-400">A/m²</span></> : dash;
                const ffCigsDisplay   = show ? <>80 <span className="text-[10px] font-normal text-slate-400">%</span></> : dash;
                const ffPerovDisplay  = show ? <>85 <span className="text-[10px] font-normal text-slate-400">%</span></> : dash;
                const aCigsDisplay    = A_CIGS_SIM  > 0 ? <>{A_CIGS_SIM.toLocaleString("id-ID")} <span className="text-[10px] font-normal text-slate-400">m²</span></> : dash;
                const aPerovDisplay   = A_PEROV_SIM > 0 ? <>{A_PEROV_SIM.toLocaleString("id-ID")} <span className="text-[10px] font-normal text-slate-400">m²</span></> : dash;
                const fmt2 = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
                const fmt0 = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 0 });
                const edCigsDisplay   = simEdCigs  > 0 ? <>{fmt2(simEdCigs)}  <span className="text-[10px] font-normal text-slate-400">kWh/hari</span></> : dash;
                const edPerovDisplay  = simEdPerov > 0 ? <>{fmt2(simEdPerov)} <span className="text-[10px] font-normal text-slate-400">kWh/hari</span></> : dash;
                const emCigsDisplay   = simEmCigs  > 0 ? <>{fmt0(simEmCigs)}  <span className="text-[10px] font-normal text-slate-400">kWh/bln</span></> : dash;
                const emPerovDisplay  = simEmPerov > 0 ? <>{fmt0(simEmPerov)} <span className="text-[10px] font-normal text-slate-400">kWh/bln</span></> : dash;
                const eyCigsDisplay   = simEyCigs  > 0 ? <>{fmt0(simEyCigs)}  <span className="text-[10px] font-normal text-slate-400">kWh/thn</span></> : dash;
                const eyPerovDisplay  = simEyPerov > 0 ? <>{fmt0(simEyPerov)} <span className="text-[10px] font-normal text-slate-400">kWh/thn</span></> : dash;

                type Row = { label: string; sub: string; cigs: React.ReactNode; perov: React.ReactNode; accent?: string };
                const rows: Row[] = [
                  { label: "PSH",       sub: "Peak Sun Hour",            cigs: pshCigsDisplay,   perov: pshPerovDisplay  },
                  { label: "PR",        sub: "Performance Ratio",        cigs: prCigsDisplay,    perov: prPerovDisplay   },
                  { label: "η Serapan", sub: "Serapan Efisiensi",        cigs: etaCigsDisplay,   perov: etaPerovDisplay  },
                  { label: "G",         sub: "Irradiasi Standar",        cigs: gDisplay,         perov: gDisplay         },
                  { label: "A (CIGS)",  sub: "Luas Kaca CIGS",           cigs: aCigsDisplay,     perov: <span className="text-slate-300 font-black">—</span> },
                  { label: "A (Perov)", sub: "Luas Kaca Perovskite",     cigs: <span className="text-slate-300 font-black">—</span>, perov: aPerovDisplay },
                  { label: "Voc",       sub: "Batas Atas Tegangan",      cigs: vocCigsDisplay,   perov: vocPerovDisplay  },
                  { label: "Isc",       sub: "Batas Atas Arus",          cigs: iscCigsDisplay,   perov: iscPerovDisplay  },
                  { label: "FF",        sub: "Fill Factor",              cigs: ffCigsDisplay,    perov: ffPerovDisplay   },
                  { label: "Ed",        sub: "Energi Harian",            cigs: edCigsDisplay,    perov: edPerovDisplay,  accent: 'blue'    },
                  { label: "Em",        sub: "Energi Bulanan (Ed × 30)", cigs: emCigsDisplay,    perov: emPerovDisplay,  accent: 'blue'    },
                  { label: "Ey",        sub: "Energi Tahunan (Em × 12)", cigs: eyCigsDisplay,    perov: eyPerovDisplay,  accent: 'emerald' },
                ];
                return (
                  <div className="overflow-x-auto rounded-2xl border border-slate-100">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-[#003B95] text-white">
                          <th className="text-left px-5 py-3.5 font-black tracking-widest uppercase text-[10px] w-1/3">Parameter</th>
                          <th className="text-center px-4 py-3.5 font-black tracking-widest uppercase text-[10px] w-1/3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-300 inline-block" />CIGS (Luxon Film)</span></th>
                          <th className="text-center px-4 py-3.5 font-black tracking-widest uppercase text-[10px] w-1/3"><span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-300 inline-block" />Perovskite (Luxon Glass)</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, i) => {
                          const isEd  = row.accent === 'blue';
                          const isEy  = row.accent === 'emerald';
                          const isEnergy = isEd || isEy;
                          return (
                            <tr key={i} className={`border-b border-slate-100 transition-colors ${isEy ? 'bg-emerald-50' : ''} ${isEd ? 'bg-blue-50' : ''} ${!isEnergy && i % 2 === 0 ? 'bg-white' : ''} ${!isEnergy && i % 2 !== 0 ? 'bg-slate-50/60' : ''}`}>
                              <td className="px-5 py-3.5"><span className={`font-black text-sm ${isEy ? 'text-emerald-700' : isEd ? 'text-blue-700' : 'text-slate-700'}`}>{row.label}</span><p className="text-[10px] text-slate-400 font-medium mt-0.5">{row.sub}</p></td>
                              <td className="px-4 py-3.5 text-center"><span className={`font-black text-sm ${isEy ? 'text-emerald-700' : isEd ? 'text-blue-700' : 'text-slate-800'}`}>{row.cigs}</span></td>
                              <td className="px-4 py-3.5 text-center"><span className={`font-black text-sm ${isEy ? 'text-emerald-700' : isEd ? 'text-blue-700' : 'text-slate-800'}`}>{row.perov}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              <p className="text-[10px] text-slate-400 italic font-medium mt-4 text-center">
                *Ed = PSH × PR × η Serapan × A &nbsp;|&nbsp; Em = Ed × 30 &nbsp;|&nbsp; Ey = Em × 12 &nbsp;|&nbsp; G = 1.000 W/m² (konstan)
              </p>
            </section>

          </motion.div>
        )}

        {/* ================================================================
            TAB 3 — KUSTOMISASI KONEKSI UNIT ENERVA
        ================================================================ */}
        {currentTab === 'customizer' && (
          <motion.div key="customizer-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-6 max-w-4xl mx-auto">
            <div className="bg-white border border-slate-200 shadow-xl rounded-3xl p-8 space-y-8">

              {/* HEADER */}
              <div className="border-b border-slate-100 pb-6">
                <h2 className="text-2xl font-black text-[#003B95] tracking-tight flex items-center gap-2">
                  <Settings className="text-[#F97316]" /> KUSTOMISASI KONEKSI UNIT ENERVA
                </h2>
                <p className="text-slate-400 text-xs font-medium mt-1">
                  Kelola profile pengguna dan registrasikan kode unik Enerva Anda untuk memetakan volume kapasitas modul secara instan.
                </p>
              </div>

              {/* PROFIL PENGGUNA */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-600 uppercase tracking-wider block">Nama Pengguna</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-slate-400" size={18} />
                    <input type="text" value={user.nama} onChange={(e) => setUser({ ...user, nama: e.target.value })} placeholder="Masukkan nama Anda" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] focus:bg-white transition" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-600 uppercase tracking-wider block">Alamat Email</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-slate-400 font-sans font-bold text-sm">@</span>
                    <input type="email" value={user.email} onChange={(e) => setUser({ ...user, email: e.target.value })} placeholder="Masukkan email Anda" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] focus:bg-white transition" />
                  </div>
                </div>
              </div>

              {/* TANGGAL PEMASANGAN */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-2">
                  <Calendar size={14} className="text-[#F97316]" /> Tanggal Pemasangan
                </label>
                <div className="relative max-w-xs">
                  <input
                    type="date"
                    value={tglPasang}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={(e) => handleTglPasangChange(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003B95] focus:bg-white transition cursor-pointer"
                  />
                </div>
                {tglPasang && (
                  <p className="text-[11px] text-emerald-600 font-bold">
                    ✓ Pemasangan: {new Date(tglPasang).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · {hariSejak(tglPasang)} hari lalu
                  </p>
                )}
              </div>

              {/* REGISTRASI KODE UNIK */}
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">Registrasi Kode Unik IoT Enerva</label>
                  <p className="text-[11px] text-slate-400 font-medium">Ketik kode unik kemitraan Anda (Contoh: ENERVA01, ENERVA02, ENERVA03, atau ENERVA04) lalu klik konfirmasi untuk sinkronisasi massal.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input type="text" value={typedCode} onChange={(e) => setTypedCode(e.target.value)} placeholder="Ketik Kode Unik di sini..." className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-mono font-bold uppercase text-slate-800 tracking-wider focus:outline-none focus:ring-2 focus:ring-orange-500" />
                  <button onClick={handleConfirmCode} className="px-6 py-3 bg-[#003B95] hover:bg-blue-800 text-white font-black text-xs tracking-widest uppercase rounded-2xl transition shadow-md shrink-0">Konfirmasi Kode</button>
                </div>
              </div>

              {/* COUNTER UNIT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black text-amber-800 uppercase tracking-wider">Total Terkoneksi</h4>
                    <p className="text-sm font-bold text-slate-500 mt-0.5">Luxon Glass (Perovskite Core)</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-mono font-black text-amber-700">{perovUnitCount}</span>
                    <span className="text-xs font-bold text-amber-600 ml-1">Unit</span>
                  </div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black text-blue-800 uppercase tracking-wider">Total Terkoneksi</h4>
                    <p className="text-sm font-bold text-slate-500 mt-0.5">Luxon Film (CIGS Thin-Film Core)</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-mono font-black text-blue-700">{cigsUnitCount}</span>
                    <span className="text-xs font-bold text-blue-600 ml-1">Unit</span>
                  </div>
                </div>
              </div>

              {/* ── KONEKSIKAN DENGAN ENERVA ── */}
              <div className="border-t border-slate-100 pt-8 space-y-6">
                <div>
                  <h3 className="text-lg font-black text-[#003B95] mb-1 flex items-center gap-2">
                    <Zap className="text-[#F97316]" size={18} /> Koneksikan dengan ENERVA
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    Jual carbon credit dan capaian listrik Anda melalui platform ENERVA. Klik dokumen di bawah ini untuk memulai.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* KARTU IDX × ENERVA */}
                  <button
                    onClick={() => setModalJenis('carbon')}
                    className="group relative bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-6 text-left shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,#fff_0px,#fff_1px,transparent_1px,transparent_10px)]" />
                    {/* Dokumen visual */}
                    <div className="relative z-10 mb-4">
                      <div className="bg-white/20 backdrop-blur rounded-2xl p-4 inline-block border border-white/30">
                        <div className="w-24 h-32 bg-white rounded-xl shadow-md flex flex-col items-center justify-center gap-1 p-2 border border-emerald-100">
                          <div className="w-full h-2 bg-emerald-200 rounded mb-1" />
                          <div className="w-full h-1.5 bg-slate-200 rounded" />
                          <div className="w-3/4 h-1.5 bg-slate-200 rounded" />
                          <div className="w-full h-1.5 bg-slate-200 rounded" />
                          <div className="mt-2 text-[9px] font-black text-emerald-700 text-center leading-tight">IDX × ENERVA</div>
                          <div className="text-[7px] font-bold text-slate-400 text-center">Carbon Credit</div>
                        </div>
                      </div>
                    </div>
                    <h4 className="text-base font-black text-white mb-1">Penjualan Carbon Credit</h4>
                    <p className="text-xs text-emerald-100 font-medium leading-relaxed">Jual carbon credit hasil produksi energi ENERVA Anda ke pasar IDX PLTS.</p>
                    <div className="mt-4 inline-flex items-center gap-2 bg-white/20 text-white text-xs font-black px-3 py-1.5 rounded-xl border border-white/30 group-hover:bg-white/30 transition">
                      Klik untuk Mulai →
                    </div>
                  </button>

                  {/* KARTU PLN × ENERVA */}
                  <button
                    onClick={() => setModalJenis('listrik')}
                    className="group relative bg-gradient-to-br from-[#003B95] to-blue-700 rounded-3xl p-6 text-left shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
                  >
                    <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,#fff_0px,#fff_1px,transparent_1px,transparent_10px)]" />
                    <div className="relative z-10 mb-4">
                      <div className="bg-white/20 backdrop-blur rounded-2xl p-4 inline-block border border-white/30">
                        <div className="w-24 h-32 bg-white rounded-xl shadow-md flex flex-col items-center justify-center gap-1 p-2 border border-blue-100">
                          <div className="w-full h-2 bg-blue-200 rounded mb-1" />
                          <div className="w-full h-1.5 bg-slate-200 rounded" />
                          <div className="w-3/4 h-1.5 bg-slate-200 rounded" />
                          <div className="w-full h-1.5 bg-slate-200 rounded" />
                          <div className="mt-2 text-[9px] font-black text-blue-700 text-center leading-tight">PLN × ENERVA</div>
                          <div className="text-[7px] font-bold text-slate-400 text-center">Capaian Listrik</div>
                        </div>
                      </div>
                    </div>
                    <h4 className="text-base font-black text-white mb-1">Penjualan Capaian Listrik</h4>
                    <p className="text-xs text-blue-100 font-medium leading-relaxed">Ekspor surplus listrik dari panel ENERVA Anda ke jaringan PLN.</p>
                    <div className="mt-4 inline-flex items-center gap-2 bg-white/20 text-white text-xs font-black px-3 py-1.5 rounded-xl border border-white/30 group-hover:bg-white/30 transition">
                      Klik untuk Mulai →
                    </div>
                  </button>
                </div>

                {/* CREDIT CARBON TERJUAL */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Carbon Credit Terjual</p>
                    <p className="text-2xl font-black text-white">
                      Rp {fmt(carbonTerjual, 0)}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium mt-1">80% dari total carbon credit yang dihasilkan sejak pemasangan</p>
                  </div>
                  <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-xl px-4 py-2 text-center">
                    <p className="text-[9px] font-black text-emerald-400 uppercase tracking-wider">Setara CO₂</p>
                    <p className="text-lg font-black text-emerald-300">{fmt(energiTotal * FAKTOR_CO2 * 0.8 / 1000, 3)} ton</p>
                  </div>
                </div>
              </div>

              {/* STATUS DRIVER */}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-3 text-xs text-slate-500 font-bold">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                <p>Status Driver IoT Kustomizer: Berjalan Normal &amp; Terenkripsi</p>
              </div>

            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}