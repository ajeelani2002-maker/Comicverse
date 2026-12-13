import { useMemo, useState } from 'react';
import { FileText, Printer, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../services/paymentService';
import { Transaction } from '../types/database';

export function PurchasesPage() {
  const { currentUser, state, navigate } = useApp();
  const [selectedInvoice, setSelectedInvoice] = useState<Transaction | null>(null);

  const userTransactions = useMemo(() => {
    if (!currentUser) return [];
    return state.transactions.filter((t) => t.userId === currentUser.id);
  }, [currentUser, state.transactions]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Purchases & Invoices</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in to review your transaction history and downloadable invoices.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-5 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="font-display text-4xl font-bold text-white">Purchases & Invoices</h1>
        <p className="mt-1 text-sm text-slate-400">
          Complete ledger of marketplace unlocks and membership records with 50/50 split breakdown.
        </p>
      </div>

      {userTransactions.length === 0 ? (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#151521] p-12 text-center">
          <p className="text-base font-semibold text-white">No transactions yet</p>
          <p className="mt-1 text-sm text-slate-400">
            Explore the marketplace or membership plans to start collecting.
          </p>
          <button
            type="button"
            onClick={() => navigate('/marketplace')}
            className="mt-4 cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
          >
            Browse Marketplace
          </button>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-white/10 bg-[#151521]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="px-5 py-3.5 font-medium">Invoice</th>
                <th className="px-5 py-3.5 font-medium">Item</th>
                <th className="px-5 py-3.5 font-medium">Type</th>
                <th className="px-5 py-3.5 font-medium text-right">Total</th>
                <th className="px-5 py-3.5 font-medium text-right">Creator / Platform</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {userTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-4 font-mono-tabular font-semibold text-white">
                    {txn.invoiceNumber}
                  </td>
                  <td className="px-5 py-4 text-slate-200">{txn.itemTitle}</td>
                  <td className="px-5 py-4 text-slate-400">{txn.itemType}</td>
                  <td className="px-5 py-4 text-right font-mono-tabular font-semibold text-[#F5C542]">
                    {formatCurrency(txn.grossAmountCents)}
                  </td>
                  <td className="px-5 py-4 text-right font-mono-tabular text-slate-400">
                    {formatCurrency(txn.creatorShareCents)} / {formatCurrency(txn.platformShareCents)}
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-mono-tabular text-slate-300">{txn.status}</span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(txn)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[#09090F] px-3 py-1.5 text-xs font-medium text-white hover:border-[#8B5CF6]"
                    >
                      <FileText className="h-3.5 w-3.5" /> View Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice Modal */}
      {selectedInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#151521] p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Invoice {selectedInvoice.invoiceNumber}
                </h2>
                <p className="text-xs text-slate-400">
                  Date: {new Date(selectedInvoice.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Account</span>
                <span className="font-medium text-white">{selectedInvoice.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Item</span>
                <span className="font-medium text-white">{selectedInvoice.itemTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Provider Mode</span>
                <span className="font-mono-tabular text-slate-300">{selectedInvoice.provider}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Ledger Status</span>
                <span className="font-mono-tabular text-[#F5C542]">{selectedInvoice.status}</span>
              </div>
              <div className="border-t border-white/10 pt-3">
                <div className="flex justify-between text-slate-300">
                  <span>Creator Split</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(selectedInvoice.creatorShareCents)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-slate-300">
                  <span>COMICVERSE Platform ({state.platformConfig.platformOwnerDisplayName})</span>
                  <span className="font-mono-tabular">
                    {formatCurrency(selectedInvoice.platformShareCents)}
                  </span>
                </div>
                <div className="mt-2 flex justify-between border-t border-white/10 pt-2 text-sm font-bold text-white">
                  <span>Total Recorded</span>
                  <span className="font-mono-tabular text-[#F5C542]">
                    {formatCurrency(selectedInvoice.grossAmountCents)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
