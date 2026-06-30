import React, { createContext, useContext, useState, useEffect } from 'react';
import { Customer, SalesOrder, Invoice, Payment, SalesPerformance, ActivityLog, SystemConfig } from '../types';

interface FinanceContextType {
  customers: Customer[];
  salesOrders: SalesOrder[];
  invoices: Invoice[];
  payments: Payment[];
  salesPerformances: SalesPerformance[];
  activityLogs: ActivityLog[];
  config: SystemConfig;
  
  // CRUD Actions
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (id: string) => void;
  
  addSalesOrder: (so: Omit<SalesOrder, 'id' | 'soNumber'>) => void;
  updateSalesOrder: (so: SalesOrder) => void;
  deleteSalesOrder: (id: string) => void;
  
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
  updateInvoice: (invoice: Invoice) => void;
  deleteInvoice: (id: string) => void;
  
  addPayment: (payment: Omit<Payment, 'id' | 'paymentNumber'>) => void;
  updatePayment: (payment: Payment) => void;
  deletePayment: (id: string) => void;
  
  updateConfig: (config: SystemConfig) => void;
  logActivity: (action: string, details: string) => void;
  clearAllLogs: () => void;
  
  // Benchmark Engine
  runBenchmark: (count: number) => { durationMs: number, recordsCreated: number };
  resetToDefault: () => void;
  
  // Helper derived stats
  getKPIs: () => {
    totalAR: number;
    outstandingSO: number;
    dueToday: number;
    overdueAR: number;
    totalCollection: number;
    collectionRate: number;
  };
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'CUST-001', name: 'PT Indofood Sukses Makmur Tbk', company: 'Indofood Group', email: 'ar@indofood.co.id', phone: '021-57958822', address: 'Sudirman Plaza, Indofood Tower Lt. 23, Jakarta Selatan', salesPerson: 'Budi Santoso', creditLimit: 2500000000 },
  { id: 'CUST-002', name: 'PT Mayora Indah Tbk', company: 'Mayora Group', email: 'finance.kemasan@mayora.co.id', phone: '021-5655311', address: 'Jl. Tomang Raya No. 21-23, Jakarta Barat', salesPerson: 'Siska Amelia', creditLimit: 1500000000 },
  { id: 'CUST-003', name: 'PT Kalbe Farma Tbk', company: 'Kalbe Group', email: 'ap.finance@kalbe.co.id', phone: '021-42873888', address: 'Kawasan Industri Pulogadung, Jl. Letjen Suprapto, Jakarta Timur', salesPerson: 'Aditya Wijaya', creditLimit: 3000000000 },
  { id: 'CUST-004', name: 'PT Paragon Technology and Innovation', company: 'Wardah Group', email: 'finance.procurement@paragon.co.id', phone: '021-58300077', address: 'Jl. Swadarma Raya No. 4, Kampung Baru, Jakarta Barat', salesPerson: 'Hendra Wijaya', creditLimit: 1000000000 },
  { id: 'CUST-005', name: 'CV Sinar Agung Lestari', company: 'Sinar Agung', email: 'sinaragung.cetak@gmail.com', phone: '031-8982344', address: 'Jl. Rungkut Industri III No. 12, Surabaya', salesPerson: 'Rian Pratama', creditLimit: 500000000 }
];

