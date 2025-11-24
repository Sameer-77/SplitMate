import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const GroupPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showAISummary, setShowAISummary] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [settlementExplanation, setSettlementExplanation] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [chatResponse, setChatResponse] = useState('');

  // Expense form state
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expensePayer, setExpensePayer] = useState('');
  const [expenseParticipants, setExpenseParticipants] = useState([]);
  const [expenseSplitType, setExpenseSplitType] = useState('equal');
  const [expenseCategory, setExpenseCategory] = useState('Other');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [expenseNotes, setExpenseNotes] = useState('');
  const [expenseReceipt, setExpenseReceipt] = useState(null);
  const [customSplits, setCustomSplits] = useState({});
  const [parsingReceipt, setParsingReceipt] = useState(false);

  useEffect(() => {
    fetchGroupData();
    fetchExpenses();
    fetchBalances();
  }, [id]);

  const fetchGroupData = async () => {
    try {
      const response = await api.get(`/groups/${id}`);
      setGroup(response.data.group);
    } catch (error) {
      toast.error('Failed to fetch group');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async () => {
    try {
      const response = await api.get(`/expenses/groups/${id}/expenses`);
      setExpenses(response.data.expenses);
    } catch (error) {
      toast.error('Failed to fetch expenses');
    }
  };

  const fetchBalances = async () => {
    try {
      const response = await api.get(`/groups/${id}/balances`);
      setBalances(response.data.balances);
      setSettlements(response.data.settlements);
    } catch (error) {
      toast.error('Failed to fetch balances');
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseTitle || !expenseAmount || !expensePayer || expenseParticipants.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const items = expenseSplitType === 'custom' 
        ? Object.entries(customSplits).map(([userId, amount]) => ({
            userId,
            amount: parseFloat(amount),
          }))
        : [];

      await api.post(`/expenses/groups/${id}/expenses`, {
        title: expenseTitle,
        amount: parseFloat(expenseAmount),
        payerId: expensePayer,
        participants: expenseParticipants,
        splitType: expenseSplitType,
        items,
        category: expenseCategory,
        date: expenseDate,
        notes: expenseNotes,
        receiptUrl: '', // Will be set if receipt is uploaded
      });

      toast.success('Expense added successfully!');
      setShowExpenseModal(false);
      resetExpenseForm();
      fetchExpenses();
      fetchBalances();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add expense');
    }
  };

  const resetExpenseForm = () => {
    setExpenseTitle('');
    setExpenseAmount('');
    setExpensePayer('');
    setExpenseParticipants([]);
    setExpenseSplitType('equal');
    setExpenseCategory('Other');
    setExpenseDate(new Date().toISOString().split('T')[0]);
    setExpenseNotes('');
    setExpenseReceipt(null);
    setCustomSplits({});
  };

  const handleReceiptUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setParsingReceipt(true);
    try {
      const formData = new FormData();
      formData.append('receipt', file);

      const response = await api.post('/ai/parse-receipt', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const { parsedData, receiptUrl } = response.data;
      
      // Auto-fill form with parsed data
      if (parsedData.amount) setExpenseAmount(parsedData.amount);
      if (parsedData.date) setExpenseDate(parsedData.date.split('T')[0]);
      if (parsedData.items) setExpenseTitle(parsedData.items.join(', '));
      if (parsedData.merchant) setExpenseTitle(parsedData.merchant);
      
      toast.success('Receipt parsed successfully!');
    } catch (error) {
      toast.error('Failed to parse receipt');
    } finally {
      setParsingReceipt(false);
    }
  };

  const handleAISummary = async () => {
    try {
      const response = await api.post('/ai/summary', { groupId: id });
      setAiSummary(response.data.summary);
      setShowAISummary(true);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to generate summary';
      toast.error(errorMsg);
      console.error('AI Summary Error:', error.response?.data || error);
    }
  };

  const handleSettlementExplanation = async () => {
    try {
      const response = await api.post('/ai/suggest-settlement', { groupId: id });
      setSettlementExplanation(response.data.explanation);
      setSettlements(response.data.settlements);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to generate settlement explanation';
      toast.error(errorMsg);
      console.error('Settlement Explanation Error:', error.response?.data || error);
    }
  };

  const handleDisputeResolve = async (expenseId, disputeText) => {
    try {
      const response = await api.post('/ai/resolve-dispute', {
        expenseId,
        disputeText,
      });
      toast.success('Dispute resolved!');
      setShowDisputeModal(false);
      // Could update expense here with suggested split
    } catch (error) {
      toast.error('Failed to resolve dispute');
    }
  };

  const handleChatCommand = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/ai/chat', {
        message: chatMessage,
        groupId: id,
      });
      setChatResponse(JSON.stringify(response.data.command, null, 2));
      // Could implement action execution here
    } catch (error) {
      toast.error('Failed to process command');
    }
  };

  const toggleParticipant = (memberId) => {
    setExpenseParticipants((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!group) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <button onClick={() => navigate('/dashboard')} className="text-primary-600 hover:text-primary-700 mb-2">
              ← Back to Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
            <p className="text-sm text-gray-600">
              Code: <span className="font-mono font-bold">{group.groupCode}</span> • {group.currency}
            </p>
          </div>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Add Expense
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* AI Features Section */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg p-6 mb-8 text-white">
          <h2 className="text-xl font-bold mb-4">🤖 AI Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <button
              onClick={handleAISummary}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition"
            >
              📊 AI Summary
            </button>
            <button
              onClick={handleSettlementExplanation}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition"
            >
              💰 Settlement Explanation
            </button>
            <button
              onClick={() => setShowDisputeModal(true)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition"
            >
              ⚖️ Dispute Resolver
            </button>
            <button
              onClick={() => setShowChatModal(true)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition"
            >
              💬 AI Chat Assistant
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Expenses */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold mb-4">Expenses</h2>
            <div className="space-y-4">
              {expenses.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No expenses yet. Add one to get started!</p>
              ) : (
                expenses.map((expense) => (
                  <div key={expense._id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{expense.title}</h3>
                        <p className="text-sm text-gray-600">
                          Paid by {expense.payerId.name} • {expense.category}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">
                          {group.currency === 'INR' ? '₹' : group.currency === 'USD' ? '$' : group.currency === 'EUR' ? '€' : '£'}
                          {expense.amount.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(expense.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {expense.notes && (
                      <p className="text-sm text-gray-600 mt-2">{expense.notes}</p>
                    )}
                    {expense.receiptUrl && (
                      <img src={expense.receiptUrl} alt="Receipt" className="mt-2 max-w-xs rounded" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column - Balances & Settlements */}
          <div className="space-y-6">
            {/* Members */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-bold mb-4">Members</h3>
              <div className="space-y-2">
                {group.members.map((member) => (
                  <div key={member._id} className="flex items-center justify-between">
                    <span className="text-sm">{member.name}</span>
                    {member._id.toString() === group.ownerId._id.toString() && (
                      <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">Owner</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Balances */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-bold mb-4">Balances</h3>
              <div className="space-y-3">
                {balances.map((balance) => (
                  <div key={balance.userId} className="flex justify-between items-center">
                    <span className="text-sm">{balance.userName}</span>
                    <span
                      className={`font-semibold ${
                        balance.balance > 0
                          ? 'text-green-600'
                          : balance.balance < 0
                          ? 'text-red-600'
                          : 'text-gray-600'
                      }`}
                    >
                      {balance.balance > 0 ? '+' : ''}
                      {group.currency === 'INR' ? '₹' : group.currency === 'USD' ? '$' : group.currency === 'EUR' ? '€' : '£'}
                      {balance.balance.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Settlements */}
            {settlements.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-bold mb-4">Settlement Suggestions</h3>
                <div className="space-y-2">
                  {settlements.map((settlement, idx) => (
                    <div key={idx} className="text-sm p-2 bg-gray-50 rounded">
                      <span className="font-semibold">{settlement.fromName || settlement.from}</span> pays{' '}
                      <span className="font-semibold">{settlement.toName || settlement.to}</span>{' '}
                      {group.currency === 'INR' ? '₹' : group.currency === 'USD' ? '$' : group.currency === 'EUR' ? '€' : '£'}
                      {settlement.amount.toFixed(2)}
                    </div>
                  ))}
                </div>
                {settlementExplanation && (
                  <div className="mt-4 p-3 bg-primary-50 rounded text-sm">
                    {settlementExplanation}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Add Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={expenseCategory}
                    onChange={(e) => setExpenseCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option>Food</option>
                    <option>Travel</option>
                    <option>Accommodation</option>
                    <option>Entertainment</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Paid By</label>
                <select
                  value={expensePayer}
                  onChange={(e) => setExpensePayer(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select payer</option>
                  {group.members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Participants</label>
                <div className="space-y-2">
                  {group.members.map((member) => (
                    <label key={member._id} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={expenseParticipants.includes(member._id)}
                        onChange={() => toggleParticipant(member._id)}
                        className="mr-2"
                      />
                      <span>{member.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Split Type</label>
                <select
                  value={expenseSplitType}
                  onChange={(e) => setExpenseSplitType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="equal">Equal</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              {expenseSplitType === 'custom' && expenseParticipants.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custom Split Amounts</label>
                  <div className="space-y-2">
                    {expenseParticipants.map((memberId) => {
                      const member = group.members.find((m) => m._id === memberId);
                      return (
                        <div key={memberId} className="flex items-center gap-2">
                          <span className="w-24 text-sm">{member?.name}</span>
                          <input
                            type="number"
                            step="0.01"
                            value={customSplits[memberId] || ''}
                            onChange={(e) =>
                              setCustomSplits({ ...customSplits, [memberId]: e.target.value })
                            }
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                            placeholder="Amount"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  value={expenseNotes}
                  onChange={(e) => setExpenseNotes(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Receipt (AI Parsing)
                  {parsingReceipt && <span className="ml-2 text-primary-600">Parsing...</span>}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReceiptUpload}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowExpenseModal(false);
                    resetExpenseForm();
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Summary Modal */}
      {showAISummary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold mb-4">AI Summary</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{aiSummary}</p>
            <button
              onClick={() => setShowAISummary(false)}
              className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Dispute Resolver Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold mb-4">AI Dispute Resolver</h3>
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4">
              <option>Select expense</option>
              {expenses.map((exp) => (
                <option key={exp._id} value={exp._id}>
                  {exp.title} - {exp.amount}
                </option>
              ))}
            </select>
            <textarea
              placeholder="Describe the dispute..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
              rows="4"
            />
            <button
              onClick={() => setShowDisputeModal(false)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Resolve
            </button>
          </div>
        </div>
      )}

      {/* AI Chat Modal */}
      {showChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold mb-4">AI Chat Assistant</h3>
            <form onSubmit={handleChatCommand} className="space-y-4">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="e.g., Add dinner ₹800 split among Rahul, Meera, Tina"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Send
              </button>
            </form>
            {chatResponse && (
              <div className="mt-4 p-4 bg-gray-50 rounded">
                <pre className="text-sm">{chatResponse}</pre>
              </div>
            )}
            <button
              onClick={() => {
                setShowChatModal(false);
                setChatMessage('');
                setChatResponse('');
              }}
              className="mt-4 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupPage;

