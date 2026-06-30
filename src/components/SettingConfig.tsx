import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { 
  Settings, 
  Trash2, 
  RefreshCw, 
  ListRestart, 
  CheckCircle2, 
  Terminal, 
  Activity, 
  FileCode, 
  AlertTriangle,
  Zap
} from 'lucide-react';

export default function SettingConfig() {
  const { config, updateConfig, activityLogs, clearAllLogs, runBenchmark, resetToDefault } = useFinance();

  // Form states
  const [companyName, setCompanyName] = useState(config.companyName);
  const [taxRate, setTaxRate] = useState(config.taxRate);
  const [latePaymentFeeRate, setLatePaymentFeeRate] = useState(config.latePaymentFeeRate);
  const [gracePeriodDays, setGracePeriodDays] = useState(config.gracePeriodDays);
  const [alertDaysBeforeDue, setAlertDaysBeforeDue] = useState(config.alertDaysBeforeDue);

  const [benchmarkLoading, setBenchmarkLoading] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState<string>('');

  // Submit General Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfig({
      companyName,
      taxRate,
      latePaymentFeeRate,
      gracePeriodDays,
      alertDaysBeforeDue
    });
    alert('Konfigurasi sistem berhasil diperbarui!');
  };

  // Run performance benchmark
  const handleBenchmark = (count: number) => {
    setBenchmarkLoading(true);
    setBenchmarkResult(`Melakukan injeksi dan pengindeksan ${count * 3} transaksi...`);
    
    setTimeout(() => {
      const res = runBenchmark(count);
      setBenchmarkResult(`Benchmark Sukses! ⚡\nTerbaca dan ter-generate ${res.recordsCreated} entitas baru (Sales Orders, Invoices, Payments) dalam waktu ${res.durationMs}ms.\nStruktur state terindeks dengan komparasi pencarian O(1) cache.`);
      setBenchmarkLoading(false);
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-display font-bold text-gray-900">
          Konfigurasi & Pusat Diagnostik
        </h1>
        <p className="text-xs text-gray-500">
          Ubah parameter pembukuan, pantau audit trail masuk, serta jalankan stres-tes mesin pencarian data di bawah beban ribuan transaksi
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Configuration settings form (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* General Config */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-4 flex items-center">
              <Settings className="w-4 h-4 text-brand-orange mr-1.5" />
              Parameter Akuntansi & Faktur
            </h3>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Perusahaan / Unit Usaha *</label>
                <input 
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-850"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Persentase PPN (%)</label>
                  <input 
                    type="number"
                    step="0.1"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-850 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Persentase Denda Overdue (%/Hari)</label>
                  <input 
                    type="number"
                    step="0.01"
                    value={latePaymentFeeRate}
                    onChange={(e) => setLatePaymentFeeRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-850 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Masa Tenggang Denda (Grace Period - Hari)</label>
                  <input 
                    type="number"
                    value={gracePeriodDays}
                    onChange={(e) => setGracePeriodDays(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-850 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Hari Notifikasi Sebelum Jatuh Tempo</label>
                  <input 
                    type="number"
                    value={alertDaysBeforeDue}
                    onChange={(e) => setAlertDaysBeforeDue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-850 font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50 flex justify-end">
                <button 
                  type="submit"
                  className="bg-brand-orange hover:bg-brand-orange-dark text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  Simpan Perubahan Parameter
                </button>
              </div>
            </form>
          </div>

          {/* Benchmark Engine */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-2 flex items-center">
              <Zap className="w-4 h-4 text-yellow-500 mr-1.5" />
              High-Performance State Benchmarks
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Uji ketahanan sistem pencarian dan rendering di bawah beban data masif. Injeksi ribuan baris data langsung ke Local Ledger State.
            </p>

            <div className="grid grid-cols-3 gap-3">
              <button 
                onClick={() => handleBenchmark(50)}
                disabled={benchmarkLoading}
                className="bg-slate-50 hover:bg-slate-100 border border-gray-200 rounded-xl p-3 text-center transition-all group disabled:opacity-50"
              >
                <span className="block text-xs font-bold text-gray-900 group-hover:text-brand-orange">+150 Records</span>
                <span className="block text-[9px] text-gray-400 mt-0.5">Light Test</span>
              </button>

              <button 
                onClick={() => handleBenchmark(200)}
                disabled={benchmarkLoading}
                className="bg-slate-50 hover:bg-slate-100 border border-gray-200 rounded-xl p-3 text-center transition-all group disabled:opacity-50"
              >
                <span className="block text-xs font-bold text-gray-900 group-hover:text-brand-orange">+600 Records</span>
                <span className="block text-[9px] text-gray-400 mt-0.5">Standard Stress</span>
              </button>

              <button 
                onClick={() => handleBenchmark(500)}
                disabled={benchmarkLoading}
                className="bg-slate-50 hover:bg-slate-100 border border-gray-200 rounded-xl p-3 text-center transition-all group disabled:opacity-50"
              >
                <span className="block text-xs font-bold text-gray-900 group-hover:text-brand-orange">+1.500 Records</span>
                <span className="block text-[9px] text-gray-400 mt-0.5">Extreme Load</span>
              </button>
            </div>

            {benchmarkResult && (
              <pre className="mt-4 p-4 bg-slate-900 text-green-400 font-mono text-[10px] rounded-xl overflow-x-auto border border-slate-800 leading-relaxed whitespace-pre-wrap">
                {benchmarkResult}
              </pre>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Activity Trail Log & Master Reset (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Master Reset and Administration */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center">
              <AlertTriangle className="w-4 h-4 text-red-500 mr-1.5" />
              Pusat Administrasi & Data
            </h3>
            <p className="text-xs text-gray-500">
              Kosongkan sisa cache benchmark, hapus input manipulasi salah, atau kembalikan ke database bawaan (default).
            </p>

            <div className="pt-2">
              <button 
                onClick={() => {
                  if (confirm('Apakah Anda yakin ingin melakukan factory reset? Seluruh data kustom, SO, Invoice, dan Payment yang Anda buat akan dihapus permanent.')) {
                    resetToDefault();
                    alert('Sistem berhasil direset ke setelan standar manufaktur IKDI!');
                  }
                }}
                className="w-full bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs py-3 rounded-xl flex items-center justify-center space-x-2 border border-red-200 transition-colors"
              >
                <ListRestart className="w-4 h-4" />
                <span>Reset Database ke Setelan Pabrik</span>
              </button>
            </div>
          </div>

          {/* Activity Logs (Audit Trail) */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center">
                <Activity className="w-4 h-4 text-brand-navy mr-1.5" />
                Live Audit Trail (Log)
              </h3>
              <button 
                onClick={clearAllLogs}
                className="text-[10px] text-red-500 hover:underline font-bold"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {activityLogs.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">Belum ada aktivitas terekam.</p>
              ) : (
                activityLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs leading-relaxed">
                    <div className="flex justify-between text-[10px] text-gray-400 font-mono mb-1">
                      <span>{log.user}</span>
                      <span>{log.timestamp}</span>
                    </div>
                    <p className="font-semibold text-gray-900">{log.action}</p>
                    <p className="text-gray-500 text-[11px] mt-0.5">{log.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
