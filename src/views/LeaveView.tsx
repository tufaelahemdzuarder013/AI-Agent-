import React from 'react';
import { Calendar, Check, X, Clock } from 'lucide-react';

export default function LeaveView() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
          <p className="text-sm text-gray-500">Track and approve employee leave requests.</p>
        </div>
        <button className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          Leave Allocation Settings
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-700 uppercase">Leave Request Table</h2>
        </div>
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Duration</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Reason</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">Sarah Jenkins</td>
                <td className="px-6 py-4 text-sm text-gray-500">Sick Leave</td>
                <td className="px-6 py-4 text-sm text-gray-500">Oct 12 - Oct 14 (3 days)</td>
                <td className="px-6 py-4 text-sm text-gray-500">Fever & Flu</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                    <Clock className="w-3 h-3 mr-1" /> Pending Super Admin
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"><Check className="w-4 h-4" /></button>
                  <button className="p-1 text-red-600 hover:bg-red-50 rounded"><X className="w-4 h-4" /></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