const INITIAL_SALES_ORDERS: SalesOrder[] = [
  {
    id: 'SO-001',
    soNumber: 'SO/IKDI/2026/001',
    customerId: 'CUST-001',
    customerName: 'PT Indofood Sukses Makmur Tbk',
    soDate: '2026-06-01',
    totalAmount: 450000000,
    outstandingAmount: 0,
    status: 'Paid',
    salesPerson: 'Budi Santoso',
    items: [
      { id: 'item-1', name: 'Box Kemasan Karton Corrugated Indomie Goreng 5P', qty: 150000, price: 2000, total: 300000000 },
      { id: 'item-2', name: 'Plastik Flexible Packaging Indomie Cup', qty: 100000, price: 1500, total: 150000000 }
    ]
  },
  {
    id: 'SO-002',
    soNumber: 'SO/IKDI/2026/002',
    customerId: 'CUST-002',
    customerName: 'PT Mayora Indah Tbk',
    soDate: '2026-06-05',
    totalAmount: 320000000,
    outstandingAmount: 120000000,
    status: 'Partial',
    salesPerson: 'Siska Amelia',
    items: [
      { id: 'item-3', name: 'Kemasan Kaleng Biskuit Roma Kelapa 300g', qty: 40000, price: 8000, total: 320000000 }
    ]
  },
  {
    id: 'SO-003',
    soNumber: 'SO/IKDI/2026/003',
    customerId: 'CUST-003',
    customerName: 'PT Kalbe Farma Tbk',
    soDate: '2026-06-10',
    totalAmount: 650000000,
    outstandingAmount: 650000000,
    status: 'Open',
    salesPerson: 'Aditya Wijaya',
    items: [
      { id: 'item-4', name: 'Dus Kemasan Obat Promag isi 12 Tablet', qty: 500000, price: 1000, total: 500000000 },
      { id: 'item-5', name: 'Alumunium Foil Strip Promag', qty: 300000, price: 500, total: 150000000 }
    ]
  },
  {
    id: 'SO-004',
    soNumber: 'SO/IKDI/2026/004',
    customerId: 'CUST-004',
    customerName: 'PT Paragon Technology and Innovation',
    soDate: '2026-06-15',
    totalAmount: 180000000,
    outstandingAmount: 90000000,
    status: 'DP',
    salesPerson: 'Hendra Wijaya',
    items: [
      { id: 'item-6', name: 'Luxury Box Wardah Crystallure Serum 50ml', qty: 15000, price: 12000, total: 180000000 }
    ]
  },
  {
    id: 'SO-005',
    soNumber: 'SO/IKDI/2026/005',
    customerId: 'CUST-005',
    customerName: 'CV Sinar Agung Lestari',
    soDate: '2026-06-20',
    totalAmount: 95000000,
    outstandingAmount: 0,
    status: 'Paid',
    salesPerson: 'Rian Pratama',
    items: [
      { id: 'item-7', name: 'Sticker Label Kemasan Madu Murni 250ml', qty: 100000, price: 950, total: 95000000 }
    ]
  }
];

const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'INV-001',
    invoiceNumber: 'INV/IKDI/2026/101',
    soNumber: 'SO/IKDI/2026/001',
    customerId: 'CUST-001',
    customerName: 'PT Indofood Sukses Makmur Tbk',
    invoiceDate: '2026-06-03',
    dueDate: '2026-07-03',
    totalAmount: 450000000,
    paidAmount: 450000000,
    outstandingAmount: 0,
    status: 'Paid',
    salesPerson: 'Budi Santoso',
    notes: 'Pelunasan kemasan Indomie'
  },
  {
    id: 'INV-002',
    invoiceNumber: 'INV/IKDI/2026/102',
    soNumber: 'SO/IKDI/2026/002',
    customerId: 'CUST-002',
    customerName: 'PT Mayora Indah Tbk',
    invoiceDate: '2026-06-07',
    dueDate: '2026-06-25', // Overdue
    totalAmount: 320000000,
    paidAmount: 200000000,
    outstandingAmount: 120000000,
    status: 'Overdue',
    salesPerson: 'Siska Amelia',
    notes: 'DP 200 Juta sudah dibayar'
  },
  {
    id: 'INV-003',
    invoiceNumber: 'INV/IKDI/2026/103',
    soNumber: 'SO/IKDI/2026/004',
    customerId: 'CUST-004',
    customerName: 'PT Paragon Technology and Innovation',
    invoiceDate: '2026-06-16',
    dueDate: '2026-07-16',
    totalAmount: 180000000,
    paidAmount: 90000000,
    outstandingAmount: 90000000,
    status: 'Partial',
    salesPerson: 'Hendra Wijaya',
    notes: 'DP 50% untuk produksi Luxury Box'
  },
  {
    id: 'INV-004',
    invoiceNumber: 'INV/IKDI/2026/104',
    soNumber: 'SO/IKDI/2026/005',
    customerId: 'CUST-005',
    customerName: 'CV Sinar Agung Lestari',
    invoiceDate: '2026-06-21',
    dueDate: '2026-06-30', // Due Today (Relative to system local date 2026-06-30)
    totalAmount: 95000000,
    paidAmount: 0,
    outstandingAmount: 95000000,
    status: 'Unpaid',
    salesPerson: 'Rian Pratama',
    notes: 'Jatuh tempo hari ini'
  },
  {
    id: 'INV-005',
    invoiceNumber: 'INV/IKDI/2026/105',
    soNumber: 'SO/IKDI/2026/003',
    customerId: 'CUST-003',
    customerName: 'PT Kalbe Farma Tbk',
    invoiceDate: '2026-06-22',
    dueDate: '2026-07-22',
    totalAmount: 650000000,
    paidAmount: 0,
    outstandingAmount: 650000000,
    status: 'Unpaid',
    salesPerson: 'Aditya Wijaya',
    notes: 'Invoice Cetakan Dus Promag'
  }
];

