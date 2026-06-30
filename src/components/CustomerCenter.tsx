import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Customer } from '../types';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit, 
  X, 
  UserPlus, 
  CreditCard, 
  FileText, 
  Coins, 
  AlertTriangle,
  History,
  CheckCircle2,
  Calendar
} from 'lucide-react';

export default function CustomerCenter() {
  const { customers, invoices, payments, addCustomer, updateCustomer, deleteCustomer } = useFinance();

  // Selected customer for history detail view
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form inputs
  const [formName, setFormName] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formSalesPerson, setFormSalesPerson] = useState('Budi Santoso');
  const [formCreditLimit, setFormCreditLimit] = useState(1000000000);

  // Formatting helper
  const formatIDR = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  // 1. Filter customers
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.salesPerson.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];

  // 2. Compute customer historical records
  const activeCustomerInvoices = activeCustomer 
    ? invoices.filter(i => i.customerId === activeCustomer.id)
    : [];

  const activeCustomerPayments = activeCustomer
    ? payments.filter(p => p.customerId === activeCustomer.id)
    : [];

  const activeCustomerOutstanding = activeCustomerInvoices.reduce((sum, i) => sum + i.outstandingAmount, 0);

  // Customer form handlers
  const handleOpenCreate = () => {
    resetForm();
    setIsEditMode(false);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (c: Customer, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid selecting row
    setEditingCustomer(c);
    setFormName(c.name);
    setFormCompany(c.company);
    setFormEmail(c.email);
    setFormPhone(c.phone);
    setFormAddress(c.address);
    setFormSalesPerson(c.salesPerson);
    setFormCreditLimit(c.creditLimit);
    setIsEditMode(true);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCompany) {
      alert('Silakan isi Nama Pelanggan dan Nama Perusahaan!');
      return;
    }

    if (isEditMode && editingCustomer) {
      updateCustomer({
        ...editingCustomer,
        name: formName,
        company: formCompany,
        email: formEmail,
        phone: formPhone,
        address: formAddress,
        salesPerson: formSalesPerson,
        creditLimit: formCreditLimit
      });
    } else {
      addCustomer({
        name: formName,
        company: formCompany,
        email: formEmail,
        phone: formPhone,
        address: formAddress,
        salesPerson: formSalesPerson,
        creditLimit: formCreditLimit
      });
    }

    setIsFormOpen(false);
    setEditingCustomer(null);
    resetForm();
  };

  const resetForm = () => {
    setFormName('');
    setFormCompany('');
    setFormEmail('');
    setFormPhone('');
    setFormAddress('');
    setFormSalesPerson('Budi Santoso');
    setFormCreditLimit(1000000000);
  };

  const handleDelete = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Apakah Anda yakin ingin menghapus pelanggan "${name}"? Seluruh histori cetakan akan dinonaktifkan.`)) {
      deleteCustomer(id);
      if (selectedCustomerId === id) {
        setSelectedCustomerId(customers[0]?.id || '');
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-display font-bold text-gray-900 dark:text-white">
            Customer Ledger Center & Credit Risk
          </h1>
          <p className="text-xs text-gray-500">
            Kelola batas limit kredit, periksa rasio risiko piutang macet, dan telusuri riwayat tagihan per pelanggan
          </p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="flex items-center space-x-1.5 bg-brand-orange hover:bg-brand-orange-dark text-white font-medium px-3.5 py-2 rounded-md shadow-sm transition-colors text-xs"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah Pelanggan Baru</span>
        </button>
      </div>

      {/* Main Split Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        
        {/* LEFT COLUMN: Customer Master List (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-3 space-y-3">
            <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider">Daftar Rekanan Usaha</h3>
            
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, grup, atau sales..."
                className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 rounded-md pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-brand-orange"
              />
            </div>

            {/* Scrollable Customer Items */}
            <div className="space-y-2 max-h-[62vh] overflow-y-auto pr-1">
              {filteredCustomers.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">Tidak ada customer cocok</p>
              ) : (
                filteredCustomers.map((cust) => {
                  const oustandVal = invoices
                    .filter(i => i.customerId === cust.id)
                    .reduce((sum, i) => sum + i.outstandingAmount, 0);
                  
                  const limitRatio = (oustandVal / cust.creditLimit) * 100;
                  const isCritical = limitRatio > 80;

                  return (
                    <div 
                      key={cust.id}
                      onClick={() => setSelectedCustomerId(cust.id)}
                      className={`p-3 rounded border text-left cursor-pointer transition-all duration-150 ${selectedCustomerId === cust.id ? 'bg-brand-navy/5 dark:bg-slate-800/60 border-brand-navy dark:border-brand-orange shadow-xs' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-bold text-gray-950 dark:text-slate-200">{cust.name}</h4>
                          <p className="text-[10px] text-gray-500 mt-0.5">{cust.company} • PJ: {cust.salesPerson}</p>
                        </div>
                        <div className="flex space-x-1">
                          <button 
                            onClick={(e) => handleOpenEdit(cust, e)}
                            className="p-1 text-gray-400 hover:text-brand-orange hover:bg-orange-50 rounded"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={(e) => handleDelete(cust.id, cust.name, e)}
                            className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Outstanding & limit ratio */}
                      <div className="mt-2.5 flex justify-between items-center text-[10px] font-mono">
                        <span className="text-gray-400">AR: <strong className="text-gray-900 dark:text-slate-300">{formatIDR(oustandVal)}</strong></span>
                        <span className={`font-semibold ${isCritical ? 'text-red-600' : 'text-slate-500'}`}>
                          {limitRatio.toFixed(0)}% Limit
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full ${isCritical ? 'bg-red-500' : 'bg-brand-navy'}`}
                          style={{ width: `${Math.min(100, limitRatio)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Customer Ledger Details & History (7 Cols) */}
        <div className="lg:col-span-7">
          {activeCustomer ? (
            <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-4">
              {/* Profile Card Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/60">
                <div>
                  <h2 className="text-base font-display font-bold text-gray-900 dark:text-slate-200">{activeCustomer.name}</h2>
                  <p className="text-[11px] text-gray-500 mt-0.5">{activeCustomer.company} • ID: {activeCustomer.id}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5 font-mono">{activeCustomer.address}</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">PIC Sales</span>
                  <p className="text-xs font-semibold text-gray-800 dark:text-slate-300 mt-0.5">{activeCustomer.salesPerson}</p>
                </div>
              </div>

              {/* Credit limit / outstanding AR Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center space-x-1 text-gray-500 mb-0.5">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-bold uppercase tracking-wider">Plapon Kredit</span>
                  </div>
                  <p className="text-xs font-bold text-gray-900 dark:text-slate-200 font-mono">{formatIDR(activeCustomer.creditLimit)}</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center space-x-1 text-brand-orange mb-0.5">
                    <Coins className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-bold uppercase tracking-wider">Outstanding AR</span>
                  </div>
                  <p className="text-xs font-bold text-brand-orange font-mono">{formatIDR(activeCustomerOutstanding)}</p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/30 p-3 rounded border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center space-x-1 text-gray-500 mb-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-[9px] font-bold uppercase tracking-wider">Sisa Plapon</span>
                  </div>
                  <p className="text-xs font-bold text-gray-700 dark:text-slate-300 font-mono">
                    {formatIDR(Math.max(0, activeCustomer.creditLimit - activeCustomerOutstanding))}
                  </p>
                </div>
              </div>

              {/* Invoices History */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase text-gray-900 dark:text-slate-300 tracking-wider flex items-center">
                  <FileText className="w-3.5 h-3.5 text-brand-navy mr-1.5" />
                  Daftar Faktur Tagihan ({activeCustomerInvoices.length})
                </h3>

                <div className="overflow-x-auto rounded-xl border border-gray-100 max-h-48 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-gray-100">
                        <th className="p-3 font-semibold text-gray-500">Nomor Invoice</th>
                        <th className="p-3 font-semibold text-gray-500">Tanggal Terbit</th>
                        <th className="p-3 font-semibold text-gray-500">Nominal Tagihan</th>
                        <th className="p-3 font-semibold text-gray-500">Outstanding</th>
                        <th className="p-3 font-semibold text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeCustomerInvoices.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-gray-400">Belum ada invoice diterbitkan</td>
                        </tr>
                      ) : (
                        activeCustomerInvoices.map(inv => (
                          <tr key={inv.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-gray-900 font-mono">{inv.invoiceNumber}</td>
                            <td className="p-3 text-slate-500 font-mono">{inv.invoiceDate}</td>
                            <td className="p-3 font-semibold text-gray-900 font-mono">{formatIDR(inv.totalAmount)}</td>
                            <td className="p-3 font-bold text-brand-orange font-mono">{formatIDR(inv.outstandingAmount)}</td>
                            <td className="p-3">
                              <span className={`text-[9px] font-bold px-2 py-0.5 border rounded uppercase ${inv.status === 'Paid' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-brand-orange border-orange-100'}`}>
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

              {/* Payments History */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase text-gray-900 tracking-wider flex items-center">
                  <History className="w-4 h-4 text-green-600 mr-1.5" />
                  Riwayat Pembayaran Masuk ({activeCustomerPayments.length})
                </h3>

                <div className="overflow-x-auto rounded-xl border border-gray-100 max-h-48 overflow-y-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-gray-100">
                        <th className="p-3 font-semibold text-gray-500">Bukti Bayar</th>
                        <th className="p-3 font-semibold text-gray-500">Rujuk Invoice</th>
                        <th className="p-3 font-semibold text-gray-500">Tanggal Setor</th>
                        <th className="p-3 font-semibold text-gray-500">Metode</th>
                        <th className="p-3 font-semibold text-gray-500">Nominal Setor</th>
                        <th className="p-3 font-semibold text-gray-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {activeCustomerPayments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-4 text-center text-gray-400">Belum ada riwayat pembayaran masuk</td>
                        </tr>
                      ) : (
                        activeCustomerPayments.map(pay => (
                          <tr key={pay.id} className="hover:bg-slate-50/50">
                            <td className="p-3 font-bold text-gray-900 font-mono">{pay.paymentNumber}</td>
                            <td className="p-3 text-slate-500 font-mono">{pay.invoiceNumber}</td>
                            <td className="p-3 text-slate-500 font-mono">{pay.paymentDate}</td>
                            <td className="p-3 text-gray-600">{pay.paymentMethod}</td>
                            <td className="p-3 font-bold text-green-600 font-mono">{formatIDR(pay.amountPaid)}</td>
                            <td className="p-3">
                              <span className="text-[9px] font-bold bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-100">
                                {pay.status}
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
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400 h-full flex flex-col justify-center items-center">
              <UserPlus className="w-12 h-12 text-gray-200 mb-2" />
              <p className="text-sm font-semibold">Belum Ada Data Customer</p>
              <p className="text-xs mt-1">Gunakan tombol "Tambah Pelanggan Baru" di atas untuk mendaftarkan mitra.</p>
            </div>
          )}
        </div>

      </div>

      {/* CREATE / EDIT CUSTOMER MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
            <div className="bg-brand-navy p-5 text-white flex justify-between items-center">
              <div>
                <h3 className="text-base font-display font-bold">
                  {isEditMode ? 'Edit Profil Rekanan' : 'Tambah Pelanggan Baru'}
                </h3>
                <p className="text-xs text-blue-100 font-light mt-0.5 flex items-center">
                  Kemasan Digital Indonesia Customer Register
                </p>
              </div>
              <button onClick={() => { setIsFormOpen(false); resetForm(); }} className="p-1.5 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Lengkap Pelanggan *</label>
                <input 
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Cth: PT Indofood Sukses Makmur Tbk"
                  required
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Grup / Perusahaan *</label>
                <input 
                  type="text"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  placeholder="Cth: Indofood Group"
                  required
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-brand-orange text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email Finance</label>
                  <input 
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="ar@client.co.id"
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Telepon Kantor</label>
                  <input 
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="021-xxxxxx"
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Alamat Pengiriman Faktur</label>
                <input 
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Jl. Raya Sudirman Plaza Tower..."
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Sales Person PJ</label>
                  <select 
                    value={formSalesPerson}
                    onChange={(e) => setFormSalesPerson(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none text-gray-800"
                  >
                    <option value="Budi Santoso">Budi Santoso</option>
                    <option value="Siska Amelia">Siska Amelia</option>
                    <option value="Aditya Wijaya">Aditya Wijaya</option>
                    <option value="Hendra Wijaya">Hendra Wijaya</option>
                    <option value="Rian Pratama">Rian Pratama</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Limit Kredit (IDR) *</label>
                  <input 
                    type="number"
                    value={formCreditLimit}
                    onChange={(e) => setFormCreditLimit(Number(e.target.value))}
                    required
                    className="w-full bg-slate-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-2 border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => { setIsFormOpen(false); resetForm(); }}
                  className="px-4 py-2 rounded-xl border border-gray-200 hover:bg-slate-50 text-xs text-gray-600 font-medium"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-orange hover:bg-brand-orange-dark text-white text-xs font-semibold"
                >
                  {isEditMode ? 'Simpan Profil' : 'Daftarkan Pelanggan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
