import React from 'react';
import { Sun, Award, TrendingUp, Clock, Calendar, CheckCircle2, AlertCircle, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', active: 120, leave: 5 },
  { name: 'Tue', active: 132, leave: 3 },
  { name: 'Wed', active: 101, leave: 8 },
  { name: 'Thu', active: 143, leave: 2 },
  { name: 'Fri', active: 110, leave: 10 },
  { name: 'Sat', active: 45, leave: 20 },
  { name: 'Sun', active: 30, leave: 25 },
];

export default function DashboardView() {
  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Greeting & Inspiration */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-700 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-indigo-100 mb-2">
            <Sun className="w-5 h-5" />
            <span className="font-medium">{currentDate}</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Good Morning, Admin!</h1>
          <p className="text-indigo-100 max-w-2xl text-lg">
            "Success is not final, failure is not fatal: it is the courage to continue that counts." 
            <span className="block mt-1 text-sm opacity-75">— Daily Inspiration</span>
          </p>
        </div>
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-10 blur-3xl"></div>
      </div>

      {/* Achievement Cards */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Award className="w-5 h-5 mr-2 text-indigo-600" />
          Employee Achievements
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-lg">
              <Sun className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Early Bird</p>
              <p className="text-lg font-bold text-gray-900">Sarah Jenkins</p>
              <p className="text-xs text-gray-500">Arrived 7:45 AM</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Green Bird</p>
              <p className="text-lg font-bold text-gray-900">Engineering Team</p>
              <p className="text-xs text-gray-500">100% Attendance</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Best Performer</p>
              <p className="text-lg font-bold text-gray-900">Michael Chen</p>
              <p className="text-xs text-gray-500">120% KPI target met</p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Attendance Trends</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="active" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorActive)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">View All</button>
          </div>
          <div className="flex-1 overflow-y-auto pr-2">
            <ul className="space-y-4">
              {[
                { icon: CheckCircle2, color: 'text-emerald-500', title: 'Leave Approved', desc: 'John Doe - Sick Leave', time: '10 mins ago' },
                { icon: AlertCircle, color: 'text-amber-500', title: 'Policy Violation', desc: 'Late arrival detected (3)', time: '1 hr ago' },
                { icon: Clock, color: 'text-blue-500', title: 'Shift Update', desc: 'Night shift roster generated', time: '2 hrs ago' },
                { icon: Calendar, color: 'text-purple-500', title: 'Interview Scheduled', desc: 'Frontend Dev Candidate', time: '3 hrs ago' },
                { icon: CheckCircle2, color: 'text-emerald-500', title: 'Onboarding Complete', desc: 'Alice Smith (HR)', time: '5 hrs ago' },
              ].map((activity, i) => (
                <li key={i} className="flex space-x-3 items-start">
                  <activity.icon className={`w-5 h-5 mt-0.5 ${activity.color}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-xs text-gray-500">{activity.desc}</p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{activity.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
