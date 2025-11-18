import { Eye, Printer, Download, FileText } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

interface Report {
  id: string;
  reportId: string;
  date: string;
  author: string;
  status: "Completed" | "In Progress" | "Pending" | "Draft";
}

const mockReports: Report[] = [
  {
    id: "1",
    reportId: "RPT-2024-001",
    date: "2024-01-15",
    author: "John Mwangi",
    status: "Completed"
  },
  {
    id: "2",
    reportId: "RPT-2024-002",
    date: "2024-01-14",
    author: "Sarah Kamau",
    status: "Completed"
  },
  {
    id: "3",
    reportId: "RPT-2024-003",
    date: "2024-01-13",
    author: "David Ochieng",
    status: "In Progress"
  },
  {
    id: "4",
    reportId: "RPT-2024-004",
    date: "2024-01-12",
    author: "Mary Wanjiku",
    status: "Completed"
  },
  {
    id: "5",
    reportId: "RPT-2024-005",
    date: "2024-01-11",
    author: "Peter Kimani",
    status: "Pending"
  },
  {
    id: "6",
    reportId: "RPT-2024-006",
    date: "2024-01-10",
    author: "Grace Akinyi",
    status: "Draft"
  },
  {
    id: "7",
    reportId: "RPT-2024-007",
    date: "2024-01-09",
    author: "James Mutua",
    status: "Completed"
  },
];

export function ReportsContent() {
  const [reports] = useState<Report[]>(mockReports);

  const handleView = (reportId: string) => {
    alert(`Viewing report: ${reportId}`);
  };

  const handlePrint = (reportId: string) => {
    alert(`Printing report: ${reportId}`);
  };

  const handleDownload = (reportId: string) => {
    alert(`Downloading report: ${reportId}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Draft":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="px-6 py-6">
      <div className="border-t-2 border-b-2 border-dashed border-[#8b5a9e] py-3 mb-6">
        <h2 className="text-center text-[#1a0a1f]">Reports Page</h2>
      </div>

      {/* Report Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="h-6 w-6 text-[#8b5a9e]" />
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>Total Reports</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">{reports.length}</p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-3 w-3 rounded-full bg-green-500"></div>
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>Completed</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">
            {reports.filter(r => r.status === "Completed").length}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-3 w-3 rounded-full bg-blue-500"></div>
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>In Progress</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">
            {reports.filter(r => r.status === "In Progress").length}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
            <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>Pending</p>
          </div>
          <p className="text-[#1a0a1f] text-2xl">
            {reports.filter(r => r.status === "Pending").length}
          </p>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#e9d5f0] border-b-2 border-[#c8a2d0]">
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Report Id</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Date</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Author</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Status</th>
                <th className="px-6 py-4 text-right text-[#1a0a1f]">Options</th>
              </tr>
            </thead>
            <tbody>
              {reports.length > 0 ? (
                reports.map((report) => (
                  <tr 
                    key={report.id}
                    className="border-b border-[#e9d5f0] hover:bg-[#f9f5fb] transition-colors"
                  >
                    <td className="px-6 py-4 text-[#1a0a1f]">{report.reportId}</td>
                    <td className="px-6 py-4 text-[#717182]">{report.date}</td>
                    <td className="px-6 py-4 text-[#1a0a1f]">{report.author}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(report.status)}`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleView(report.reportId)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          View
                        </Button>
                        <Button
                          onClick={() => handlePrint(report.reportId)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          Print
                        </Button>
                        <Button
                          onClick={() => handleDownload(report.reportId)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          Download
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-[#717182]">
                    No reports available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
        <h3 className="mb-4 text-[#1a0a1f]">Recent Report Activity</h3>
        <div className="space-y-3">
          {reports.slice(0, 3).map((report) => (
            <div 
              key={report.id}
              className="flex items-center justify-between p-3 bg-[#f9f5fb] rounded-lg hover:bg-[#f0e6f5] transition-colors"
            >
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-[#8b5a9e]" />
                <div>
                  <p className="text-[#1a0a1f]">{report.reportId}</p>
                  <p className="text-[#717182] text-sm">by {report.author}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[#717182] text-sm">{report.date}</p>
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(report.status)}`}>
                  {report.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
