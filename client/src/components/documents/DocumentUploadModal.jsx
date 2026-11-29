import { useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Input from '../common/Input';

const CATEGORIES = [
  { id: 'receipt', label: 'Receipt / Bill (Auto OCR)' },
  { id: 'fee_challan', label: 'College Fee Challan' },
  { id: 'academic', label: 'Academic & Syllabus' },
  { id: 'identity', label: 'ID & Certificates' },
  { id: 'notes', label: 'Handwritten Notes' },
  { id: 'other', label: 'General Document' },
];

export default function DocumentUploadModal({ isOpen, onClose, onUpload }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('receipt');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim() || file.name);
    formData.append('category', category);
    formData.append('tags', tags);

    try {
      await onUpload(formData);
      onClose();
      setFile(null);
      setTitle('');
      setTags('');
    } catch (err) {
      setError(err.message || 'Failed to upload document');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Document or Receipt"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle size={16} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* File Dropzone */}
        <div className="p-6 rounded-lg border-2 border-dashed border-slate-200 hover:border-slate-400 transition-colors duration-150 ease-out text-center bg-slate-50 relative">
          <input
            type="file"
            onChange={handleFileChange}
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-700 mb-2 shadow-sm">
            <Upload size={18} strokeWidth={1.75} />
          </div>
          {file ? (
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-900 truncate max-w-xs mx-auto">
                {file.name}
              </p>
              <p className="text-2xs text-slate-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB • Click or drag to change
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-slate-900">
                Choose file or drag & drop here
              </p>
              <p className="text-2xs text-slate-500">
                Supports JPG, PNG, PDF up to 10MB
              </p>
            </div>
          )}
        </div>

        {/* Document Title */}
        <Input
          label="Document Title"
          type="text"
          placeholder="e.g. Semester Fee Challan - Fall 2025"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* Category Selector */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <Input
          label="Tags (Comma separated)"
          type="text"
          placeholder="college, fees, fall2025"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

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
            disabled={loading || !file}
            icon={Upload}
          >
            {loading ? 'Uploading...' : 'Upload & Process OCR'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
