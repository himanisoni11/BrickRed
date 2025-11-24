import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface QuickActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: 'ADD_INCOME' | 'RECORD_EXPENSE' | 'ASSET_VALUATION' | 'GENERATE_REPORT';
  teamSlug: string;
  onSuccess: () => void;
}

const QuickActionsModal: React.FC<QuickActionsModalProps> = ({
  isOpen,
  onClose,
  actionType,
  teamSlug,
  onSuccess
}) => {
  const [formData, setFormData] = useState({
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    assetType: '',
    quantity: '',
    unitValue: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let endpoint = '';
      let payload = {};

      switch (actionType) {
        case 'ADD_INCOME':
          endpoint = `/api/teams/${teamSlug}/manage/financial/income`;
          payload = {
            amount: parseFloat(formData.amount),
            description: formData.description,
            date: formData.date,
            category: formData.category
          };
          break;
        case 'RECORD_EXPENSE':
          endpoint = `/api/teams/${teamSlug}/manage/financial/expenses`;
          payload = {
            amount: parseFloat(formData.amount),
            description: formData.description,
            date: formData.date,
            category: formData.category
          };
          break;
        case 'ASSET_VALUATION':
          endpoint = `/api/teams/${teamSlug}/manage/financial/asset-valuation`;
          payload = [{
            assetType: formData.assetType,
            value: parseFloat(formData.amount),
            source: 'Manual Entry',
            date: formData.date
          }];
          break;
        case 'GENERATE_REPORT':
          // Handle report generation
          window.open(`/api/teams/${teamSlug}/manage/financial/report?format=pdf`, '_blank');
          onSuccess();
          onClose();
          return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Operation failed');
      }

      onSuccess();
      onClose();
      setFormData({
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        category: '',
        assetType: '',
        quantity: '',
        unitValue: ''
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getModalTitle = () => {
    switch (actionType) {
      case 'ADD_INCOME': return 'Add Income';
      case 'RECORD_EXPENSE': return 'Record Expense';
      case 'ASSET_VALUATION': return 'Asset Valuation';
      case 'GENERATE_REPORT': return 'Generate Report';
      default: return 'Quick Action';
    }
  };

  const getFormFields = () => {
    const commonFields = (
      <>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount ($)
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
      </>
    );

    switch (actionType) {
      case 'ADD_INCOME':
        return (
          <>
            {commonFields}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Income Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select category</option>
                <option value="LIVESTOCK_SALES">Livestock Sales</option>
                <option value="MILK_SALES">Milk Sales</option>
                <option value="CROP_SALES">Crop Sales</option>
                <option value="SERVICES">Services</option>
                <option value="OTHER">Other Income</option>
              </select>
            </div>
          </>
        );
      case 'RECORD_EXPENSE':
        return (
          <>
            {commonFields}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expense Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select category</option>
                <option value="FEED">Feed & Nutrition</option>
                <option value="VETERINARY">Veterinary Services</option>
                <option value="EQUIPMENT">Equipment & Maintenance</option>
                <option value="LABOR">Labor Costs</option>
                <option value="UTILITIES">Utilities</option>
                <option value="OTHER">Other Expenses</option>
              </select>
            </div>
          </>
        );
      case 'ASSET_VALUATION':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Asset Type
              </label>
              <select
                value={formData.assetType}
                onChange={(e) => setFormData(prev => ({ ...prev, assetType: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select asset type</option>
                <option value="LIVESTOCK">Livestock</option>
                <option value="EQUIPMENT">Equipment</option>
                <option value="LAND">Land</option>
                <option value="BUILDINGS">Buildings</option>
                <option value="VEHICLES">Vehicles</option>
                <option value="OTHER">Other Assets</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Value ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {getModalTitle()}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              
              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
                  {error}
                </div>
              )}
              
              <div className="space-y-4">
                {getFormFields()}
              </div>
            </div>
            
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default QuickActionsModal;
