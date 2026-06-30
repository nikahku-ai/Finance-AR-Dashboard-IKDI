/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import SalesOrderManager from './components/SalesOrderManager';
import InvoiceManager from './components/InvoiceManager';
import PaymentManager from './components/PaymentManager';
import CustomerCenter from './components/CustomerCenter';
import SalesPerformance from './components/SalesPerformance';
import ReportCenter from './components/ReportCenter';
import SettingConfig from './components/SettingConfig';
import { AnimatePresence, motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  Coins, 
  Users, 
  TrendingUp, 
  FilePieChart, 
  Settings, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Bell, 
  User,
  LogOut,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Auto set current time on load
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle Dark Mode toggles
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const navSections = [
    {
      title: 'Ringkasan Eksekutif',
      items: [
        { id: 'dashboard', label: 'Dashboard Utama', desc: 'Metrik & analisis audit real-time', icon: LayoutDashboard }
      ]
    },
    {
      title: 'Proses & Aliran Piutang',
      items: [
        { id: 'orders', label: 'Pesanan Penjualan (SO)', desc: 'Validasi credit limit & order masuk', icon: Briefcase },
        { id: 'invoices', label: 'Penerbitan Invoice', desc: 'Kelola faktur tagihan & due date', icon: FileText },
        { id: 'payments', label: 'Penerimaan Kas (Collection)', desc: 'Pencatatan setoran & pelunasan piutang', icon: Coins }
      ]
    },
    {
      title: 'Kolektibilitas & Kinerja',
      items: [
        { id: 'customers', label: 'Buku Besar Pelanggan', desc: 'Detail histori & status risiko mitra', icon: Users },
        { id: 'sales', label: 'Performa Tim Sales', desc: 'Pantau target & penagihan per sales', icon: TrendingUp },
        { id: 'reports', label: 'Rekap Laporan AR', desc: 'Analisis aging & ekspor rekapitulasi', icon: FilePieChart }
      ]
    },
    {
      title: 'Konfigurasi',
      items: [
        { id: 'settings', label: 'Pengaturan Sistem & Log', desc: 'Konfigurasi simulasi & audit log', icon: Settings }
      ]
    }
  ];

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <ExecutiveDashboard onNavigate={(screen) => setActiveTab(screen)} />;
      case 'orders':
        return <SalesOrderManager />;
      case 'invoices':
        return <InvoiceManager />;
      case 'payments':
        return <PaymentManager />;
      case 'customers':
        return <CustomerCenter />;
      case 'sales':
        return <SalesPerformance />;
      case 'reports':
        return <ReportCenter />;
      case 'settings':
        return <SettingConfig />;
      default:
        return <ExecutiveDashboard onNavigate={(screen) => setActiveTab(screen)} />;
    }
  };

  return (
    <FinanceProvider>
      <div className={`min-h-screen flex ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-[#F5F7FA] text-slate-800'}`}>
        
        {/* SIDEBAR */}
        <aside 
          className={`fixed inset-y-0 left-0 z-40 flex flex-col justify-between w-60 border-r transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-brand-navy border-brand-navy-dark text-[#E3F2FD]'} ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
          id="sidebar-navigation"
        >
          {/* Logo Brand Header */}
          <div className={`flex items-center justify-between p-3.5 border-b ${isDarkMode ? 'border-slate-800' : 'border-white/10'}`}>
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 bg-brand-orange text-white rounded-md flex items-center justify-center font-display font-bold text-sm shadow-sm">
                IK
              </div>
              <div>
                <h2 className="text-xs font-display font-bold tracking-tight leading-none text-white">
                  Finance AR
                </h2>
                <span className={`text-[9px] font-mono mt-0.5 block ${isDarkMode ? 'text-gray-500' : 'text-[#BBDEFB]/70'}`}>PT IKDI Suite v4</span>
              </div>
            </div>
            {/* Collapse button for mobile only */}
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 hover:bg-white/10 rounded lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-2.5 space-y-3.5 overflow-y-auto">
            {navSections.map((section, sIdx) => (
              <div key={sIdx} className="space-y-1.5">
                {/* Section Title */}
                <div className={`px-2 text-[9px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-blue-200/50'}`}>
                  {section.title}
                </div>
                
                {/* Section Items */}
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          // On mobile, collapse sidebar automatically on click
                          if (window.innerWidth < 1024) {
                            setIsSidebarOpen(false);
                          }
                        }}
                        className={`w-full flex items-start justify-between px-2.5 py-1.5 rounded-md text-left transition-all ${
                          isActive 
                            ? 'bg-brand-orange text-white shadow-sm' 
                            : isDarkMode 
                              ? 'hover:bg-slate-800 text-slate-300 hover:text-white' 
                              : 'hover:bg-white/10 text-[#E3F2FD] hover:text-white'
                        }`}
                      >
                        <div className="flex items-start space-x-2.5 min-w-0">
                          <Icon className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${isActive ? 'text-white' : isDarkMode ? 'text-slate-400' : 'text-[#90CAF9]'}`} />
                          <div className="flex flex-col min-w-0">
                            <span className="text-[11px] font-bold tracking-wide leading-normal">{item.label}</span>
                            <span className={`text-[9px] font-medium leading-tight mt-0.5 ${isActive ? 'text-white/80' : isDarkMode ? 'text-slate-500' : 'text-[#BBDEFB]/60'}`}>
                              {item.desc}
                            </span>
                          </div>
                        </div>
                        {isActive && <ChevronRight className="w-3 h-3 flex-shrink-0 mt-1 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Sidebar System Integrity Indicator */}
          <div className={`p-3 border-t ${isDarkMode ? 'border-slate-800 bg-slate-800/20' : 'border-white/10 bg-black/10'} text-[9px] space-y-1.5`}>
            <div className="flex justify-between items-center">
              <span className={isDarkMode ? 'text-gray-500' : 'text-[#BBDEFB]/60'}>Sistem Enkripsi:</span>
              <span className="text-green-400 font-bold">SHA-256</span>
            </div>
            <div className="flex justify-between items-center">
              <span className={isDarkMode ? 'text-gray-500' : 'text-[#BBDEFB]/60'}>Rasio Risiko:</span>
              <span className="text-brand-orange font-bold font-mono">11.4% Low</span>
            </div>
          </div>
        </aside>

        {/* MAIN BODY AREA */}
        <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
          
          {/* TOPBAR */}
          <header className={`h-11 border-b flex items-center justify-between px-4 sticky top-0 z-30 backdrop-blur-md ${isDarkMode ? 'bg-slate-950/80 border-slate-800 text-slate-100' : 'bg-white/80 border-slate-200 text-slate-800'}`}>
            
            <div className="flex items-center space-x-3">
              {/* Hamburger drawer trigger for mobile/tablet */}
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-1 hover:bg-slate-50 dark:hover:bg-slate-800 rounded lg:hidden"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              
              {/* Internal Company Badge */}
              <div className="hidden sm:flex items-center space-x-1.5 text-[11px]">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                <span className="text-gray-400 font-light">Unit Usaha:</span>
                <strong className="text-brand-navy dark:text-blue-400 font-semibold">IKDI Percetakan</strong>
              </div>
            </div>

            {/* Utility widgets (Clock, Dark Mode, Profile) */}
            <div className="flex items-center space-x-3">
              
              {/* Live Digital Clock */}
              <div className="hidden md:flex flex-col text-right font-mono text-[9px] text-gray-400">
                <span className="font-semibold text-gray-600 dark:text-slate-300">Selasa, 30 Juni 2026</span>
                <span className="text-[8px]">{currentTime || '05:02:54'} (WIB)</span>
              </div>

              {/* Dark mode button */}
              <button 
                onClick={toggleDarkMode}
                className="p-1.5 text-gray-500 hover:text-brand-orange hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all"
                title={isDarkMode ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
              >
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Profile dropdown / identity block */}
              <div className="flex items-center space-x-2 pl-2 border-l border-gray-200 dark:border-slate-800">
                <div className="w-6.5 h-6.5 bg-brand-navy/10 text-brand-navy dark:text-blue-400 rounded-md flex items-center justify-center font-bold text-[10px] border border-brand-navy/20">
                  IK
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[10px] font-bold text-gray-900 dark:text-slate-200 leading-none">idhamkhalid820@gmail.com</span>
                  <span className="text-[8px] text-gray-400 font-semibold mt-0.5">Senior Finance AR</span>
                </div>
              </div>

            </div>
          </header>

          {/* CONTENT ROUTING CONTAINER with ANIMATION FADES */}
          <main className="p-4 flex-1 overflow-y-auto max-w-[1600px] w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
              >
                {renderActiveScreen()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

      </div>
    </FinanceProvider>
  );
}
