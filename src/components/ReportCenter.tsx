import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { 
  FileText, 
  Download, 
  Printer, 
  Calendar, 
  Filter, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';

export default function ReportCenter() {
  const { invoices, payments, customers } = useFinance();
  const [reportType, setReportType] = useState<'aging' | 'collection' | 'ledger'>('aging');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-06-30');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');

  // Formatting Helper
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  // Simulate file download
  const handleExport = (format: 'CSV' | 'PDF') => {
    setIsExporting(true);
    setExportMessage(`Menyiapkan data ${reportType.toUpperCase()} untuk export ${format}...`);
    
    setTimeout(() => {
      // Build dummy CSV string
      let csvContent = "data:text/csv;charset=utf-8,";
      if (reportType === 'aging') {
        csvContent += "Customer,Credit Limit,Outstanding AR,Overdue AR\n";
        customers.forEach(c => {
          const custInv = invoices.filter(i => i.customerId === c.id);
          const outstanding = custInv.reduce((sum, i) => sum + i.outstandingAmount, 0);
          const overdue = custInv.filter(i => i.status === 'Overdue').reduce((sum, i) => sum + i.outstandingAmount, 0);
          csvContent += `"${c.name}",${c.creditLimit},${outstanding},${overdue}\n`;
        });
      } else if (reportType === 'collection') {
        csvContent += "Payment No,Invoice No,Customer,Date,Amount Paid,Method\n";
        payments.forEach(p => {
          csvContent += `"${p.paymentNumber}","${p.invoiceNumber}","${p.customerName}","${p.paymentDate}",${p.amountPaid},"${p.paymentMethod}"\n`;
        });
      } else {
        csvContent += "Invoice No,Customer,Date,Due Date,Total,Paid,Outstanding,Status\n";
        invoices.forEach(i => {
          csvContent += `"${i.invoiceNumber}","${i.customerName}","${i.invoiceDate}","${i.dueDate}",${i.totalAmount},${i.paidAmount},${i.outstandingAmount},"${i.status}"\n`;
        });
      }

      if (format === 'CSV') {
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Laporan_IKDI_${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Trigger print simulation
        window.print();
      }

      setIsExporting(false);
      setExportMessage(`Export ${format} sukses diunduh.`);
      setTimeout(() => setExportMessage(''), 3000);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-display font-bold text-gray-900">
          Executive Report Center
        </h1>
        <p className="text-xs text-gray-500">
          Ekspor pembukuan piutang dagang, analisis penagihan bulanan, dan buat lembar penagihan lapangan secara instan
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANEL: Report Selection & Params (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-5">
          <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider">Konfigurasi Laporan</h3>
          
          <div className="space-y-4">
            {/* Report Type Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Jenis Laporan</label>
              <div className="space-y-2">
                <label className={`flex items-center p-3 rounded-xl border cursor-pointer text-xs ${reportType === 'aging' ? 'bg-brand-navy/5 border-brand-navy text-brand-navy font-bold' : 'bg-slate-50/50 border-gray-100 hover:bg-slate-50 text-gray-600'}`}>
                  <input 
                    type="radio" 
                    name="reportType" 
                    value="aging" 
                    checked={reportType === 'aging'} 
                    onChange={() => setReportType('aging')}
                    className="hidden"
                  />
                  <FileText className="w-4.5 h-4.5 mr-2" />
                  <span>Analisis Umur Piutang (Aging AR)</span>
                </label>

                <label className={`flex items-center p-3 rounded-xl border cursor-pointer text-xs ${reportType === 'collection' ? 'bg-brand-navy/5 border-brand-navy text-brand-navy font-bold' : 'bg-slate-50/50 border-gray-100 hover:bg-slate-50 text-gray-600'}`}>
                  <input 
                    type="radio" 
                    name="reportType" 
                    value="collection" 
                    checked={reportType === 'collection'} 
                    onChange={() => setReportType('collection')}
                    className="hidden"
                  />
                  <FileSpreadsheet className="w-4.5 h-4.5 mr-2" />
                  <span>Laporan Koleksi Kas Masuk</span>
                </label>

                <label className={`flex items-center p-3 rounded-xl border cursor-pointer text-xs ${reportType === 'ledger' ? 'bg-brand-navy/5 border-brand-navy text-brand-navy font-bold' : 'bg-slate-50/50 border-gray-100 hover:bg-slate-50 text-gray-600'}`}>
                  <input 
                    type="radio" 
                    name="reportType" 
                    value="ledger" 
                    checked={reportType === 'ledger'} 
                    onChange={() => setReportType('ledger')}
                    className="hidden"
                  />
                  <FileText className="w-4.5 h-4.5 mr-2" />
                  <span>Buku Pembantu Piutang (Ledger)</span>
                </label>
              </div>
            </div>

            {/* Date Range Selector */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Mulai Dari</label>
                <input 
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Sampai Dengan</label>
                <input 
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none font-mono"
                />
              </div>
            </div>

            {/* Actions Trigger */}
            <div className="pt-4 border-t border-gray-100 space-y-2">
              <button 
                onClick={() => handleExport('CSV')}
                disabled={isExporting}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor ke Microsoft Excel (CSV)</span>
              </button>

              <button 
                onClick={() => handleExport('PDF')}
                disabled={isExporting}
                className="w-full bg-brand-charcoal hover:bg-slate-800 text-white font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Ekspor PDF Dokumen</span>
              </button>
            </div>

            {/* Feedback Notifications */}
            {exportMessage && (
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700 font-medium animate-pulse">
                {exportMessage}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Live Printable Preview (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6 overflow-hidden">
          {/* Header Preview */}
          <div className="border-b-2 border-gray-900 pb-4 flex justify-between items-start">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                PT. INOVASI KEMASAN DIGITAL INDONESIA (IKDI)
              </h3>
              <p className="text-[10px] text-gray-500 mt-1">
                Kawasan Industri Percetakan & Packaging, Sidoarjo - Jawa Timur, Indonesia
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs bg-slate-100 font-bold px-3 py-1 rounded-full text-slate-800 uppercase font-mono">
                Lembar Preview Audit
              </span>
            </div>
          </div>

          {/* Dynamic Content Preview based on report selection */}
          <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Laporan: <strong className="text-gray-900 uppercase font-mono">{reportType}</strong></span>
              <span>Periode Audit: <strong className="text-gray-900 font-mono">{startDate} s/d {endDate}</strong></span>
            </div>

            {reportType === 'aging' && (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-100">
                      <th className="p-3 font-semibold text-gray-600">Pelanggan</th>
                      <th className="p-3 font-semibold text-gray-600">Plapon Kredit</th>
                      <th className="p-3 font-semibold text-gray-600">Outstanding AR</th>
                      <th className="p-3 font-semibold text-gray-600">Rasio Limit</th>
                      <th className="p-3 font-semibold text-gray-600 text-right">Macet (&gt;60 Hari)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-mono text-gray-700">
                    {customers.map((c, idx) => {
                      const custInv = invoices.filter(i => i.customerId === c.id);
                      const outstanding = custInv.reduce((sum, i) => sum + i.outstandingAmount, 0);
                      const overdue = custInv.filter(i => i.status === 'Overdue').reduce((sum, i) => sum + i.outstandingAmount, 0);
                      const ratio = (outstanding / c.creditLimit) * 100;

                      return (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          <td className="p-3 font-sans font-bold text-gray-900">{c.name}</td>
                          <td className="p-3">{formatIDR(c.creditLimit)}</td>
                          <td className="p-3 font-bold text-gray-950">{formatIDR(outstanding)}</td>
                          <td className="p-3">{ratio.toFixed(0)}%</td>
                          <td className="p-3 text-right text-red-600 font-bold">{formatIDR(overdue)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'collection' && (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-100">
                      <th className="p-3 font-semibold text-gray-600">No. Bukti Kas</th>
                      <th className="p-3 font-semibold text-gray-600">Faktur Tagihan</th>
                      <th className="p-3 font-semibold text-gray-600">Pelanggan</th>
                      <th className="p-3 font-semibold text-gray-600">Tanggal Terima</th>
                      <th className="p-3 font-semibold text-gray-600">Metode</th>
                      <th className="p-3 font-semibold text-gray-600 text-right">Dana Disetor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-mono text-gray-700">
                    {payments.map((p, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-gray-900">{p.paymentNumber}</td>
                        <td className="p-3">{p.invoiceNumber}</td>
                        <td className="p-3 font-sans font-medium text-gray-800">{p.customerName}</td>
                        <td className="p-3">{p.paymentDate}</td>
                        <td className="p-3 font-sans">{p.paymentMethod}</td>
                        <td className="p-3 text-right font-bold text-green-600">{formatIDR(p.amountPaid)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'ledger' && (
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-gray-100">
                      <th className="p-3 font-semibold text-gray-600">No. Invoice</th>
                      <th className="p-3 font-semibold text-gray-600">Pelanggan</th>
                      <th className="p-3 font-semibold text-gray-600">Tanggal Terbit</th>
                      <th className="p-3 font-semibold text-gray-600">Batas Tempo</th>
                      <th className="p-3 font-semibold text-gray-600">Total Tagihan</th>
                      <th className="p-3 font-semibold text-gray-600 text-right">Outstanding AR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 font-mono text-gray-700">
                    {invoices.map((i, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-gray-900">{i.invoiceNumber}</td>
                        <td className="p-3 font-sans font-medium text-gray-800">{i.customerName}</td>
                        <td className="p-3">{i.invoiceDate}</td>
                        <td className="p-3 text-red-500 font-bold">{i.dueDate}</td>
                        <td className="p-3 font-bold">{formatIDR(i.totalAmount)}</td>
                        <td className="p-3 text-right font-bold text-brand-orange">{formatIDR(i.outstandingAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer Signature */}
          <div className="border-t border-gray-100 pt-6 flex justify-between items-end text-xs text-gray-400">
            <div>
              <p>Dicetak secara sistem oleh: <strong>Admin Finance AR</strong></p>
              <p className="mt-1 font-mono text-[9px]">Sistem Keamanan: IS-9001-COMPLIANT</p>
            </div>
            <div className="text-center w-40">
              <p className="border-b border-gray-300 pb-16 font-semibold text-gray-700">Dra. Sulaikha</p>
              <p className="mt-1">Head of Finance & Accounting</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
