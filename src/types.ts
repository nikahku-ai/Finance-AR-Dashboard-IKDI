export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  salesPerson: string;
  creditLimit: number;
}

export interface SOItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  total: number;
}

export interface SalesOrder {
  id: string;
  soNumber: string;
  customerId: string;
  customerName: string;
  soDate: string;
  totalAmount: number;
  outstandingAmount: number;
  status: 'Open' | 'DP' | 'Partial' | 'Paid';
  salesPerson: string;
  items: SOItem[];
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  soNumber: string;
  customerId: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: 'Unpaid' | 'Partial' | 'Paid' | 'Overdue';
  salesPerson: string;
  notes?: string;
}

export interface Payment {
  id: string;
  paymentNumber: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  paymentDate: string;
  amountPaid: number;
  paymentMethod: 'Transfer BCA' | 'Transfer Mandiri' | 'Cek/Giro' | 'Cash';
  status: 'Cleared' | 'Pending' | 'Rejected';
  referenceNumber: string;
  notes?: string;
}

export interface SalesPerformance {
  id: string;
  salesPersonName: string;
  targetCollection: number;
  realizedCollection: number;
  outstandingAR: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface SystemConfig {
  companyName: string;
  taxRate: number;
  latePaymentFeeRate: number;
  gracePeriodDays: number;
  alertDaysBeforeDue: number;
}
