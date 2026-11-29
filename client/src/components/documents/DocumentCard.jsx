import {
  FileText,
  FileCheck,
  Clock,
  Trash2,
  Receipt,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import Button from '../common/Button';

const CATEGORY_CONFIG = {
  receipt: { label: 'Receipt / Bill', icon: Receipt },
  fee_challan: { label: 'College Challan', icon: GraduationCap },
  academic: { label: 'Academic', icon: FileText },
  identity: { label: 'Identity', icon: FileCheck },
  notes: { label: 'Notes', icon: FileText },
  other: { label: 'Document', icon: FileText },
};

export default function DocumentCard({
  document,
  onOpenOCR,
  onDelete,
}) {
  const config = CATEGORY_CONFIG[document.category] || CATEGORY_CONFIG.other;
  const CategoryIcon = config.icon;

  const ocrData = document.ocrData || {};
  const hasExtractedData = ocrData.amount && !document.isLinkedToExpense;

  const formatSize = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 hover:border-slate-300 transition-colors duration-150 ease-out group">
      <div className="space-y-3">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 flex-shrink-0">
              <CategoryIcon size={18} strokeWidth={1.75} />
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {config.label}
                </span>

                {document.ocrStatus === 'completed' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    OCR Ready
                  </span>
                )}

                {document.ocrStatus === 'processing' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                    Scanning
                  </span>
                )}

                {document.isLinkedToExpense && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                    Linked
                  </span>
                )}
              </div>

              <h4 className="text-xs font-bold text-slate-900 truncate">{document.title}</h4>
              <p className="text-2xs text-slate-500 truncate">
                {document.originalName} • {formatSize(document.fileSize)}
              </p>
            </div>
          </div>

          <button
            onClick={() => onDelete(document._id || document.id)}
            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors duration-150 ease-out opacity-0 group-hover:opacity-100"
            title="Delete Document"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>

        {/* OCR Extracted Amount Row (Rule 4: separated with 1px divider inside single surface) */}
        {document.ocrStatus === 'completed' && (ocrData.amount || ocrData.vendor) && (
          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-2xs text-slate-500 font-medium block">
                Extracted Amount
              </span>
              <span className="text-sm font-bold text-slate-900">
                {ocrData.currency || '₹'} {ocrData.amount ? ocrData.amount.toLocaleString() : 'N/A'}
              </span>
              {ocrData.vendor && (
                <span className="text-2xs text-slate-500 block truncate max-w-[140px]">
                  {ocrData.vendor}
                </span>
              )}
            </div>

            {hasExtractedData && (
              <Button
                size="sm"
                onClick={() => onOpenOCR(document)}
              >
                Verify & Add
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-2xs text-slate-400 pt-2 border-t border-slate-100">
        <span>{new Date(document.createdAt).toLocaleDateString()}</span>
        {document.tags?.length > 0 && (
          <div className="flex items-center gap-1 overflow-hidden">
            {document.tags.map((t) => (
              <span key={t} className="px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-100 truncate">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
