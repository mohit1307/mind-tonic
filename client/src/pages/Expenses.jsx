import { useState } from 'react';
import {
  DollarSign,
  Plus,
  Search,
  GraduationCap,
  PieChart,
  List,
  CheckCircle2,
  Clock,
  Trash2,
  Edit2,
  FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useExpenses from '../hooks/useExpenses';
import ExpenseStats from '../components/expenses/ExpenseStats';
import ExpenseModal from '../components/expenses/ExpenseModal';
import ExpenseCategoryChart from '../components/expenses/ExpenseCategoryChart';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

const TABS = [
  { id: 'all', label: 'All Expenses', icon: List },
  { id: 'college', label: 'College Fees & Challans', icon: GraduationCap },
  { id: 'analytics', label: 'Spending Analytics', icon: PieChart },
];

const CATEGORY_NAMES = {
  college_fee: 'College Fee',
  books_stationery: 'Books & Stationery',
  food: 'Food & Dining',
  transport: 'Transport',
  housing_rent: 'Rent / Hostel',
  utilities: 'Bills & Utilities',
  entertainment: 'Entertainment',
  personal: 'Personal',
  other: 'Other',
};

export default function Expenses() {
  const {
    expenses,
    stats,
    category,
    setCategory,
    isCollegeFee,
    setIsCollegeFee,
    status,
    setStatus,
    search,
    setSearch,
    loading,
    error,
    createExpense,
    updateExpense,
    deleteExpense,
  } = useExpenses();

  const [activeTab, setActiveTab] = useState('all');
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const collegeExpenses = expenses.filter((e) => e.isCollegeFee);

  const handleOpenEdit = (exp) => {
    setEditingExpense(exp);
    setExpenseModalOpen(true);
  };

  const handleTogglePaid = async (exp) => {
    const newStatus = exp.status === 'paid' ? 'pending' : 'paid';
    await updateExpense(exp._id || exp.id, { status: newStatus });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Expenses & College Fees
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track student budgets, log semester tuition challans, and sync verified amounts directly from OCR scanned receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/app/documents">
            <Button variant="secondary" icon={FileText} size="sm">
              Scan Receipt (OCR)
            </Button>
          </Link>

          <Button
            icon={Plus}
            size="sm"
            onClick={() => {
              setEditingExpense(null);
              setExpenseModalOpen(true);
            }}
          >
            Add Expense
          </Button>
        </div>
      </div>

      {/* Top Stat Cards */}
      <ExpenseStats stats={stats} />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors duration-150 ease-out
                ${
                  isActive
                    ? 'bg-[#0f172a] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }
              `}
            >
              <Icon size={14} strokeWidth={1.75} />
              {tab.label}

              {tab.id === 'college' && stats?.pendingFeesCount > 0 && (
                <span className="px-1.5 py-0.2 rounded text-3xs font-bold bg-amber-100 text-amber-900">
                  {stats.pendingFeesCount} due
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Tab 1: All Expenses */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search size={16} strokeWidth={1.75} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900 transition-colors duration-150 ease-out"
            />
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <Loader size="lg" />
              <p className="text-xs text-slate-500 mt-3">
                Loading expenses...
              </p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto text-slate-700">
                <DollarSign size={20} strokeWidth={1.75} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">No Expenses Recorded Yet</h3>
                <p className="text-xs text-slate-500">
                  Log your daily purchases or scan receipt images in the Documents tab for automated data extraction.
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingExpense(null);
                  setExpenseModalOpen(true);
                }}
                icon={Plus}
                size="sm"
              >
                Log First Expense
              </Button>
            </div>
          ) : (
            /* Rule 4: One surface per section; separate items inside it with 1px dividers */
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {expenses.map((exp) => (
                <div
                  key={exp._id || exp.id}
                  className="p-3.5 hover:bg-slate-50/70 transition-colors duration-150 ease-out flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 flex-shrink-0">
                      <DollarSign size={16} strokeWidth={1.75} />
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-2xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                          {CATEGORY_NAMES[exp.category] || exp.category}
                        </span>

                        {exp.isCollegeFee && (
                          <span className="text-2xs font-medium px-2 py-0.5 rounded bg-slate-900 text-white flex items-center gap-1">
                            <GraduationCap size={12} strokeWidth={1.75} /> College Fee
                          </span>
                        )}

                        <span
                          className={`text-2xs font-semibold px-2 py-0.5 rounded ${
                            exp.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {exp.status === 'paid' ? 'Paid' : 'Due'}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-slate-900 truncate">
                        {exp.title}
                      </h4>
                      <p className="text-2xs text-slate-500 truncate">
                        {new Date(exp.date).toLocaleDateString()} • {exp.paymentMethod?.toUpperCase()}
                        {exp.notes && ` • ${exp.notes}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900 block">
                        ₹{Number(exp.amount).toLocaleString()}
                      </span>
                      {exp.status !== 'paid' && exp.dueDate && (
                        <span className="text-3xs text-rose-600 block">
                          Due {new Date(exp.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 ease-out">
                      <button
                        onClick={() => handleTogglePaid(exp)}
                        className={`p-1 rounded-md transition-colors duration-150 ease-out ${
                          exp.status === 'paid'
                            ? 'text-slate-400 hover:text-amber-600 hover:bg-slate-100'
                            : 'text-slate-400 hover:text-emerald-600 hover:bg-slate-100'
                        }`}
                        title={exp.status === 'paid' ? 'Mark as Unpaid' : 'Mark as Paid'}
                      >
                        <CheckCircle2 size={16} strokeWidth={1.75} />
                      </button>

                      <button
                        onClick={() => handleOpenEdit(exp)}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors duration-150 ease-out"
                        title="Edit Expense"
                      >
                        <Edit2 size={16} strokeWidth={1.75} />
                      </button>

                      <button
                        onClick={() => deleteExpense(exp._id || exp.id)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition-colors duration-150 ease-out"
                        title="Delete"
                      >
                        <Trash2 size={16} strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: College Fees & Challans */}
      {activeTab === 'college' && (
        <div className="space-y-4">
          {collegeExpenses.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4 max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto text-slate-700">
                <GraduationCap size={20} strokeWidth={1.75} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">No College Fee Challans Logged</h3>
                <p className="text-xs text-slate-500">
                  Track tuition fees, exam dues, and hostel receipts in one organized ledger.
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingExpense({ isCollegeFee: true, category: 'college_fee' });
                  setExpenseModalOpen(true);
                }}
                icon={Plus}
                size="sm"
              >
                Log College Challan
              </Button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {collegeExpenses.map((exp) => (
                <div
                  key={exp._id || exp.id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors duration-150 ease-out"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700">
                      <GraduationCap size={18} strokeWidth={1.75} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{exp.title}</h4>
                      <p className="text-2xs text-slate-500">
                        {exp.feeDetails?.semester && `${exp.feeDetails.semester} • `}
                        {exp.feeDetails?.receiptNumber && `Challan #${exp.feeDetails.receiptNumber} • `}
                        {new Date(exp.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900 block">
                        ₹{Number(exp.amount).toLocaleString()}
                      </span>
                      <span
                        className={`text-3xs font-semibold px-2 py-0.5 rounded ${
                          exp.status === 'paid'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {exp.status === 'paid' ? 'Paid' : 'Due'}
                      </span>
                    </div>

                    <button
                      onClick={() => handleTogglePaid(exp)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors duration-150 ease-out"
                    >
                      {exp.status === 'paid' ? 'Mark Due' : 'Mark Paid'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Analytics */}
      {activeTab === 'analytics' && (
        <ExpenseCategoryChart stats={stats} />
      )}

      {/* Expense Modal */}
      <ExpenseModal
        isOpen={expenseModalOpen}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={async (expenseData) => {
          if (editingExpense?._id || editingExpense?.id) {
            await updateExpense(editingExpense._id || editingExpense.id, expenseData);
          } else {
            await createExpense(expenseData);
          }
        }}
        expense={editingExpense}
      />
    </div>
  );
}
