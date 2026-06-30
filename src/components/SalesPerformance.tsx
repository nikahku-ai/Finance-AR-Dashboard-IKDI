import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { 
  Trophy, 
  TrendingUp, 
  Target, 
  AlertTriangle, 
  ShieldAlert, 
  User, 
  Coins, 
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Calendar
} from 'lucide-react';

export default function SalesPerformance() {
  const { salesPerformances, invoices } = useFinance();
  const [selectedRep, setSelectedRep] = useState<string>(salesPerformances[0]?.salesPersonName || '');

  // Formatting Helper
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  const activeRep = salesPerformances.find(r => r.salesPersonName === selectedRep) || salesPerformances[0];

  // Fetch invoices for active sales rep
  const activeRepInvoices = activeRep 
    ? invoices.filter(i => i.salesPerson === activeRep.salesPersonName)
    : [];

  const activeRepOutstanding = activeRepInvoices.reduce((sum, i) => sum + i.outstandingAmount, 0);
  const activeRepOverdue = activeRepInvoices
    .filter(i => i.status === 'Overdue')
    .reduce((sum, i) => sum + i.outstandingAmount, 0);

  // Sorting performers by realizedCollection (Leaderboard)
  const sortedPerformers = [...salesPerformances].sort((a, b) => b.realizedCollection - a.realizedCollection);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-display font-bold text-gray-900">
          Kinerja Sales & Target Penagihan
        </h1>
        <p className="text-xs text-gray-500">
          Ukur efisiensi koleksi piutang masing-masing sales person, monitor pencapaian target bulanan, dan audit piutang tertunda
        </p>
      </div>

      {/* Top Performers Leaderboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Leaderboard Trophy */}
        <div className="ikdi-card p-6 bg-gradient-to-br from-amber-500 to-brand-orange text-white relative overflow-hidden flex flex-col justify-between">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none -mr-4">
            <Trophy className="w-40 h-40" />
          </div>
          <div className="relative z-10">
            <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
              Puncak Kolektor Bulan Ini
            </span>
            <h3 className="text-xl font-display font-bold mt-4 text-white">
              {sortedPerformers[0]?.salesPersonName || '-'}
            </h3>
            <p className="text-orange-100 text-xs font-light mt-1">
              Pencapaian Realisasi Tertinggi senilai <strong className="font-semibold text-white">{formatIDR(sortedPerformers[0]?.realizedCollection || 0)}</strong>
            </p>
          </div>
          <div className="mt-6 flex justify-between items-center text-xs text-white/90">
            <span className="flex items-center">
              <TrendingUp className="w-4 h-4 mr-1" /> Efektivitas Penagihan Tinggi
            </span>
            <span className="font-mono text-[10px]">RANK 1</span>
          </div>
        </div>

        {/* Card 2: Sales Monthly Summary */}
        <div className="ikdi-card p-6 bg-white flex flex-col justify-between" id="sales-stats-kpi-1">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Total Target Perusahaan</p>
              <h3 className="text-xl font-bold text-gray-800 mt-2 font-mono">
                {formatIDR(salesPerformances.reduce((sum, r) => sum + r.targetCollection, 0))}
              </h3>
            </div>
            <div className="p-2 bg-blue-50 text-brand-navy rounded-lg">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between text-xs text-gray-500">
            <span>Rata-rata Target:</span>
            <span className="font-mono font-bold text-gray-700">Rp 520.000.000</span>
          </div>
        </div>

        {/* Card 3: Total Outstanding Managed */}
        <div className="ikdi-card p-6 bg-white flex flex-col justify-between" id="sales-stats-kpi-2">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Total Piutang Managed Sales</p>
              <h3 className="text-xl font-bold text-red-600 mt-2 font-mono">
                {formatIDR(invoices.reduce((sum, i) => sum + i.outstandingAmount, 0))}
              </h3>
            </div>
            <div className="p-2 bg-red-50 text-red-500 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between text-xs text-gray-500">
            <span>Kolektibilitas Overdue:</span>
            <span className="font-mono font-bold text-red-600">
              {formatIDR(invoices.filter(i => i.status === 'Overdue').reduce((sum, i) => sum + i.outstandingAmount, 0))}
            </span>
          </div>
        </div>

      </div>

      {/* Leaderboard Progress Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales Performance List / Progress Bar (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider">Metrik Pencapaian Penagihan</h3>
          
          <div className="space-y-4">
            {salesPerformances.map((rep, idx) => {
              const pct = rep.targetCollection > 0 ? (rep.realizedCollection / rep.targetCollection) * 100 : 0;
              
              return (
                <div 
                  key={rep.id}
                  onClick={() => setSelectedRep(rep.salesPersonName)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${selectedRep === rep.salesPersonName ? 'bg-brand-navy/5 border-brand-navy shadow-xs' : 'bg-white border-gray-100 hover:bg-slate-50'}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-slate-100 text-slate-600 rounded-lg">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-950">{rep.salesPersonName}</h4>
                        <p className="text-[10px] text-gray-400">Target: {formatIDR(rep.targetCollection)}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-brand-navy font-mono">
                      {pct.toFixed(0)}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${pct >= 70 ? 'from-green-400 to-green-500' : 'from-brand-orange to-brand-orange-dark'}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    ></div>
                  </div>

                  <div className="mt-2.5 flex justify-between text-[10px] text-gray-500 font-mono">
                    <span>Realisasi: <strong className="text-green-600">{formatIDR(rep.realizedCollection)}</strong></span>
                    <span>Oustanding AR: <strong className="text-gray-700">{formatIDR(rep.outstandingAR)}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rep Detailed Breakdown Card (7 Cols) */}
        <div className="lg:col-span-7">
          {activeRep ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
              {/* Header */}
              <div className="pb-4 border-b border-gray-100 flex justify-between items-start">
                <div>
                  <span className="bg-brand-orange/10 text-brand-orange text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Profil Sales Representative
                  </span>
                  <h2 className="text-lg font-display font-bold text-gray-900 mt-2">{activeRep.salesPersonName}</h2>
                  <p className="text-xs text-gray-500 font-light mt-0.5">Penanggung Jawab Penagihan & Manajemen Piutang</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Total Ledger Invoice</span>
                  <p className="text-lg font-bold text-gray-900 font-mono mt-0.5">{activeRepInvoices.length} Faktur</p>
                </div>
              </div>

              {/* AR Risk Summary Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Realisasi Disetor</span>
                  <p className="text-sm font-bold text-green-600 font-mono mt-1">{formatIDR(activeRep.realizedCollection)}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Piutang Berjalan</span>
                  <p className="text-sm font-bold text-gray-800 font-mono mt-1">{formatIDR(activeRepOutstanding)}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-red-400 block uppercase tracking-wider">Piutang Macet (Overdue)</span>
                  <p className="text-sm font-bold text-red-600 font-mono mt-1">{formatIDR(activeRepOverdue)}</p>
                </div>
              </div>

              {/* Invoices List managed by sales rep */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-gray-900 tracking-wider">Ledger Tagihan Dibawah PJ Sales</h4>
                
                <div className="overflow-x-auto rounded-xl border border-gray-100 max-h-60 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-gray-100">
                        <th className="p-3 font-semibold text-gray-500">Nomor Invoice</th>
                        <th className="p-3 font-semibold text-gray-500">Nama Pelanggan</th>
                        <th className="p-3 font-semibold text-gray-500">Jatuh Tempo</th>
                        <th className="p-3 font-semibold text-gray-500">Total Nilai</th>
                        <th className="p-3 font-semibold text-gray-500">Outstanding</th>
                        <th className="p-3 font-semibold text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeRepInvoices.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-4 text-center text-gray-400">Belum ada invoice yang dikelola sales ini</td>
                        </tr>
                      ) : (
                        activeRepInvoices.map(inv => (
                          <tr key={inv.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-gray-900 font-mono">{inv.invoiceNumber}</td>
                            <td className="p-3 font-medium text-gray-800 truncate max-w-[120px]">{inv.customerName}</td>
                            <td className="p-3 text-slate-500 font-mono">{inv.dueDate}</td>
                            <td className="p-3 font-semibold text-gray-900 font-mono">{formatIDR(inv.totalAmount)}</td>
                            <td className={`p-3 font-bold font-mono ${inv.outstandingAmount > 0 ? 'text-brand-orange' : 'text-green-600'}`}>
                              {formatIDR(inv.outstandingAmount)}
                            </td>
                            <td className="p-3">
                              <span className={`text-[9px] font-bold px-2 py-0.5 border rounded uppercase ${inv.status === 'Paid' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center text-gray-400">
              Pilih sales rep di sebelah kiri untuk audit rincian performa.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