const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 'PAY-001',
    paymentNumber: 'PAY/IKDI/2026/201',
    invoiceNumber: 'INV/IKDI/2026/101',
    customerId: 'CUST-001',
    customerName: 'PT Indofood Sukses Makmur Tbk',
    paymentDate: '2026-06-12',
    amountPaid: 450000000,
    paymentMethod: 'Transfer BCA',
    status: 'Cleared',
    referenceNumber: 'REF-BCA-88910022',
    notes: 'Pelunasan Inv 101'
  },
  {
    id: 'PAY-002',
    paymentNumber: 'PAY/IKDI/2026/202',
    invoiceNumber: 'INV/IKDI/2026/102',
    customerId: 'CUST-002',
    customerName: 'PT Mayora Indah Tbk',
    paymentDate: '2026-06-08',
    amountPaid: 200000000,
    paymentMethod: 'Transfer Mandiri',
    status: 'Cleared',
    referenceNumber: 'REF-MDR-0911221',
    notes: 'DP Kontrak Roma Kelapa'
  },
  {
    id: 'PAY-003',
    paymentNumber: 'PAY/IKDI/2026/203',
    invoiceNumber: 'INV/IKDI/2026/103',
    customerId: 'CUST-004',
    customerName: 'PT Paragon Technology and Innovation',
    paymentDate: '2026-06-18',
    amountPaid: 90000000,
    paymentMethod: 'Cek/Giro',
    status: 'Cleared',
    referenceNumber: 'GIRO-BUMI-99011',
    notes: 'DP Produksi Box Kosmetik'
  }
];

const INITIAL_SALES: SalesPerformance[] = [
  { id: 'S-01', salesPersonName: 'Budi Santoso', targetCollection: 600000000, realizedCollection: 450000000, outstandingAR: 0 },
  { id: 'S-02', salesPersonName: 'Siska Amelia', targetCollection: 500000000, realizedCollection: 200000000, outstandingAR: 120000000 },
  { id: 'S-03', salesPersonName: 'Aditya Wijaya', targetCollection: 800000000, realizedCollection: 0, outstandingAR: 650000000 },
  { id: 'S-04', salesPersonName: 'Hendra Wijaya', targetCollection: 400000000, realizedCollection: 90000000, outstandingAR: 90000000 },
  { id: 'S-05', salesPersonName: 'Rian Pratama', targetCollection: 300000000, realizedCollection: 0, outstandingAR: 95000000 }
];

