import React, { useState } from 'react';
import { Plus, Search, Filter, MoreVertical, Mail, Phone, Shield } from 'lucide-react';
import { Employee } from '../types';

const mockEmployees: Employee[] = [
  { id: 'EMP-001', fullName: 'Sarah Jenkins', email: 'sarah.j@company.com', phone: '+880 1711-000000', department: 'Engineering', role: 'Leader', status: 'Active', joinDate: '2023-01-15' },
  { id: 'EMP-002', fullName: 'Michael Chen', email: 'michael.c@company.com', phone: '+880 1711-000001', department: 'Marketing', role: 'Employee', status: 'Active', joinDate: '2023-03-22' },
  { id: 'EMP-003', fullName: 'Alice Smith', email: 'alice.s@company.com', phone: '+880 1711-000002', department: 'HR', role: 'Co-leader', status: 'Onboarding', joinDate: '2024-07-01' },
];

export default function EmployeesView() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employee Directory</h1>
          <p className="text-sm text-gray-500">Manage your workforce, roles, and onboarding.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Employee
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by name, email, phone, NID..." 
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <button className="flex items-center px-4 py-2 text-sm text-gray-600 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Role & Dept</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {mockEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <img className="h-10 w-10 rounded-full bg-gray-100" src={`https://api.dicebear.com/9.x/initials/svg?seed=${emp.fullName}`} alt="" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{emp.fullName}</div>
                        <div className="text-xs text-gray-500">{emp.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center"><Mail className="w-3 h-3 mr-1.5 text-gray-400"/> {emp.email}</div>
                    <div className="text-xs text-gray-500 flex items-center mt-0.5"><Phone className="w-3 h-3 mr-1.5 text-gray-400"/> {emp.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 flex items-center">
                      {emp.role === 'Leader' && <Shield className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />}
                      {emp.role}
                    </div>
                    <div className="text-xs text-gray-500">{emp.department}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                      emp.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                      emp.status === 'Onboarding' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creation Modal Mockup */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">Create New Employee</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6 space-y-8">
              {/* Form Sections based on user request */}
              <section>
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Basic Details & Role</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Full Name</label><input type="text" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Email (Auto-notified)</label><input type="email" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
                    <select className="w-full border border-gray-300 rounded-md p-2 text-sm">
                      <option>Employee</option><option>Leader</option><option>Co-leader</option><option>Super Admin</option>
                    </select>
                  </div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Phone</label><input type="text" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Identity & Addresses</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">NID Number</label><input type="text" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Passport Number</label><input type="text" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                  <div className="md:col-span-2"><label className="block text-xs font-medium text-gray-700 mb-1">Present Address</label><textarea className="w-full border border-gray-300 rounded-md p-2 text-sm" rows={2}></textarea></div>
                  <div className="md:col-span-2"><label className="block text-xs font-medium text-gray-700 mb-1">Permanent Address</label><textarea className="w-full border border-gray-300 rounded-md p-2 text-sm" rows={2}></textarea></div>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Family & Bank Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Emergency Contact (Family Member)</label><input type="text" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                  <div><label className="block text-xs font-medium text-gray-700 mb-1">Relationship</label><input type="text" className="w-full border border-gray-300 rounded-md p-2 text-sm" /></div>
                  <div className="md:col-span-2 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-sm font-medium text-gray-900 mb-2">Bank Accounts</p>
                    <div className="grid grid-cols-2 gap-4 mb-2">
                      <input type="text" placeholder="Bank Name" className="border border-gray-300 rounded-md p-2 text-sm" />
                      <input type="text" placeholder="Account Number" className="border border-gray-300 rounded-md p-2 text-sm" />
                    </div>
                    <button className="text-xs text-indigo-600 font-medium">+ Add Multiple Bank Account</button>
                  </div>
                </div>
              </section>
            </div>
            <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3 sticky bottom-0">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg">Cancel</button>
              <button className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Create Employee (Auto-Allocates Leave)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
