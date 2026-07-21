import React, { useState } from 'react';
import { Megaphone, Plus, Bell, Calendar, Pin } from 'lucide-react';

export default function AnnouncementsView() {
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-6 max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-sm text-gray-500">Company-wide news, policies, and updates.</p>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Announcement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          {/* Announcement Card */}
          <div className="bg-white p-5 rounded-xl border border-indigo-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center space-x-2">
                <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-0.5 rounded flex items-center">
                  <Pin className="w-3 h-3 mr-1" /> Pinned
                </span>
                <span className="text-xs text-gray-500 flex items-center"><Calendar className="w-3 h-3 mr-1" /> Today, 10:00 AM</span>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">New Performance Evaluation KPI Updated</h3>
            <p className="text-gray-600 text-sm mb-4">
              We have updated the performance evaluation metrics for the upcoming quarter. Please review the new KPI tracking guidelines in the HR portal. AI screening will be active for the evaluation process.
            </p>
            <div className="flex items-center space-x-3 text-sm">
              <img className="h-6 w-6 rounded-full" src="https://api.dicebear.com/9.x/notionists/svg?seed=Felix" alt="Author" />
              <span className="font-medium text-gray-900">Admin</span>
              <span className="text-gray-400">•</span>
              <span className="text-gray-500">To: All Employees</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center space-x-2">
                <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-0.5 rounded">
                  Event
                </span>
                <span className="text-xs text-gray-500 flex items-center"><Calendar className="w-3 h-3 mr-1" /> Yesterday</span>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Annual Company Retreat</h3>
            <p className="text-gray-600 text-sm mb-4">
              Get ready for our annual retreat next month! More details regarding the venue and itinerary will be shared by the end of this week.
            </p>
            <div className="flex items-center space-x-3 text-sm">
              <img className="h-6 w-6 rounded-full" src="https://api.dicebear.com/9.x/notionists/svg?seed=Alice" alt="Author" />
              <span className="font-medium text-gray-900">Alice (HR)</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gradient-to-br from-indigo-50 to-white p-5 rounded-xl border border-indigo-100 shadow-sm">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                <Bell className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900">Reminders & Alerts</h3>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <span className="w-2 h-2 mt-1.5 bg-red-500 rounded-full mr-2 shrink-0"></span>
                <span className="text-gray-600">Configure Wake-Up Reminders for Shift A (Pending)</span>
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 mt-1.5 bg-amber-500 rounded-full mr-2 shrink-0"></span>
                <span className="text-gray-600">Review 3 pending leave requests</span>
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 mt-1.5 bg-emerald-500 rounded-full mr-2 shrink-0"></span>
                <span className="text-gray-600">Automated payroll calculation starts in 2 days</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-xl">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Create Announcement</h2>
              <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" className="w-full border border-gray-300 rounded-lg p-2" placeholder="Announcement Title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea rows={4} className="w-full border border-gray-300 rounded-lg p-2" placeholder="Write your message here..."></textarea>
              </div>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded text-indigo-600" />
                  <span className="text-sm text-gray-700">Pin to top</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded text-indigo-600" />
                  <span className="text-sm text-gray-700">Send push/email notification</span>
                </label>
              </div>
            </div>
            <div className="p-4 border-t border-gray-200 flex justify-end space-x-2 bg-gray-50 rounded-b-xl">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-200 rounded-lg">Cancel</button>
              <button className="px-4 py-2 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Publish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
