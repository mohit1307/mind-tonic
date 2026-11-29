import { useState } from 'react';
import {
  FileText,
  Upload,
  Search,
  Receipt,
  GraduationCap,
  Filter,
} from 'lucide-react';
import useDocuments from '../hooks/useDocuments';
import expenseService from '../services/expenseService';
import DocumentCard from '../components/documents/DocumentCard';
import DocumentUploadModal from '../components/documents/DocumentUploadModal';
import OCRReviewModal from '../components/documents/OCRReviewModal';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Documents' },
  { id: 'receipt', label: 'Receipts & Bills' },
  { id: 'fee_challan', label: 'College Challans' },
  { id: 'academic', label: 'Academic & Syllabus' },
  { id: 'identity', label: 'ID & Certificates' },
  { id: 'notes', label: 'Handwritten Notes' },
];

export default function Documents() {
  const {
    documents,
    category,
    setCategory,
    search,
    setSearch,
    loading,
    error,
    refresh,
    uploadDocument,
    deleteDocument,
  } = useDocuments();

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [selectedDocForOcr, setSelectedDocForOcr] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const handleOpenOcrReview = (doc) => {
    setSelectedDocForOcr(doc);
    setOcrModalOpen(true);
  };

  const handleConfirmExpenseFromOCR = async (expenseData) => {
    try {
      await expenseService.createFromOCR(expenseData);
      setActionSuccessMsg('Expense created and linked to document successfully.');
      setTimeout(() => setActionSuccessMsg(''), 4000);
      await refresh();
    } catch (err) {
      alert(err.message || 'Failed to create expense');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Documents & OCR Vault
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Upload bills, college fee challans, and study notes. Intelligent OCR automatically reads and extracts payment amounts.
          </p>
        </div>

        <Button
          icon={Upload}
          size="sm"
          onClick={() => setUploadModalOpen(true)}
        >
          Upload Document
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategory(tab.id)}
              className={`
                px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-150 ease-out
                ${
                  category === tab.id
                    ? 'bg-[#0f172a] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search size={16} strokeWidth={1.75} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents or OCR text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
          />
        </div>
      </div>

      {/* Success banner */}
      {actionSuccessMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          {actionSuccessMsg}
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Documents Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <Loader size="lg" />
          <p className="text-xs text-slate-500 mt-3">
            Loading document repository...
          </p>
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto text-slate-700">
            <FileText size={20} strokeWidth={1.75} />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900">No Documents in this Category</h3>
            <p className="text-xs text-slate-500">
              Upload scanned receipts, fee challans, or academic files to safely organize them with automatic OCR text recognition.
            </p>
          </div>
          <Button
            onClick={() => setUploadModalOpen(true)}
            icon={Upload}
            size="sm"
          >
            Upload Your First Document
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <DocumentCard
              key={doc._id}
              document={doc}
              onOpenOCR={handleOpenOcrReview}
              onDelete={deleteDocument}
            />
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <DocumentUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUpload={uploadDocument}
      />

      {/* OCR Review & Expense Creation Modal */}
      <OCRReviewModal
        isOpen={ocrModalOpen}
        onClose={() => {
          setOcrModalOpen(false);
          setSelectedDocForOcr(null);
        }}
        document={selectedDocForOcr}
        onConfirmExpense={handleConfirmExpenseFromOCR}
      />
    </div>
  );
}
