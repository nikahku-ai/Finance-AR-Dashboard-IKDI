import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Invoice, SalesOrder } from '../types';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  Eye, 
  X, 
  Calendar,
  AlertCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export default function InvoiceManager() {
  const { invoices, salesOrders, addInvoice, updateInvoice, deleteInvoice } = useFinance();

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [salesFilter, setSalesFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Form states
  const [formSONumber, setFormSONumber] = useState('');
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formCustomerName, setFormCustomerName] = useState('');
  const [formInvoiceDate, setFormInvoiceDate] = useState('2026-06-30');
  const [formDueDate, setFormDueDate] = useState('2026-07-30');
  const [formTotalAmount, setFormTotalAmount] = useState(0);
  const [formPaidAmount, setFormPaidAmount] = useState(0);
  const [formStatus, setFormStatus] = useState<'Unpaid' | 'Partial' | 'Paid' | 'Overdue'>('Unpaid');
  const [formSalesPerson, setFormSalesPerson] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Formatting Helper
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  const getStatusBadgeClass = (status: Invoice['status']) => {
    switch (status) {
      case 'Paid': return 'bg-green-50 text-green-700 border-green-200';
      case 'Partial': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Overdue': return 'bg-red-50 text-red-700 border-red-200';
      case 'Unpaid': return 'bg-orange-50 text-brand-orange border-orange-200';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  // Search & Filters Applied
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.soNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.salesPerson.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === '' || inv.status === statusFilter;
    const matchesSales = salesFilter === '' || inv.salesPerson === salesFilter;

    return matchesSearch && matchesStatus && matchesSales;
  });

  // Pagination
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const paginatedInvoices = filteredInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Auto-populate form when Sales Order is selected
  const handleSOChange = (soNo: string) => {
    setFormSONumber(soNo);
    const matchedSO = salesOrders.find(s => s.soNumber === soNo);
    if (matchedSO) {
      setFormCustomerId(matchedSO.customerId);
      setFormCustomerName(matchedSO.customerName);
      setFormTotalAmount(matchedSO.totalAmount);
      setFormSalesPerson(matchedSO.salesPerson);
      
      // Default set paidAmount based on SO status
      if (matchedSO.status === 'Paid') {
        setFormPaidAmount(matchedSO.totalAmount);
        setFormStatus('Paid');
      } else if (matchedSO.status === 'DP') {
        setFormPaidAmount(Math.round(matchedSO.totalAmount * 0.5));
        setFormStatus('Partial');
      } else {
        setFormPaidAmount(0);
        setFormStatus('Unpaid');
      }
    }
  };

  // Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerName) {
      alert('Silakan pilih Sales Order rujukan atau isi nama pelanggan!');
      return;
    }

    const outstandingAmount = Math.max(0, formTotalAmount - formPaidAmount);
    // Auto-compute status
    let finalStatus = formStatus;
    if (outstandingAmount === 0) {
      finalStatus = 'Paid';
    } else {
      // Check overdue based on 2026-06-30
      const isOverdue = formDueDate < '2026-06-30';
      finalStatus = isOverdue ? 'Overdue' : (formPaidAmount > 0 ? 'Partial' : 'Unpaid');
    }

    if (isEditMode && selectedInvoice) {
      updateInvoice({
        ...selectedInvoice,
        soNumber: formSONumber,
        customerName: formCustomerName,
        invoiceDate: formInvoiceDate,
        dueDate: formDueDate,
        totalAmount: formTotalAmount,
        paidAmount: formPaidAmount,
        outstandingAmount,
        status: finalStatus,
        salesPerson: formSalesPerson,
        notes: formNotes
      });
    } else {
      addInvoice({
        soNumber: formSONumber,
        customerId: formCustomerId || 'MOCK-CUST',
        customerName: formCustomerName,
        invoiceDate: formInvoiceDate,
        dueDate: formDueDate,
        totalAmount: formTotalAmount,
        paidAmount: formPaidAmount,
        outstandingAmount,
        status: finalStatus,
        salesPerson: formSalesPerson,
        notes: formNotes
      });
    }

    setIsCreateModalOpen(false);
    setIsEditMode(false);
    setSelectedInvoice(null);
    resetForm();
  };

  const resetForm = () => {
    setFormSONumber('');
    setFormCustomerId('');
    setFormCustomerName('');
    setFormInvoiceDate('2026-06-30');
    setFormDueDate('2026-07-30');
    setFormTotalAmount(0);
    setFormPaidAmount(0);
    setFormStatus('Unpaid');
    setFormSalesPerson('');
    setFormNotes('');
  };

  const handleOpenEdit = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setFormSONumber(inv.soNumber);
    setFormCustomerId(inv.customerId);
    setFormCustomerName(inv.customerName);
    setFormInvoiceDate(inv.invoiceDate);
    setFormDueDate(inv.dueDate);
    setFormTotalAmount(inv.totalAmount);
    setFormPaidAmount(inv.paidAmount);
    setFormStatus(inv.status);
    setFormSalesPerson(inv.salesPerson);
    setFormNotes(inv.notes || '');
    setIsEditMode(true);
    setIsCreateModalOpen(true);
  };

  const handleOpenDetail = (inv: Invoice) => {
    setSelectedInvoice(inv);
    setIsDetailModalOpen(true);
  };

  // Aging Analysis Quick Widgets (on top of list)
  const outstandingInvoices = invoices.filter(i => i.outstandingAmount > 0);
  const totalOutstanding = outstandingInvoices.reduce((sum, i) => sum + i.outstandingAmount, 0);
  const totalOverdue = invoices.filter(i => i.status === 'Overdue').reduce((sum, i) => sum + i.outstandingAmount, 0);

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-display font-bold text-gray-900 dark:text-white">
            Invoice Center & Penagihan
          </h1>
          <p className="text-xs text-gray-500">
            Penerbitan faktur tagihan, monitoring jatuh tempo, dan klasifikasi piutang berdasarkan usia cetakan
          </p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsEditMode(false); setIsCreateModalOpen(true); }}
          className="flex items-center space-x-1.5 bg-brand-orange hover:bg-brand-orange-dark text-white font-medium px-3.5 py-2 rounded-md shadow-sm transition-colors text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Terbitkan Invoice Baru</span>
        </button>
      </div>

      {/* Mini Aging Dashboard Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="ikdi-card p-3 bg-white flex items-center space-x-3">
          <div className="p-2 bg-red-50 text-red-500 rounded">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Total Piutang Overdue</p>
            <h4 className="text-xs font-bold text-red-600 font-mono mt-0.5">{formatIDR(totalOverdue)}</h4>
          </div>
        </div>

        <div className="ikdi-card p-3 bg-white flex items-center space-x-3">
          <div className="p-2 bg-yellow-50 text-yellow-600 rounded">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Outstanding Aktif</p>
            <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 font-mono mt-0.5">{formatIDR(totalOutstanding)}</h4>
          </div>
        </div>

        <div className="ikdi-card p-3 bg-white flex items-center space-x-3">
          <div className="p-2 bg-green-50 text-green-500 rounded">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider">Invoice Terbayar Lunas</p>
            <h4 className="text-xs font-bold text-green-600 font-mono mt-0.5">
              {invoices.filter(i => i.status === 'Paid').length} Tagihan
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
            placeholder="Cari No Invoice, No SO, Pelanggan..."
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange"
          />
        </div>

        <div className="w-full md:w-44">
          <select 
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange text-gray-600"
          >
            <option value="">Semua Status Invoice</option>
            <option value="Unpaid">Unpaid (Belum Bayar)</option>
            <option value="Partial">Partial (Sebagian)</option>
            <option value="Paid">Paid (Lunas)</option>
            <option value="Overdue">Overdue (Jatuh Tempo)</option>
          </select>
        </div>

        <div className="w-full md:w-44">
          <select 
            value={salesFilter}
            onChange={(e) => { setSalesFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange text-gray-600"
          >
            <option value="">Semua Sales PJ</option>
            <option value="Budi Santoso">Budi Santoso</option>
            <option value="Siska Amelia">Siska Amelia</option>
            <option value="Aditya Wijaya">Aditya Wijaya</option>
            <option value="Hendra Wijaya">Hendra Wijaya</option>
            <option value="Rian Pratama">Rian Pratama</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden" id="invoice-table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-gray-500 dark:text-slate-400">
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">No. Invoice</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Pelanggan</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Tanggal Terbit / Due Date</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Total Tagihan</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Terbayar</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Outstanding AR</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider">Status</th>
                <th className="py-2 px-3 font-semibold uppercase tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {paginatedInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-gray-400">
                    <AlertCircle className="w-6 h-6 mx-auto text-gray-300 mb-1.5" />
                    <p className="text-sm font-medium">Tidak ada Invoice ditemukan</p>
                    <p className="text-xs mt-0.5">Sesuaikan filter atau klik "Terbitkan Invoice Baru" di atas.</p>
                  </td>
                </tr>
              ) : (
                paginatedInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-2 px-3">
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-200 block">{inv.invoiceNumber}</span>
                      <span className="text-[10px] text-gray-400 block font-mono">SO: {inv.soNumber || '-'}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs font-semibold text-gray-800 dark:text-slate-300 block line-clamp-1">{inv.customerName}</span>
                      <span className="text-[10px] text-gray-400 block">Sales: {inv.salesPerson}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs text-gray-600 dark:text-slate-400 block font-mono">Date: {inv.invoiceDate}</span>
                      <span className="text-[10px] text-red-500 font-semibold block font-mono mt-0.5">Due: {inv.dueDate}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs font-bold text-gray-900 dark:text-slate-200 font-mono">{formatIDR(inv.totalAmount)}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="text-xs text-green-600 font-mono font-semibold">{formatIDR(inv.paidAmount)}</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className={`text-xs font-bold font-mono ${inv.outstandingAmount > 0 ? 'text-brand-orange' : 'text-green-600'}`}>
                        {formatIDR(inv.outstandingAmount)}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <span className={`text-[9px] font-semibold px-2 py-0.5 rounded border uppercase ${getStatusBadgeClass(inv.status)}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <button 
                          onClick={() => handleOpenDetail(inv)}
                          className="p-1 text-gray-500 hover:text-brand-navy dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded transition-colors"
                          title="Lihat Detail Faktur"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleOpenEdit(inv)}
                          className="p-1 text-gray-500 hover:text-brand-orange hover:bg-orange-50 dark:hover:bg-slate-800 rounded transition-colors"
                          title="Ubah Faktur"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => { if(confirm('Yakin ingin menghapus Invoice ini? Sisa piutang dan pembayaran terikat akan disesuaikan.')) deleteInvoice(inv.id); }}
                          className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Faktur"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredInvoices.length)} dari {filteredInvoices.length} Invoice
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

      {/* CREATE / EDIT MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-brand-navy p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="text-base font-display font-bold">
                  {isEditMode ? 'Edit Invoice' : 'Terbit Invoice Baru'}
                </h3>
                <p className="text-xs text-blue-100 font-light mt-0.5">Rujuk ke Sales Order untuk pengisian data otomatis</p>
              </div>
              <button onClick={() => { setIsCreateModalOpen(false); resetForm(); }} className="p-1.5 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {/* Ref Sales Order Selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Rujuk Sales Order (SO) *</label>
                <select 
                  value={formSONumber}
                  onChange={(e) => handleSOChange(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                >
                  <option value="">-- Hubungkan dengan Sales Order --</option>
                  {salesOrders.map(so => (
                    <option key={so.id} value={so.soNumber}>{so.soNumber} ({so.customerName})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Manual Customer Name (if no SO selected) */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Pelanggan</label>
                  <input 
                    type="text"
                    value={formCustomerName}
                    onChange={(e) => setFormCustomerName(e.target.value)}
                    placeholder="Auto dari SO"
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                  />
                </div>

                {/* Sales Representative */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Sales PJ</label>
                  <input 
                    type="text"
                    value={formSalesPerson}
                    onChange={(e) => setFormSalesPerson(e.target.value)}
                    placeholder="Auto dari SO"
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>

                {/* Dates */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tanggal Terbit *</label>
                  <input 
                    type="date"
                    value={formInvoiceDate}
                    onChange={(e) => setFormInvoiceDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Tanggal Jatuh Tempo *</label>
                  <input 
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono"
                  />
                </div>

                {/* Pricing Fields */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Total Tagihan (IDR) *</label>
                  <input 
                    type="number"
                    value={formTotalAmount}
                    onChange={(e) => setFormTotalAmount(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Telah Dibayar (IDR)</label>
                  <input 
                    type="number"
                    value={formPaidAmount}
                    onChange={(e) => setFormPaidAmount(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Keterangan / Notes</label>
                <textarea 
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Tambahkan catatan khusus, nomor rek penampung, atau syarat denda..."
                  rows={2}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-800"
                ></textarea>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex justify-end space-x-2 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => { setIsCreateModalOpen(false); resetForm(); }}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-slate-50 text-xs text-gray-600 font-medium"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-xs font-semibold"
                >
                  {isEditMode ? 'Simpan Perubahan' : 'Terbitkan & Cetak Faktur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVOICE DETAIL VIEW */}
      {isDetailModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col">
            {/* Header */}
            <div className="bg-brand-charcoal p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="text-sm font-display font-bold">Faktur Tagihan #{selectedInvoice.invoiceNumber}</h3>
                <p className="text-xs text-gray-300 font-light mt-0.5">PT. Inovasi Kemasan Digital Indonesia (IKDI)</p>
              </div>
              <button onClick={() => { setIsDetailModalOpen(false); setSelectedInvoice(null); }} className="p-1.5 hover:bg-white/10 rounded-lg text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 text-xs">
              {/* Customer Box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400">Ditagihkan Kepada:</span>
                <p className="text-sm font-bold text-gray-950 mt-1">{selectedInvoice.customerName}</p>
                <p className="text-gray-500 mt-1">Rujukan Sales Order: <strong className="text-brand-navy font-mono">{selectedInvoice.soNumber || 'Manual'}</strong></p>
              </div>

              {/* Details Columns */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-gray-400">Tanggal Faktur Terbit:</span>
                  <p className="font-semibold text-gray-900 mt-0.5 font-mono">{selectedInvoice.invoiceDate}</p>
                </div>
                <div>
                  <span className="text-gray-400">Tanggal Jatuh Tempo:</span>
                  <p className="font-semibold text-red-600 mt-0.5 font-mono">{selectedInvoice.dueDate}</p>
                </div>
                <div>
                  <span className="text-gray-400">Sales Representative PJ:</span>
                  <p className="font-semibold text-gray-900 mt-0.5">{selectedInvoice.salesPerson}</p>
                </div>
                <div>
                  <span className="text-gray-400">Kolektibilitas Status:</span>
                  <p className="mt-1">
                    <span className={`font-semibold px-2.5 py-0.5 rounded text-[10px] border uppercase ${getStatusBadgeClass(selectedInvoice.status)}`}>
                      {selectedInvoice.status}
                    </span>
                  </p>
                </div>
              </div>

              {/* Breakdown Ledger */}
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Total Nilai Tagihan:</span>
                  <span className="font-bold text-gray-950 font-mono">{formatIDR(selectedInvoice.totalAmount)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-100">
                  <span className="text-gray-500">Total Terbayarkan:</span>
                  <span className="font-bold text-green-600 font-mono">{formatIDR(selectedInvoice.paidAmount)}</span>
                </div>
                <div className="flex justify-between py-2 bg-brand-orange/5 px-3 rounded-lg border border-brand-orange/10 font-bold">
                  <span className="text-brand-orange">Outstanding AR Tersisa:</span>
                  <span className="text-brand-orange font-mono">{formatIDR(selectedInvoice.outstandingAmount)}</span>
                </div>
              </div>

              {/* Notes */}
              {selectedInvoice.notes && (
                <div className="border-t border-gray-100 pt-4">
                  <span className="text-gray-400 font-bold block mb-1">Catatan Internal:</span>
                  <p className="text-gray-600 italic bg-slate-50 p-3 rounded-lg leading-relaxed">{selectedInvoice.notes}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-slate-50 p-4 border-t border-gray-100 flex justify-end space-x-2">
              <button 
                onClick={() => { setIsDetailModalOpen(false); setSelectedInvoice(null); }}
                className="px-5 py-2 bg-brand-charcoal text-white text-xs font-semibold rounded-xl"
              >
                Tutup Faktur
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
