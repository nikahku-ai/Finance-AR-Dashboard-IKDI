import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { SalesOrder, SOItem } from '../types';
import { 
  Search, 
  Filter, 
  Plus, 
  Trash2, 
  Edit, 
  FileText, 
  Eye, 
  X, 
  PlusCircle, 
  Coins, 
  Check, 
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function SalesOrderManager() {
  const { salesOrders, customers, addSalesOrder, updateSalesOrder, deleteSalesOrder } = useFinance();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [salesFilter, setSalesFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [selectedSO, setSelectedSO] = useState<SalesOrder | null>(null);

  // Form states for Create/Edit
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formSODate, setFormSODate] = useState('2026-06-30');
  const [formSalesPerson, setFormSalesPerson] = useState('');
  const [formStatus, setFormStatus] = useState<'Open' | 'DP' | 'Partial' | 'Paid'>('Open');
  const [formItems, setFormItems] = useState<Omit<SOItem, 'id'>[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemPrice, setNewItemPrice] = useState(0);

  // Formatting utilities
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  const getStatusBadgeClass = (status: SalesOrder['status']) => {
    switch (status) {
      case 'Paid': return 'bg-green-50 text-green-700 border-green-200';
      case 'Partial': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'DP': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Open': return 'bg-slate-50 text-slate-700 border-slate-200';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  // 1. Process Filtering & Searching
  const filteredSOs = salesOrders.filter(so => {
    const matchesSearch = 
      so.soNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      so.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      so.salesPerson.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === '' || so.status === statusFilter;
    const matchesSales = salesFilter === '' || so.salesPerson === salesFilter;

    return matchesSearch && matchesStatus && matchesSales;
  });

  // 2. Pagination Calculation
  const totalPages = Math.ceil(filteredSOs.length / itemsPerPage);
  const paginatedSOs = filteredSOs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // 3. Form Line Item handlers
  const handleAddLineItem = () => {
    if (!newItemName.trim() || newItemQty <= 0 || newItemPrice <= 0) return;
    const total = newItemQty * newItemPrice;
    setFormItems(prev => [...prev, { name: newItemName, qty: newItemQty, price: newItemPrice, total }]);
    
    // Reset individual line item inputs
    setNewItemName('');
    setNewItemQty(1);
    setNewItemPrice(0);
  };

  const handleRemoveLineItem = (index: number) => {
    setFormItems(prev => prev.filter((_, idx) => idx !== index));
  };

  // Compute form totals on the fly
  const calculateFormTotal = () => {
    return formItems.reduce((sum, item) => sum + item.total, 0);
  };

  // Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCustomerId) {
      alert('Silakan pilih Pelanggan!');
      return;
    }
    if (formItems.length === 0) {
      alert('Silakan tambahkan minimal 1 item cetakan packaging!');
      return;
    }

    const customer = customers.find(c => c.id === formCustomerId);
    if (!customer) return;

    const totalAmount = calculateFormTotal();
    // Simulate outstanding calculation
    let outstandingAmount = totalAmount;
    if (formStatus === 'Paid') {
      outstandingAmount = 0;
    } else if (formStatus === 'DP') {
      outstandingAmount = Math.round(totalAmount * 0.5); // Assume 50% paid
    } else if (formStatus === 'Partial') {
      outstandingAmount = Math.round(totalAmount * 0.7); // Assume 30% paid
    }

    // Map lines to have temporary IDs
    const itemsWithIds: SOItem[] = formItems.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`
    }));

    if (isEditMode && selectedSO) {
      updateSalesOrder({
        ...selectedSO,
        customerId: customer.id,
        customerName: customer.name,
        soDate: formSODate,
        totalAmount,
        outstandingAmount,
        status: formStatus,
        salesPerson: formSalesPerson || customer.salesPerson,
        items: itemsWithIds
      });
    } else {
      addSalesOrder({
        customerId: customer.id,
        customerName: customer.name,
        soDate: formSODate,
        totalAmount,
        outstandingAmount,
        status: formStatus,
        salesPerson: formSalesPerson || customer.salesPerson,
        items: itemsWithIds
      });
    }

    // Reset modals & form
    setIsCreateModalOpen(false);
    setIsEditMode(false);
    setSelectedSO(null);
    resetForm();
  };

  const resetForm = () => {
    setFormCustomerId('');
    setFormSODate('2026-06-30');
    setFormSalesPerson('');
    setFormStatus('Open');
    setFormItems([]);
    setNewItemName('');
    setNewItemQty(1);
    setNewItemPrice(0);
  };

  const handleOpenEdit = (so: SalesOrder) => {
    setSelectedSO(so);
    setFormCustomerId(so.customerId);
    setFormSODate(so.soDate);
    setFormSalesPerson(so.salesPerson);
    setFormStatus(so.status);
    setFormItems(so.items.map(item => ({ name: item.name, qty: item.qty, price: item.price, total: item.total })));
    setIsEditMode(true);
    setIsCreateModalOpen(true);
  };

  const handleOpenDetail = (so: SalesOrder) => {
    setSelectedSO(so);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-display font-bold text-gray-900">
            Daftar Sales Order (Kontrak Kerja)
          </h1>
          <p className="text-xs text-gray-500">
            Kelola, buat, dan pantau seluruh kesepakatan pesanan kemasan pelanggan secara terpusat
          </p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsEditMode(false); setIsCreateModalOpen(true); }}
          className="flex items-center space-x-2 bg-brand-orange hover:bg-brand-orange-dark text-white font-medium px-4 py-2.5 rounded-xl shadow-sm transition-colors text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Sales Order Baru</span>
        </button>
      </div>

      {/* Search, Filters, and Table Controls */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            placeholder="Cari No SO, Pelanggan, atau Sales..."
            className="w-full bg-slate-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange"
          />
        </div>

        {/* Status Filter */}
        <div className="w-full md:w-48">
          <select 
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-600"
          >
            <option value="">Semua Status SO</option>
            <option value="Open">Open (Baru)</option>
            <option value="DP">DP (Uang Muka)</option>
            <option value="Partial">Partial (Parsial)</option>
            <option value="Paid">Paid (Lunas)</option>
          </select>
        </div>

        {/* Sales Rep Filter */}
        <div className="w-full md:w-48">
          <select 
            value={salesFilter}
            onChange={(e) => { setSalesFilter(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-600"
          >
            <option value="">Semua Sales Person</option>
            <option value="Budi Santoso">Budi Santoso</option>
            <option value="Siska Amelia">Siska Amelia</option>
            <option value="Aditya Wijaya">Aditya Wijaya</option>
            <option value="Hendra Wijaya">Hendra Wijaya</option>
            <option value="Rian Pratama">Rian Pratama</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="so-table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-gray-100">
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">No. Sales Order</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Pelanggan</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Pemesanan</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Nilai Kontrak</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Outstanding AR</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Sales</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginatedSOs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-gray-400">
                    <AlertCircle className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm font-medium">Tidak ada Sales Order ditemukan</p>
                    <p className="text-xs mt-1">Ganti filter pencarian Anda atau buat data SO baru.</p>
                  </td>
                </tr>
              ) : (
                paginatedSOs.map((so) => (
                  <tr key={so.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <span className="text-xs font-bold text-gray-900 block">{so.soNumber}</span>
                      <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">{so.items.length} Item Kemasan</span>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-semibold text-gray-800 block line-clamp-1">{so.customerName}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-xs text-gray-600 font-mono flex items-center">
                        <Calendar className="w-3.5 h-3.5 text-gray-400 mr-1.5" />
                        {so.soDate}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold text-gray-900 font-mono">{formatIDR(so.totalAmount)}</span>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs font-bold font-mono ${so.outstandingAmount > 0 ? 'text-brand-orange' : 'text-green-600'}`}>
                        {formatIDR(so.outstandingAmount)}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-600">{so.salesPerson}</td>
                    <td className="p-4">
                      <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border uppercase ${getStatusBadgeClass(so.status)}`}>
                        {so.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button 
                          onClick={() => handleOpenDetail(so)}
                          className="p-1.5 text-gray-500 hover:text-brand-navy hover:bg-blue-50 rounded-lg transition-colors"
                          title="Lihat Detail Cetakan"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenEdit(so)}
                          className="p-1.5 text-gray-500 hover:text-brand-orange hover:bg-orange-50 rounded-lg transition-colors"
                          title="Ubah SO"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => { if(confirm('Yakin ingin menghapus Sales Order ini?')) deleteSalesOrder(so.id); }}
                          className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus SO"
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

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredSOs.length)} dari {filteredSOs.length} SO
            </span>
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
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
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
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
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-brand-navy p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="text-base font-display font-bold">
                  {isEditMode ? 'Edit Sales Order Kontrak' : 'Buat Sales Order Baru'}
                </h3>
                <p className="text-xs text-blue-100 font-light mt-0.5">
                  Lengkapi form berikut untuk mendaftarkan kontrak kerja manufaktur kemasan baru
                </p>
              </div>
              <button onClick={() => { setIsCreateModalOpen(false); resetForm(); }} className="p-1.5 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Customer Selector */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Pilih Pelanggan (Customer) *</label>
                  <select 
                    value={formCustomerId}
                    onChange={(e) => {
                      setFormCustomerId(e.target.value);
                      const targetCust = customers.find(c => c.id === e.target.value);
                      if (targetCust) setFormSalesPerson(targetCust.salesPerson);
                    }}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                  >
                    <option value="">Pilih Pelanggan...</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Sales Person (Auto-populated from customer) */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Sales Person PJ</label>
                  <input 
                    type="text"
                    value={formSalesPerson}
                    onChange={(e) => setFormSalesPerson(e.target.value)}
                    placeholder="Auto dari profil pelanggan"
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                  />
                </div>

                {/* SO Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Tanggal Kontrak SO *</label>
                  <input 
                    type="date"
                    value={formSODate}
                    onChange={(e) => setFormSODate(e.target.value)}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800 font-mono"
                  />
                </div>

                {/* Initial SO Status */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Status SO Awal</label>
                  <select 
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                  >
                    <option value="Open">Open (Baru / Belum DP)</option>
                    <option value="DP">DP (Sudah bayar Uang Muka)</option>
                    <option value="Partial">Partial (Sudah bayar Sebagian)</option>
                    <option value="Paid">Paid (Sudah lunas langsung)</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Line Item Entry Section */}
              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Item Cetakan / Kemasan Detail</h4>
                
                {/* Line Items Adder Widget */}
                <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-100">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-1">
                      <label className="block text-[10px] text-gray-500 mb-1">Nama Produk Cetakan</label>
                      <input 
                        type="text"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        placeholder="Cth: Corrugated Box Indomie"
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1">Quantity (Pcs)</label>
                      <input 
                        type="number"
                        value={newItemQty}
                        onChange={(e) => setNewItemQty(Number(e.target.value))}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1">Harga Satuan (IDR)</label>
                      <input 
                        type="number"
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(Number(e.target.value))}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={handleAddLineItem}
                    className="flex items-center space-x-1 text-xs text-brand-navy hover:text-brand-navy-dark font-semibold mt-1"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Tambahkan ke Keranjang Cetak</span>
                  </button>
                </div>

                {/* List of Added Line Items */}
                <div className="mt-4 space-y-2">
                  {formItems.length === 0 ? (
                    <p className="text-xs text-gray-400 text-center py-4 bg-slate-50 rounded-xl border border-dashed border-gray-200">
                      Belum ada item cetak ditambahkan. Gunakan formulir di atas.
                    </p>
                  ) : (
                    formItems.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-xs">
                        <div>
                          <p className="text-xs font-semibold text-gray-950">{item.name}</p>
                          <p className="text-[10px] text-gray-500 font-mono">
                            {item.qty.toLocaleString('id-ID')} Pcs x {formatIDR(item.price)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-xs font-bold text-gray-900 font-mono">{formatIDR(item.total)}</span>
                          <button 
                            type="button"
                            onClick={() => handleRemoveLineItem(idx)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Live Total Indicator */}
                {formItems.length > 0 && (
                  <div className="mt-4 flex justify-between items-center bg-brand-orange/5 p-4 rounded-xl border border-brand-orange/10">
                    <span className="text-xs font-semibold text-brand-orange">Estimasi Total Kontrak SO:</span>
                    <span className="text-sm font-bold text-brand-orange font-mono">
                      {formatIDR(calculateFormTotal())}
                    </span>
                  </div>
                )}
              </div>

              {/* Submit / Action Buttons */}
              <div className="border-t border-gray-100 pt-4 flex justify-end space-x-2">
                <button 
                  type="button" 
                  onClick={() => { setIsCreateModalOpen(false); resetForm(); }}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-slate-50 text-xs text-gray-600 font-medium"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  {isEditMode ? 'Simpan Perubahan' : 'Finalisasi & Simpan SO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {isDetailModalOpen && selectedSO && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="bg-brand-charcoal p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="text-base font-display font-bold">Detail Sales Order #{selectedSO.soNumber}</h3>
                <p className="text-xs text-gray-300 font-light mt-0.5">Spesifikasi kontrak kerja manufaktur kemasan</p>
              </div>
              <button onClick={() => { setIsDetailModalOpen(false); setSelectedSO(null); }} className="p-1.5 hover:bg-white/10 rounded-lg text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Header Info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block">Nama Pelanggan:</span>
                  <span className="font-semibold text-gray-900 block mt-1">{selectedSO.customerName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Sales Representative PJ:</span>
                  <span className="font-semibold text-gray-900 block mt-1">{selectedSO.salesPerson}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Tanggal Pemesanan:</span>
                  <span className="font-semibold text-gray-900 block mt-1 font-mono">{selectedSO.soDate}</span>
                </div>
                <div>
                  <span className="text-gray-400 block">Status Kontrak SO:</span>
                  <span className={`inline-block mt-1 font-semibold px-2 py-0.5 rounded text-[10px] border ${getStatusBadgeClass(selectedSO.status)}`}>
                    {selectedSO.status}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Itemized Production Bill</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedSO.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <div>
                        <p className="text-xs font-semibold text-gray-950">{item.name}</p>
                        <p className="text-[10px] text-gray-500 font-mono">
                          {item.qty.toLocaleString('id-ID')} Pcs x {formatIDR(item.price)}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-gray-900 font-mono">{formatIDR(item.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Outstanding / Cash Flow Footer */}
              <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-dashed border-gray-200">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider">Total Nilai Kontrak</span>
                  <p className="text-base font-bold text-gray-900 font-mono mt-1">{formatIDR(selectedSO.totalAmount)}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider">Sisa Outstanding AR</span>
                  <p className={`text-base font-bold font-mono mt-1 ${selectedSO.outstandingAmount > 0 ? 'text-brand-orange' : 'text-green-600'}`}>
                    {formatIDR(selectedSO.outstandingAmount)}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-slate-50 p-4 border-t border-gray-100 flex justify-end">
              <button 
                onClick={() => { setIsDetailModalOpen(false); setSelectedSO(null); }}
                className="px-5 py-2 bg-brand-charcoal text-white text-xs font-semibold rounded-xl"
              >
                Tutup Jendela Detail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
