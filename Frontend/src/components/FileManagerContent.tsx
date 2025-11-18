import { Upload, Eye, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

interface FileData {
  id: string;
  fileName: string;
  date: string;
  status: "Uploaded" | "Processing" | "Completed" | "Failed";
}

const mockFiles: FileData[] = [
  { id: "1", fileName: "Audit_Log_2024_Q1.xlsx", date: "2024-01-15", status: "Completed" },
  { id: "2", fileName: "Financial_Report_Q4.pdf", date: "2024-01-10", status: "Completed" },
  { id: "3", fileName: "Employee_Data_Jan.csv", date: "2024-01-08", status: "Processing" },
  { id: "4", fileName: "Compliance_Check_2023.docx", date: "2024-01-05", status: "Completed" },
  { id: "5", fileName: "Tax_Documents_2023.pdf", date: "2024-01-03", status: "Uploaded" },
  { id: "6", fileName: "Inventory_Report.xlsx", date: "2023-12-28", status: "Completed" },
  { id: "7", fileName: "Security_Audit_Dec.pdf", date: "2023-12-20", status: "Failed" },
];

export function FileManagerContent() {
  const [files, setFiles] = useState<FileData[]>(mockFiles);

  const handleUpload = () => {
    // Simulate file upload
    const newFile: FileData = {
      id: String(files.length + 1),
      fileName: `New_Upload_${Date.now()}.xlsx`,
      date: new Date().toISOString().split('T')[0],
      status: "Uploaded"
    };
    setFiles([newFile, ...files]);
  };

  const handleView = (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (file) {
      alert(`Viewing file: ${file.fileName}`);
    }
  };

  const handleDelete = (fileId: string) => {
    if (confirm("Are you sure you want to delete this file?")) {
      setFiles(files.filter(f => f.id !== fileId));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      case "Uploaded":
        return "bg-yellow-100 text-yellow-700";
      case "Failed":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="px-6 py-6">
      <div className="border-t-2 border-b-2 border-dashed border-[#8b5a9e] py-3 mb-6">
        <h2 className="text-center text-[#1a0a1f]">File Manager</h2>
      </div>

      {/* File Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Total Files</p>
          <p className="text-[#1a0a1f] text-2xl">{files.length}</p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Completed</p>
          <p className="text-[#1a0a1f] text-2xl">
            {files.filter(f => f.status === "Completed").length}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Processing</p>
          <p className="text-[#1a0a1f] text-2xl">
            {files.filter(f => f.status === "Processing").length}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Failed</p>
          <p className="text-[#1a0a1f] text-2xl">
            {files.filter(f => f.status === "Failed").length}
          </p>
        </div>
      </div>

      {/* Upload Button */}
      <div className="flex justify-end mb-6">
        <Button
          onClick={handleUpload}
          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-6 py-2 flex items-center gap-2 transition-all hover:scale-105"
        >
          <Upload className="h-4 w-4" />
          Upload Log File
        </Button>
      </div>

      {/* File Table */}
      <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#e9d5f0] border-b-2 border-[#c8a2d0]">
                <th className="px-6 py-4 text-left text-[#1a0a1f]">File name</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Date</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Status</th>
                <th className="px-6 py-4 text-right text-[#1a0a1f]">Options</th>
              </tr>
            </thead>
            <tbody>
              {files.length > 0 ? (
                files.map((file) => (
                  <tr 
                    key={file.id}
                    className="border-b border-[#e9d5f0] hover:bg-[#f9f5fb] transition-colors"
                  >
                    <td className="px-6 py-4 text-[#1a0a1f]">{file.fileName}</td>
                    <td className="px-6 py-4 text-[#717182]">{file.date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(file.status)}`}>
                        {file.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          onClick={() => handleView(file.id)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button
                          onClick={() => handleDelete(file.id)}
                          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-4 py-2 text-sm transition-all hover:scale-105"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-[#717182]">
                    No files uploaded yet. Click "Upload Log File" to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
