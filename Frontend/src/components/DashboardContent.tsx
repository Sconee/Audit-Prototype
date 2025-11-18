import { TrendingUp, Users, FileText, Activity, Shield } from "lucide-react";

const stats = [
  { icon: FileText, label: "Total Audits", value: "1,234", trend: "+12.5%" },
  { icon: Users, label: "Active Users", value: "89", trend: "+5.2%" },
  { icon: Shield, label: "Compliance Rate", value: "98.7%", trend: "+2.1%" },
  { icon: Activity, label: "Issues Found", value: "23", trend: "-8.3%" },
];

export function DashboardContent() {
  return (
    <div className="px-6 py-6">
      <div className="border-t-2 border-b-2 border-dashed border-[#8b5a9e] py-3 mb-6">
        <h2 className="text-center text-[#1a0a1f]">Dashboard</h2>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all hover:scale-105 hover:border-[#8b5a9e]"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-[#e9d5f0] rounded-xl">
                <stat.icon className="h-6 w-6 text-[#8b5a9e]" />
              </div>
              <span className={`text-sm ${stat.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-[#717182] mb-1">{stat.label}</p>
            <p className="text-[#1a0a1f] text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#1a0a1f] flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#8b5a9e]" />
              Recent Activity
            </h3>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="bg-[#f9f5fb] rounded-xl p-4 border border-[#e9d5f0] hover:bg-[#f0e8f5] transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[#1a0a1f] mb-1">Audit completed for Q{item} 2024</p>
                    <p className="text-[#717182] text-sm">2 hours ago</p>
                  </div>
                  <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                    Completed
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <h3 className="text-[#1a0a1f] mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#8b5a9e]" />
            Quick Actions
          </h3>
          <div className="space-y-3">
            {['New Audit', 'Generate Report', 'View Analytics', 'Export Data'].map((action) => (
              <button
                key={action}
                className="w-full bg-gradient-to-r from-[#d8b5e0] to-[#c8a2d0] hover:from-[#c8a2d0] hover:to-[#b88fc4] text-[#1a0a1f] rounded-xl p-4 border-2 border-[#8b5a9e] transition-all hover:scale-105 hover:shadow-lg"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