const INITIAL_LOGS: ActivityLog[] = [
  { id: 'LOG-001', timestamp: '2026-06-30T08:30:00', user: 'Admin Finance', action: 'Login', details: 'Berhasil masuk ke Finance AR Dashboard V4.' },
  { id: 'LOG-002', timestamp: '2026-06-30T09:15:00', user: 'Admin Finance', action: 'Tambah Payment', details: 'Berhasil menginput pembayaran PAY-003 senilai IDR 90.000.000' },
  { id: 'LOG-003', timestamp: '2026-06-30T10:00:00', user: 'Siska Amelia (Sales)', action: 'View Outstanding', details: 'Melakukan pengecekan tagihan PT Mayora Indah Tbk' }
];

const DEFAULT_CONFIG: SystemConfig = {
  companyName: 'PT. Inovasi Kemasan Digital Indonesia (IKDI)',
  taxRate: 11,
  latePaymentFeeRate: 0.1,
  gracePeriodDays: 7,
  alertDaysBeforeDue: 5
};

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('ikdi_customers');
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(() => {
    const saved = localStorage.getItem('ikdi_sales_orders');
    return saved ? JSON.parse(saved) : INITIAL_SALES_ORDERS;
  });
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('ikdi_invoices');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });
  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem('ikdi_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });
  const [salesPerformances, setSalesPerformances] = useState<SalesPerformance[]>(() => {
    const saved = localStorage.getItem('ikdi_sales');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('ikdi_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });
  const [config, setConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem('ikdi_config');
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
  });

  // Save to LocalStorage on changes
  useEffect(() => {
    localStorage.setItem('ikdi_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('ikdi_sales_orders', JSON.stringify(salesOrders));
  }, [salesOrders]);

  useEffect(() => {
    localStorage.setItem('ikdi_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('ikdi_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('ikdi_sales', JSON.stringify(salesPerformances));
  }, [salesPerformances]);

  useEffect(() => {
    localStorage.setItem('ikdi_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('ikdi_config', JSON.stringify(config));
  }, [config]);

  // Sync / Recalculate Sales Rep Stats based on Current Invoices & Payments
  useEffect(() => {
    const updatedSales = salesPerformances.map(salesRep => {
      // Find all invoices assigned to this sales person
      const repInvoices = invoices.filter(inv => inv.salesPerson === salesRep.salesPersonName);
      const outstandingAR = repInvoices.reduce((sum, inv) => sum + inv.outstandingAmount, 0);

      // Find all payments processed for this sales person's invoices
      const invoiceNumbers = new Set(repInvoices.map(inv => inv.invoiceNumber));
      const repPayments = payments.filter(pay => pay.status === 'Cleared' && invoiceNumbers.has(pay.invoiceNumber));
      const realizedCollection = repPayments.reduce((sum, pay) => sum + pay.amountPaid, 0);

      return {
        ...salesRep,
        outstandingAR,
        realizedCollection
      };
    });
    
    // Simple state check to avoid infinite loops
    if (JSON.stringify(updatedSales) !== JSON.stringify(salesPerformances)) {
      setSalesPerformances(updatedSales);
    }
  }, [invoices, payments]);

  const logActivity = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString().split('.')[0],
      user: 'Admin Finance',
      action,
      details
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 99)]); // Limit to 100 logs
  };

  const clearAllLogs = () => {
    setActivityLogs([]);
    logActivity('Hapus Log', 'Seluruh log aktivitas dibersihkan.');
  };

  const resetToDefault = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setSalesOrders(INITIAL_SALES_ORDERS);
    setInvoices(INITIAL_INVOICES);
    setPayments(INITIAL_PAYMENTS);
    setSalesPerformances(INITIAL_SALES);
    setActivityLogs([
      { id: 'LOG-RESET', timestamp: new Date().toISOString().split('.')[0], user: 'Sistem', action: 'Reset Data', details: 'Sistem di-reset kembali ke data bawaan pabrik (default).' }
    ]);
    setConfig(DEFAULT_CONFIG);
  };

  // KPI Calculations
  const getKPIs = () => {
    const totalAR = invoices.reduce((sum, inv) => sum + inv.outstandingAmount, 0);
    const outstandingSO = salesOrders.reduce((sum, so) => sum + so.outstandingAmount, 0);
    
    // Due Today: matches current date 2026-06-30
    const dueToday = invoices
      .filter(inv => inv.dueDate === '2026-06-30' && inv.outstandingAmount > 0)
      .reduce((sum, inv) => sum + inv.outstandingAmount, 0);
      
    // Overdue AR: outstanding amount of invoices that are past due date
    const todayStr = '2026-06-30';
    const overdueAR = invoices
      .filter(inv => inv.dueDate < todayStr && inv.outstandingAmount > 0)
      .reduce((sum, inv) => sum + inv.outstandingAmount, 0);

    const totalCollection = payments
      .filter(pay => pay.status === 'Cleared')
      .reduce((sum, pay) => sum + pay.amountPaid, 0);

    const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const collectionRate = totalInvoiced > 0 ? (totalCollection / totalInvoiced) * 100 : 0;

    return {
      totalAR,
      outstandingSO,
      dueToday,
      overdueAR,
      totalCollection,
      collectionRate
    };
  };

  // CUSTOMER CRUD
  const addCustomer = (customer: Omit<Customer, 'id'>) => {
    const id = `CUST-0${customers.length + 1}`;
    const newCust: Customer = { ...customer, id };
    setCustomers(prev => [...prev, newCust]);
    logActivity('Tambah Customer', `Menambahkan customer baru: ${newCust.name} (${newCust.company})`);
  };

  const updateCustomer = (updated: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
    logActivity('Edit Customer', `Mengubah informasi customer: ${updated.name}`);
  };

  const deleteCustomer = (id: string) => {
    const target = customers.find(c => c.id === id);
    if (!target) return;
    setCustomers(prev => prev.filter(c => c.id !== id));
    logActivity('Hapus Customer', `Menghapus customer: ${target.name}`);
  };

  // SALES ORDER CRUD
  const addSalesOrder = (so: Omit<SalesOrder, 'id' | 'soNumber'>) => {
    const id = `SO-0${salesOrders.length + 1}`;
    const soNumber = `SO/IKDI/2026/0${salesOrders.length + 1}`;
    const newSO: SalesOrder = { ...so, id, soNumber };
    setSalesOrders(prev => [...prev, newSO]);
    logActivity('Tambah Sales Order', `Membuat Sales Order Baru: ${soNumber} senilai IDR ${newSO.totalAmount.toLocaleString('id-ID')}`);
  };

  const updateSalesOrder = (so: SalesOrder) => {
    setSalesOrders(prev => prev.map(s => s.id === so.id ? so : s));
    logActivity('Edit Sales Order', `Mengubah Sales Order: ${so.soNumber}`);
  };

  const deleteSalesOrder = (id: string) => {
    const target = salesOrders.find(s => s.id === id);
    if (!target) return;
    setSalesOrders(prev => prev.filter(s => s.id !== id));
    logActivity('Hapus Sales Order', `Menghapus Sales Order: ${target.soNumber}`);
  };

  // INVOICE CRUD
  const addInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const id = `INV-0${invoices.length + 1}`;
    const invoiceNumber = `INV/IKDI/2026/${invoices.length + 101}`;
    const newInvoice: Invoice = { ...invoice, id, invoiceNumber };
    setInvoices(prev => [...prev, newInvoice]);
    logActivity('Tambah Invoice', `Membuat Invoice Baru: ${invoiceNumber} senilai IDR ${newInvoice.totalAmount.toLocaleString('id-ID')}`);
  };

  const updateInvoice = (updated: Invoice) => {
    setInvoices(prev => prev.map(i => i.id === updated.id ? updated : i));
    logActivity('Edit Invoice', `Mengubah Invoice: ${updated.invoiceNumber}`);
  };

  const deleteInvoice = (id: string) => {
    const target = invoices.find(i => i.id === id);
    if (!target) return;
    setInvoices(prev => prev.filter(i => i.id !== id));
    logActivity('Hapus Invoice', `Menghapus Invoice: ${target.invoiceNumber}`);
  };

  // PAYMENT CRUD WITH INVOICE AUTO-RECONCILIATION SENSITIVITY
  const addPayment = (payment: Omit<Payment, 'id' | 'paymentNumber'>) => {
    const id = `PAY-0${payments.length + 1}`;
    const paymentNumber = `PAY/IKDI/2026/${payments.length + 201}`;
    const newPayment: Payment = { ...payment, id, paymentNumber };
    
    setPayments(prev => [...prev, newPayment]);
    logActivity('Tambah Pembayaran', `Input Pembayaran Baru: ${paymentNumber} senilai IDR ${newPayment.amountPaid.toLocaleString('id-ID')} untuk ${newPayment.invoiceNumber}`);

    // If payment is cleared, automatically update the outstanding amount on the invoice!
    if (newPayment.status === 'Cleared') {
      setInvoices(prevInvoices => {
        return prevInvoices.map(inv => {
          if (inv.invoiceNumber === newPayment.invoiceNumber) {
            const newPaid = inv.paidAmount + newPayment.amountPaid;
            const newOutstanding = Math.max(0, inv.totalAmount - newPaid);
            const newStatus = newOutstanding === 0 ? 'Paid' : (newPaid > 0 ? 'Partial' : 'Unpaid');
            return {
              ...inv,
              paidAmount: newPaid,
              outstandingAmount: newOutstanding,
              status: newStatus
            };
          }
          return inv;
        });
      });
    }
  };

  const updatePayment = (updated: Payment) => {
    // Find the original payment to handle reconciliation diff
    const original = payments.find(p => p.id === updated.id);
    if (!original) return;

    setPayments(prev => prev.map(p => p.id === updated.id ? updated : p));
    logActivity('Edit Pembayaran', `Mengubah detail pembayaran: ${updated.paymentNumber}`);

    // Re-calculate invoice reconciliation on state updates
    if (original.status === 'Cleared' || updated.status === 'Cleared') {
      setInvoices(prevInvoices => {
        return prevInvoices.map(inv => {
          if (inv.invoiceNumber === updated.invoiceNumber) {
            // First roll back original payment amount if it was cleared
            let basePaid = inv.paidAmount;
            if (original.status === 'Cleared') {
              basePaid -= original.amountPaid;
            }
            // Apply new payment amount if cleared
            if (updated.status === 'Cleared') {
              basePaid += updated.amountPaid;
            }
            
            const newOutstanding = Math.max(0, inv.totalAmount - basePaid);
            const newStatus = newOutstanding === 0 ? 'Paid' : (basePaid > 0 ? 'Partial' : 'Unpaid');
            
            return {
              ...inv,
              paidAmount: basePaid,
              outstandingAmount: newOutstanding,
              status: newStatus
            };
          }
          return inv;
        });
      });
    }
  };

  const deletePayment = (id: string) => {
    const target = payments.find(p => p.id === id);
    if (!target) return;

    setPayments(prev => prev.filter(p => p.id !== id));
    logActivity('Hapus Pembayaran', `Menghapus pembayaran: ${target.paymentNumber}`);

    // Rollback Invoice amounts if payment was cleared
    if (target.status === 'Cleared') {
      setInvoices(prevInvoices => {
        return prevInvoices.map(inv => {
          if (inv.invoiceNumber === target.invoiceNumber) {
            const newPaid = Math.max(0, inv.paidAmount - target.amountPaid);
            const newOutstanding = inv.totalAmount - newPaid;
            const newStatus = newOutstanding === 0 ? 'Paid' : (newPaid > 0 ? 'Partial' : 'Unpaid');
            return {
              ...inv,
              paidAmount: newPaid,
              outstandingAmount: newOutstanding,
              status: newStatus
            };
          }
          return inv;
        });
      });
    }
  };

  const updateConfig = (updated: SystemConfig) => {
    setConfig(updated);
    logActivity('Edit Konfigurasi', 'Mengubah konfigurasi umum sistem.');
  };

  // HIGH-PERFORMANCE BENCHMARK GENERATION ENGINE
  const runBenchmark = (count: number) => {
    const startTime = performance.now();
    
    const sampleProductNames = [
      'Dus Packaging Dus Indomie Ayam Bawang',
      'Sticker Label Botol Mayora Teh Pucuk',
      'Kemasan Foil Kalbe Cerebrofort Liquid',
      'Karton Duplex Box Wardah Lip Balm',
      'Corrugated Box Sinar Agung Cetakan 4 Warna'
    ];

    const paymentMethods: Array<'Transfer BCA' | 'Transfer Mandiri' | 'Cek/Giro' | 'Cash'> = [
      'Transfer BCA', 'Transfer Mandiri', 'Cek/Giro', 'Cash'
    ];

    const generatedSO: SalesOrder[] = [];
    const generatedInvoices: Invoice[] = [];
    const generatedPayments: Payment[] = [];

    const baseSOCount = salesOrders.length;
    const baseInvCount = invoices.length;
    const basePayCount = payments.length;

    for (let i = 1; i <= count; i++) {
      const custIndex = i % customers.length;
      const customer = customers[custIndex];
      const salesRep = customer.salesPerson;
      
      const soId = `BENCH-SO-${i}`;
      const soNumber = `SO/IKDI/BENCH/${baseSOCount + i}`;
      const totalAmount = 50000000 + (i * 1500000) % 200000000; // Realistic values

      const items = [
        {
          id: `item-bench-${i}`,
          name: sampleProductNames[i % sampleProductNames.length],
          qty: 10000 + (i * 100) % 50000,
          price: 1500,
          total: totalAmount
        }
      ];

      // Add SO
      generatedSO.push({
        id: soId,
        soNumber,
        customerId: customer.id,
        customerName: customer.name,
        soDate: '2026-06-15',
        totalAmount,
        outstandingAmount: 0,
        status: 'Paid',
        salesPerson: salesRep,
        items
      });

      // Add Invoice
      const invId = `BENCH-INV-${i}`;
      const invoiceNumber = `INV/IKDI/BENCH/${baseInvCount + i}`;
      generatedInvoices.push({
        id: invId,
        invoiceNumber,
        soNumber,
        customerId: customer.id,
        customerName: customer.name,
        invoiceDate: '2026-06-17',
        dueDate: i % 4 === 0 ? '2026-06-25' : '2026-07-15', // Some overdue
        totalAmount,
        paidAmount: totalAmount,
        outstandingAmount: 0,
        status: 'Paid',
        salesPerson: salesRep
      });

      // Add Payment
      const payId = `BENCH-PAY-${i}`;
      const paymentNumber = `PAY/IKDI/BENCH/${basePayCount + i}`;
      generatedPayments.push({
        id: payId,
        paymentNumber,
        invoiceNumber,
        customerId: customer.id,
        customerName: customer.name,
        paymentDate: '2026-06-25',
        amountPaid: totalAmount,
        paymentMethod: paymentMethods[i % paymentMethods.length],
        status: 'Cleared',
        referenceNumber: `REF-BENCH-${900000 + i}`
      });
    }

    setSalesOrders(prev => [...prev, ...generatedSO]);
    setInvoices(prev => [...prev, ...generatedInvoices]);
    setPayments(prev => [...prev, ...generatedPayments]);

    const endTime = performance.now();
    const durationMs = Math.round(endTime - startTime);
    const recordsCreated = count * 3;

    logActivity('Benchmark Performa', `Berhasil meng-generate ${recordsCreated} data dummy (SO, Invoice, Payment) dalam ${durationMs}ms`);

    return { durationMs, recordsCreated };
  };

  return (
    <FinanceContext.Provider value={{
      customers,
      salesOrders,
      invoices,
      payments,
      salesPerformances,
      activityLogs,
      config,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addSalesOrder,
      updateSalesOrder,
      deleteSalesOrder,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      addPayment,
      updatePayment,
      deletePayment,
      updateConfig,
      logActivity,
      clearAllLogs,
      runBenchmark,
      resetToDefault,
      getKPIs
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(Finance);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};

// Map lowercase to context for standard React exports
const Finance = FinanceContext;
