import React from 'react';
import { CircleDollarSign, Download, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

export default function PayrollView() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payroll & Finance</h1>
          <p className="text-sm text-gray-500">Automated salary and incentive calculations.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <CircleDollarSign className="w-4 h-4 mr-2" />
          Run Payroll
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Payroll (This Month)</p>
            <p className="text-xl font-bold text-gray-900">$124,500</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Incentives</p>
            <p className="text-xl font-bold text-gray-900">$12,300</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Deductions (Leaves/Lates)</p>
            <p className="text-xl font-bold text-gray-900">$1,250</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-sm font-semibold text-gray-700 uppercase">Recent Salary Slips</h2>
        </div>
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Basic Pay</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Allowances</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Deductions</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Net Salary</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">Sarah Jenkins</td>
                <td className="px-6 py-4 text-sm text-gray-500">$4,500</td>
                <td className="px-6 py-4 text-sm text-gray-500">$500</td>
                <td className="px-6 py-4 text-sm text-gray-500">$0</td>
                <td className="px-6 py-4 text-sm font-bold text-gray-900">$5,000</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg flex items-center text-xs ml-auto">
                    <Download className="w-4 h-4 mr-1" /> PDF
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">Michael Chen</td>
                <td className="px-6 py-4 text-sm text-gray-500">$3,200</td>
                <td className="px-6 py-4 text-sm text-gray-500">$300</td>
                <td className="px-6 py-4 text-sm text-red-500">-$50 (Late)</td>
                <td className="px-6 py-4 text-sm font-bold text-gray-900">$3,450</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg flex items-center text-xs ml-auto">
                    <Download className="w-4 h-4 mr-1" /> PDF
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
