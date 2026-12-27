import { FormEvent, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { QuoteRequest } from '../types/store';
import { playPanelClose } from '../utils/soundEffects';

interface BulkQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuote: (quote: QuoteRequest) => void;
}

export function BulkQuoteModal({
  isOpen,
  onClose,
  onSubmitQuote,
}: BulkQuoteModalProps) {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('Laptops (Business Fleet)');
  const [quantity, setQuantity] = useState('25 – 99 Units');
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = `QT-${Math.floor(1000 + Math.random() * 8999)}`;
    onSubmitQuote({
      id,
      createdAt: new Date().toLocaleString(),
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      category,
      quantity,
      budget: budget.trim(),
      notes: notes.trim(),
    });
    setSubmittedRef(id);
  };

  const resetAndClose = () => {
    playPanelClose();
    setSubmittedRef(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[#14532D] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#14532D] bg-[#050806] px-6 py-4 text-white">
          <h2
            id="quote-modal-title"
            className="font-display text-lg font-bold text-white"
          >
            Request Bulk &amp; Wholesale Quote
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close quote modal"
            className="rounded-md p-1.5 text-neutral-300 hover:bg-white/10 hover:text-[#39FF14]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedRef ? (
          <div className="px-6 py-10 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-[#065F46]" />
            <h3 className="font-display mt-3 text-xl font-bold text-[#070B08]">
              Quote Request #{submittedRef} Received
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#425249]">
              Our Jacksonville B2B desk at Shop Laptops Online reviews volume requests within 2 business hours with matched SKU availability and freight options.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 h-10 rounded-md bg-[#050806] px-6 text-xs font-bold text-[#39FF14] hover:bg-[#064E3B] hover:text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="qt-company"
                  className="block text-xs font-semibold text-[#070B08]"
                >
                  Company / School / Org *
                </label>
                <input
                  id="qt-company"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="qt-name"
                  className="block text-xs font-semibold text-[#070B08]"
                >
                  Contact Name *
                </label>
                <input
                  id="qt-name"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="qt-email"
                  className="block text-xs font-semibold text-[#070B08]"
                >
                  Work Email *
                </label>
                <input
                  id="qt-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="qt-phone"
                  className="block text-xs font-semibold text-[#070B08]"
                >
                  Phone *
                </label>
                <input
                  id="qt-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="qt-cat"
                  className="block text-xs font-semibold text-[#070B08]"
                >
                  Hardware Category
                </label>
                <select
                  id="qt-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] bg-white px-3 text-sm focus:border-[#065F46] focus:outline-none"
                >
                  <option>Laptops (Business Fleet)</option>
                  <option>Micro / SFF Desktops</option>
                  <option>Monitors (24&quot; – 27&quot; IPS)</option>
                  <option>Rack Servers &amp; Storage</option>
                  <option>VoIP Desk Phones</option>
                  <option>Mixed Office Deployment</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="qt-qty"
                  className="block text-xs font-semibold text-[#070B08]"
                >
                  Estimated Volume
                </label>
                <select
                  id="qt-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] bg-white px-3 text-sm focus:border-[#065F46] focus:outline-none"
                >
                  <option>5 – 24 Units</option>
                  <option>25 – 99 Units</option>
                  <option>100 – 499 Units</option>
                  <option>500+ Units (Pallet / Contract)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="qt-budget"
                className="block text-xs font-semibold text-[#070B08]"
              >
                Target Budget / Unit (Optional)
              </label>
              <input
                id="qt-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g., $325/unit for Grade A i5 / 16GB / 256GB"
                className="mt-1 h-10 w-full rounded-md border border-[#C6D5CC] px-3 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="qt-notes"
                className="block text-xs font-semibold text-[#070B08]"
              >
                Specs, Imaging, or Delivery Notes
              </label>
              <textarea
                id="qt-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred brands, cosmetic grade, Windows version, or target delivery date..."
                className="mt-1 w-full rounded-md border border-[#C6D5CC] px-3 py-2 text-sm focus:border-[#065F46] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="h-10 rounded-md border border-[#C6D5CC] px-4 text-xs font-semibold text-[#2C3A32] hover:border-[#050806]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-md bg-[#39FF14] px-5 text-xs font-bold text-[#050806] hover:bg-[#2BE00C]"
              >
                Submit Quote Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
