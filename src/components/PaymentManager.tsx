import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Payment } from '../types';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  Calendar,
  AlertCircle,
  Coins,
  CheckCircle2,
  Clock,
  Banknote,
  DollarSign
} from 'lucide-react';

export default function PaymentManager() {
  const { payments, invoices, addPayment, updatePayment, deletePayment } = useFinance();

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals
  const [isInputModalOpen, setIsInputModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Form states
  const [formInvoiceNumber, setFormInvoiceNumber] = useState('');
  const [formPaymentDate, setFormPaymentDate] = useState('2026-06-30');
  const [formAmountPaid, setFormAmountPaid] = useState(0);
  const [formPaymentMethod, setFormPaymentMethod] = useState<'Transfer BCA' | 'Transfer Mandiri' | 'Cek/Giro' | 'Cash'>('Transfer BCA');
  const [formStatus, setFormStatus] = useState<'Cleared' | 'Pending' | 'Rejected'>('Cleared');
  const [formReferenceNumber, setFormReferenceNumber] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Formatting helper
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  const getStatusBadgeClass = (status: Payment['status']) => {
    switch (status) {
      case 'Cleared': return 'bg-green-50 text-green-700 border-green-200';
      case 'Pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Rejected': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  // Only show invoices that are NOT fully paid for new payments selector
  const activeUnpaidInvoices = invoices.filter(inv => inv.outstandingAmount > 0);

  // Filter payment list
  const filteredPayments = payments.filter(pay => {
    const matchesSearch = 
      pay.paymentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pay.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMethod = methodFilter === '' || pay.paymentMethod === methodFilter;
    const matchesStatus = statusFilter === '' || pay.status === statusFilter;

    return matchesSearch && matchesMethod && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const paginatedPayments = filteredPayments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Handle invoice change in selector to prefill amount
  const handleInvoiceSelect = (invNo: string) => {
    setFormInvoiceNumber(invNo);
    const targetInv = invoices.find(i => i.invoiceNumber === invNo);
    if (targetInv) {
      setFormAmountPaid(targetInv.outstandingAmount);
    }
  };

  // Form Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formInvoiceNumber) {
      alert('Silakan pilih nomor Invoice!');
      return;
    }
    if (formAmountPaid <= 0) {
      alert('Jumlah pembayaran harus lebih besar dari 0!');
      return;
    }

    const targetInv = invoices.find(i => i.invoiceNumber === formInvoiceNumber);
    if (!targetInv) return;

    if (isEditMode && selectedPayment) {
      updatePayment({
        ...selectedPayment,
        invoiceNumber: formInvoiceNumber,
        customerName: targetInv.customerName,
        paymentDate: formPaymentDate,
        amountPaid: formAmountPaid,
        paymentMethod: formPaymentMethod,
        status: formStatus,
        referenceNumber: formReferenceNumber,
        notes: formNotes
      });
    } else {
      addPayment({
        invoiceNumber: formInvoiceNumber,
        customerId: targetInv.customerId,
        customerName: targetInv.customerName,
        paymentDate: formPaymentDate,
        amountPaid: formAmountPaid,
        paymentMethod: formPaymentMethod,
        status: formStatus,
        referenceNumber: formReferenceNumber,
        notes: formNotes
      });
    }

    setIsInputModalOpen(false);
    setIsEditMode(false);
    setSelectedPayment(null);
    resetForm();
  };

  const resetForm = () => {
    setFormInvoiceNumber('');
    setFormPaymentDate('2026-06-30');
    setFormAmountPaid(0);
    setFormPaymentMethod('Transfer BCA');
    setFormStatus('Cleared');
    setFormReferenceNumber('');
    setFormNotes('');
  };

  const handleOpenEdit = (pay: Payment) => {
    setSelectedPayment(pay);
    setFormInvoiceNumber(pay.invoiceNumber);
    setFormPaymentDate(pay.paymentDate);
    setFormAmountPaid(pay.amountPaid);
    setFormPaymentMethod(pay.paymentMethod);
    setFormStatus(pay.status);
    setFormReferenceNumber(pay.referenceNumber);
    setFormNotes(pay.notes || '');
    setIsEditMode(true);
    setIsInputModalOpen(true);
  };

  // KPIs
  const totalClearedCollection = payments.filter(p => p.status === 'Cleared').reduce((sum, p) => sum + p.amountPaid, 0);
  const totalPendingCollection = payments.filter(p => p.status === 'Pending').reduce((sum, p) => sum + p.amountPaid, 0);

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-display font-bold text-gray-900 dark:text-white">
            Penerimaan Pembayaran (Collection Depot)
          </h1>
          <p className="text-xs text-gray-500">
            Catat pelunasan invoice, kelola pencairan giro, serta lakukan rekonsiliasi kas bank real-time
          </p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsEditMode(false); setIsInputModalOpen(true); }}
          className="flex items-center space-x-1.5 bg-brand-orange hover:bg-brand-orange-dark text-white font-medium px-3.5 py-2 rounded-md shadow-sm transition-colors text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Input Pembayaran Baru</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="ikdi-card p-3 bg-white flex items-center space-x-3">
          <div className="p-2 bg-green-50 text-green-600 rounded">
            <Coins className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Total Kas Diterima (Cleared)</p>
            <h4 className="text-xs font-bold text-green-600 font-mono mt-0.5">{formatIDR(totalClearedCollection)}</h4>
          </div>
        </div>

        <div className="ikdi-card p-3 bg-white flex items-center space-x-3">
          <div className="p-2 bg-yellow-50 text-yellow-600 rounded">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Total Dana Mengambang (Pending)</p>
            <h4 className="text-xs font-bold text-yellow-600 font-mono mt-0.5">{formatIDR(totalPendingCollection)}</h4>
          </div>
        </div>

        <div className="ikdi-card p-3 bg-white flex items-center space-x-3">
          <div className="p-2 bg-blue-50 text-blue-500 rounded">
            <Banknote className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Rasio Setoran BCA vs Lainnya</p>
            <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 font-mono mt-0.5">
              {payments.filter(p => p.paymentMethod === 'Transfer BCA').length} BCA / {payments.filter(p => p.paymentMethod !== 'Transfer BCA').length} Lain
            </h4>
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Cari No Bukti, Invoice, Pelanggan, Ref BCA/Mandiri..."
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange"
          />
        </div>

        <div className="w-full md:w-44">
          <select 
            value={methodFilter}
            onChange={(e) => { setMethodFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange text-gray-600"
          >
            <option value="">Semua Metode Pembayaran</option>
            <option value="Transfer BCA">Transfer BCA</option>
            <option value="Transfer Mandiri">Transfer Mandiri</option>
            <option value="Cek/Giro">Cek/Giro</option>
            <option value="Cash">Cash</option>
          </select>
        </div>

        <div className="w-full md:w-44">
          <select 
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange text-gray-600"
          >
            <option value="">Semua Status Dana</option>
            <option value="Cleared">Cleared (Cair)</option>
            <option value="Pending">Pending (Kliring)</option>
            <option value="Rejected">Rejected (Gagal/Tolak)</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden" id="payments-table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-gray-500 dark:text-slate-400">
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">No. Transaksi Masuk</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Nomor Invoice</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Nama Pelanggan</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Tanggal Bayar</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Jumlah Disetor</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Metode Bayar</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Nomor Referensi</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Status</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {paginatedPayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-gray-400">
                    <AlertCircle className="w-6 h-6 mx-auto text-gray-300 mb-1.5" />
                    <p className="text-sm font-medium">Tidak ada Riwayat Pembayaran ditemukan</p>
                    <p className="text-xs mt-0.5">Coba sesuaikan filter Anda.</p>
                  </td>
                </tr>
              ) : (
                paginatedPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-2 px-3">
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-200 font-mono block">{pay.paymentNumber}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-200 font-mono block">{pay.invoiceNumber}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs font-semibold text-gray-800 dark:text-slate-300 block line-clamp-1">{pay.customerName}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs text-gray-600 dark:text-slate-400 font-mono flex items-center">
                        <Calendar className="w-3.5 h-3.5 text-gray-400 mr-1.5" />
                        {pay.paymentDate}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs font-bold text-green-600 font-mono">{formatIDR(pay.amountPaid)}</span>
                    </td>
                    <td className="py-2 px-3 text-xs text-gray-600 dark:text-slate-400">{pay.paymentMethod}</td>
                    <td className="py-2 px-3">
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate max-w-[120px] block" title={pay.referenceNumber}>
                        {pay.referenceNumber || '-'}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <span className={`text-[9px] font-semibold px-2 py-0.5 rounded border uppercase ${getStatusBadgeClass(pay.status)}`}>
                        {pay.status}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center justify-center space-x-1">
                        <button 
                          onClick={() => handleOpenEdit(pay)}
                          className="p-1 text-gray-500 hover:text-brand-orange hover:bg-orange-50 dark:hover:bg-slate-800 rounded transition-colors"
                          title="Ubah Rincian Bayar"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => { if(confirm('Yakin ingin menghapus setoran pembayaran ini? Outstanding tagihan akan disesuaikan kembali.')) deletePayment(pay.id); }}
                          className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-800 rounded transition-colors"
                          title="Batalkan Setoran"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredPayments.length)} dari {filteredPayments.length} Pembayaran
            </span>
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg font-semibold ${currentPage === page ? 'bg-brand-orange text-white' : 'border border-gray-200 bg-white hover:bg-gray-50'}`}
                >
                  {page}
                </button>
              ))}
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {/* INPUT / EDIT MODAL */}
      {isInputModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-brand-navy p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="text-base font-display font-bold">
                  {isEditMode ? 'Edit Riwayat Setoran' : 'Input Setoran Pembayaran'}
                </h3>
                <p className="text-xs text-blue-100 font-light mt-0.5">
                  Rekonsiliasi langsung piutang invoice PT IKDI
                </p>
              </div>
              <button onClick={() => { setIsInputModalOpen(false); resetForm(); }} className="p-1.5 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {/* Invoice Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Pilih Faktur Invoice *</label>
                {isEditMode ? (
                  <input 
                    type="text" 
                    value={formInvoiceNumber} 
                    disabled 
                    className="w-full bg-slate-100 border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-500 font-mono"
                  />
                ) : (
                  <select 
                    value={formInvoiceNumber}
                    onChange={(e) => handleInvoiceSelect(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                  >
                    <option value="">-- Pilih Invoice Outstanding --</option>
                    {activeUnpaidInvoices.map(inv => (
                      <option key={inv.id} value={inv.invoiceNumber}>
                        {inv.invoiceNumber} ({inv.customerName} - Sisa: {formatIDR(inv.outstandingAmount)})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Amount Paid */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Jumlah Pembayaran Diterima (IDR) *</label>
                <input 
                  type="number"
                  value={formAmountPaid}
                  onChange={(e) => setFormAmountPaid(Number(e.target.value))}
                  required
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Method */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Metode Setoran</label>
                  <select 
                    value={formPaymentMethod}
                    onChange={(e) => setFormPaymentMethod(e.target.value as any)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  >
                    <option value="Transfer BCA">Transfer BCA</option>
                    <option value="Transfer Mandiri">Transfer Mandiri</option>
                    <option value="Cek/Giro">Cek/Giro</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Status Pencairan</label>
                  <select 
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  >
                    <option value="Cleared">Cleared (Lunas)</option>
                    <option value="Pending">Pending (Kliring)</option>
                    <option value="Rejected">Rejected (Batal/Ditolak)</option>
                  </select>
                </div>
              </div>

              {/* Reference Number */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nomor Referensi (ID Transaksi/Cek) *</label>
                <input 
                  type="text"
                  value={formReferenceNumber}
                  onChange={(e) => setFormReferenceNumber(e.target.value)}
                  placeholder="Cth: REF-BCA-10291, GIRO-098812"
                  required
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono text-gray-800"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Notes Pembayaran</label>
                <textarea 
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Cth: Pelunasan sisa tagihan kemasan biskuit Mayora Roma..."
                  rows={2}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-800"
                ></textarea>
              </div>

              {/* Actions */}
              <div className="pt-4 flex justify-end space-x-2 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => { setIsInputModalOpen(false); resetForm(); }}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-slate-50 text-xs text-gray-600 font-medium"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-xs font-semibold shadow-sm"
                >
                  {isEditMode ? 'Simpan Perubahan' : 'Proses Setoran'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
