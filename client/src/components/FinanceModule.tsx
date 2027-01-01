// src/components/FinanceModule.tsx
import React, { useState } from 'react';
import { Landmark, Plus, DollarSign, Filter, Search, CheckCircle2, Ticket, Receipt, Eye } from 'lucide-react';
import { Student, Payment } from '../../../shared/types';

interface FinanceModuleProps {
  students: Student[];
  payments: Payment[];
  onAddPayment: (data: any) => Promise<void>;
  onRecordPayment: (id: string, paidAmount: number) => Promise<void>;
}

export default function FinanceModule({ students, payments, onAddPayment, onRecordPayment }: FinanceModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'ALL' | 'PAID' | 'PARTIAL' | 'UNPAID'>('ALL');
  
  // Invoice Form States
  const [showForm, setShowForm] = useState(false);
  const [invoiceTitle, setInvoiceTitle] = useState('');
  const [invoiceAmount, setInvoiceAmount] = useState('');
  const [invoiceDueDate, setInvoiceDueDate] = useState('');
  const [invoiceStudentId, setInvoiceStudentId] = useState('');

  // Collect cash Modal states
  const [payingInvoice, setPayingInvoice] = useState<Payment | null>(null);
  const [cashCollected, setCashCollected] = useState('');

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceStudentId || !invoiceTitle || !invoiceAmount) return;

    await onAddPayment({
      studentId: invoiceStudentId,
      title: invoiceTitle,
      amount: Number(invoiceAmount),
      dueDate: invoiceDueDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0]
    });

    setInvoiceTitle('');
    setInvoiceAmount('');
    setInvoiceStudentId('');
    setShowForm(false);
  };

  const handleRecordCashCollected = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice || !cashCollected) return;

    await onRecordPayment(payingInvoice.id, Number(cashCollected));
    setPayingInvoice(null);
    setCashCollected('');
  };

  // Filter payment ledger
  const filteredLedger = payments.filter(p => {
    const matchesSearch = 
      (p.studentName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.receiptNumber || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatus === 'ALL' || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-800">Financial Ledger & Tuition Invoicing</h2>
          <p className="text-xs text-slate-500">Track registration dues, record cash collections, and manage invoices.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Trigger Invoice Schedule
        </button>
      </div>

      {/* Invoice Generator Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
            Invoicing Fee Generator
          </h3>
          <form onSubmit={handleCreateInvoice} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Fee Label Title</label>
              <input
                type="text"
                required
                value={invoiceTitle}
                onChange={e => setInvoiceTitle(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Semester II Tuition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Invoiced Student Context</label>
              <select
                required
                value={invoiceStudentId}
                onChange={e => setInvoiceStudentId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="">Select Target Student...</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.user?.name} ({s.studentId})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Billing Amount (ETB)</label>
              <input
                type="number"
                required
                value={invoiceAmount}
                onChange={e => setInvoiceAmount(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. 5000"
                min="100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Invoice Due Date</label>
              <input
                type="date"
                required
                value={invoiceDueDate}
                onChange={e => setInvoiceDueDate(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              />
            </div>

            <div className="md:col-span-4 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Publish Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Collect Cash Modal overlay */}
      {payingInvoice && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h4 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
              Record Student Payment Transaction
            </h4>
            <div className="text-xs text-slate-500 space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <p>STUDENT: <strong className="text-slate-800">{payingInvoice.studentName}</strong></p>
              <p>FEE DESCRIPTION: <strong className="text-slate-800">{payingInvoice.title}</strong></p>
              <p>TOTAL BALANCE: <strong className="text-slate-800">{(payingInvoice.amount - payingInvoice.paidAmount).toLocaleString()} ETB</strong></p>
            </div>
            
            <form onSubmit={handleRecordCashCollected} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Enter Cash Received (ETB)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-semibold text-xs">ETB</span>
                  <input
                    type="number"
                    required
                    value={cashCollected}
                    onChange={e => setCashCollected(e.target.value)}
                    className="w-full text-xs font-semibold pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                    placeholder="e.g. 1500"
                    max={payingInvoice.amount - payingInvoice.paidAmount}
                    min="10"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPayingInvoice(null)}
                  className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg font-semibold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-3.5 py-2 rounded-lg font-semibold flex items-center gap-1"
                >
                  <DollarSign className="w-3.5 h-3.5" /> Post Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ledger Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 text-xs w-full border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
            placeholder="Search by student name, invoice fee title, or cash receipt number..."
          />
        </div>

        {/* Filter dropdown */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value as any)}
            className="text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
          >
            <option value="ALL">All Payment States</option>
            <option value="PAID">Fully Paid Logs</option>
            <option value="PARTIAL">Partially Paid Records</option>
            <option value="UNPAID">Outstanding Unpaid Accounts</option>
          </select>
        </div>
      </div>

      {/* Financial ledger audit ledger table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                <th className="p-4">Student Name</th>
                <th className="p-4">Fee Invoice Description</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Paid Balance</th>
                <th className="p-4">Outstanding Due</th>
                <th className="p-4">Status</th>
                <th className="p-4">Receipt Invoice Code</th>
                <th className="p-4 text-right">Payment Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {filteredLedger.length > 0 ? (
                filteredLedger.map(p => {
                  const balance = p.amount - p.paidAmount;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-semibold text-slate-800">{p.studentName}</td>
                      <td className="p-4 font-medium text-slate-700">{p.title}</td>
                      <td className="p-4 font-mono font-bold text-slate-900">{p.amount.toLocaleString()} ETB</td>
                      <td className="p-4 font-mono text-green-600 font-medium">{p.paidAmount.toLocaleString()} ETB</td>
                      <td className="p-4 font-mono text-red-500 font-bold">{balance.toLocaleString()} ETB</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                          p.status === 'PAID' ? 'bg-green-100 text-green-800' :
                          p.status === 'PARTIAL' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-semibold text-slate-400">
                        {p.receiptNumber ? (
                          <span className="flex items-center gap-1">
                            <Ticket className="w-3 h-3 text-slate-400" /> {p.receiptNumber}
                          </span>
                        ) : (
                          <span className="italic text-slate-300">No Payment Recorded</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {p.status !== 'PAID' ? (
                          <button
                            onClick={() => { setPayingInvoice(p); setCashCollected(''); }}
                            className="bg-brand-green-50 hover:bg-brand-green-100 text-brand-green-800 border border-brand-green-200 px-2.5 py-1 rounded font-bold text-[10px]"
                          >
                            Collect Cash
                          </button>
                        ) : (
                          <span className="text-green-600 font-bold text-[10px] flex items-center justify-end gap-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> COMPLETED
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="text-center p-8 text-slate-400 font-mono">
                    No matching financial audits located.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
