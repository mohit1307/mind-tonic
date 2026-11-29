import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';

const EXPENSE_CATEGORIES = [
  { id: 'college_fee', label: 'College / Tuition Fee' },
  { id: 'books_stationery', label: 'Books & Stationery' },
  { id: 'food', label: 'Food & Dining' },
  { id: 'transport', label: 'Travel & Transport' },
  { id: 'housing_rent', label: 'Rent / Hostel' },
  { id: 'utilities', label: 'Bills & Utilities' },
  { id: 'personal', label: 'Personal' },
  { id: 'other', label: 'Other' },
];

export default function OCRReviewModal({
  isOpen,
  onClose,
  document,
  onConfirmExpense,
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('personal');
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [notes, setNotes] = useState('');
  const [semester, setSemester] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [showRawText, setShowRawText] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (document) {
      const ocr = document.ocrData || {};
      setTitle(ocr.vendor || document.title || '');
      setAmount(ocr.amount || '');
      setCategory(
        ocr.detectedCategory ||
          (document.category === 'fee_challan' ? 'college_fee' : 'personal')
      );
      setDate(
        ocr.date
          ? new Date(ocr.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
      setPaymentMethod('upi');
      setNotes(
        ocr.vendor
          ? `Verified receipt from ${ocr.vendor}`
          : `Extracted from ${document.originalName}`
      );
    }
    setError('');
  }, [document, isOpen]);

  if (!document) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Please provide a valid expense amount');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onConfirmExpense({
        documentId: document._id || document.id,
        title: title.trim() || 'Verified Expense',
        amount: Number(amount),
        category,
        paymentMethod,
        date,
        isCollegeFee: category === 'college_fee',
        feeDetails:
          category === 'college_fee'
            ? { semester: semester.trim(), receiptNumber: receiptNumber.trim() }
            : {},
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create expense from OCR');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Verify OCR Extracted Data"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
          <p className="font-semibold text-slate-800">
            Document: {document.title}
          </p>
          <p className="text-2xs text-slate-500">
            Review the extracted values below before recording the expense into your ledger.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Expense Title / Payee"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Expense Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {category === 'college_fee' && (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-2 gap-3">
            <Input
              label="Semester"
              placeholder="e.g. 5th Sem"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
            />
            <Input
              label="Challan / Receipt #"
              placeholder="e.g. CH-2025-88"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
            />
          </div>
        )}

        <Input
          label="Notes / Description"
          type="text"
          placeholder="Verified from scanned receipt"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {/* View Raw OCR text accordion */}
        {document.ocrData?.rawText && (
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setShowRawText(!showRawText)}
              className="w-full px-3 py-2 bg-slate-50 flex items-center justify-between text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
            >
              <span className="flex items-center gap-1.5">
                <FileText size={14} strokeWidth={1.75} />
                Raw OCR Text
              </span>
              {showRawText ? <ChevronUp size={14} strokeWidth={1.75} /> : <ChevronDown size={14} strokeWidth={1.75} />}
            </button>
            {showRawText && (
              <div className="p-3 bg-white text-2xs font-mono text-slate-600 max-h-36 overflow-y-auto whitespace-pre-wrap border-t border-slate-200">
                {document.ocrData.rawText}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            icon={CheckCircle2}
          >
            {loading ? 'Recording...' : 'Confirm & Save Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
