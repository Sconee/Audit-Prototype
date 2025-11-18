import { Upload, Play } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

const mockAnalysisData = [
  { 
    fileName: "Financial_Report_Q1.xlsx", 
    anomalies: 3, 
    riskScore: 72, 
    complianceViolation: "Medium" 
  },
  { 
    fileName: "Employee_Records_2024.csv", 
    anomalies: 0, 
    riskScore: 15, 
    complianceViolation: "Low" 
  },
  { 
    fileName: "Tax_Documents_2023.pdf", 
    anomalies: 7, 
    riskScore: 89, 
    complianceViolation: "High" 
  },
  { 
    fileName: "Inventory_Data.xlsx", 
    anomalies: 2, 
    riskScore: 45, 
    complianceViolation: "Low" 
  },
  { 
    fileName: "Compliance_Audit_Report.docx", 
    anomalies: 5, 
    riskScore: 68, 
    complianceViolation: "Medium" 
  },
];

export function AuditAnalysisContent() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleFileSelect = () => {
    // Simulate file selection
    setSelectedFile("Sample_Document.xlsx");
  };

  const handleRunAnalysis = () => {
    if (selectedFile) {
      setShowResults(true);
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 70) return "text-red-600 bg-red-100";
    if (score >= 40) return "text-yellow-600 bg-yellow-100";
    return "text-green-600 bg-green-100";
  };

  const getComplianceColor = (level: string) => {
    if (level === "High") return "text-red-600 bg-red-100";
    if (level === "Medium") return "text-yellow-600 bg-yellow-100";
    return "text-green-600 bg-green-100";
  };

  return (
    <div className="px-6 py-6">
      <div className="border-t-2 border-b-2 border-dashed border-[#8b5a9e] py-3 mb-6">
        <h2 className="text-center text-[#1a0a1f]">Analysis Results Panel</h2>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between mb-6">
        <Button
          onClick={handleFileSelect}
          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-6 py-2 flex items-center gap-2 transition-all hover:scale-105"
        >
          <Upload className="h-4 w-4" />
          Select File
        </Button>
        
        <Button
          onClick={handleRunAnalysis}
          disabled={!selectedFile}
          className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-6 py-2 flex items-center gap-2 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play className="h-4 w-4" />
          Run Analysis
        </Button>
      </div>

      {/* Selected File Info */}
      {selectedFile && (
        <div className="mb-6 bg-[#e9d5f0] border-2 border-[#c8a2d0] rounded-xl p-4">
          <p className="text-[#1a0a1f]">
            <span className="font-medium">Selected File:</span> {selectedFile}
          </p>
        </div>
      )}

      {/* Analysis Results Table */}
      <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#e9d5f0] border-b-2 border-[#c8a2d0]">
                <th className="px-6 py-4 text-left text-[#1a0a1f]">File Name</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Anomalies</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Risk Score</th>
                <th className="px-6 py-4 text-left text-[#1a0a1f]">Compliance Violation</th>
              </tr>
            </thead>
            <tbody>
              {showResults ? (
                mockAnalysisData.map((item, index) => (
                  <tr 
                    key={index}
                    className="border-b border-[#e9d5f0] hover:bg-[#f9f5fb] transition-colors"
                  >
                    <td className="px-6 py-4 text-[#1a0a1f]">{item.fileName}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full ${item.anomalies > 5 ? 'bg-red-100 text-red-600' : item.anomalies > 0 ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>
                        {item.anomalies}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full ${getRiskColor(item.riskScore)}`}>
                        {item.riskScore}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full ${getComplianceColor(item.complianceViolation)}`}>
                        {item.complianceViolation}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-[#717182]">
                    {selectedFile 
                      ? "Click 'Run Analysis' to start analyzing the selected file" 
                      : "Select a file and run analysis to view results"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Stats */}
      {showResults && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
            <p className="text-[#717182] mb-2">Total Files Analyzed</p>
            <p className="text-[#1a0a1f] text-2xl">{mockAnalysisData.length}</p>
          </div>
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
            <p className="text-[#717182] mb-2">Average Risk Score</p>
            <p className="text-[#1a0a1f] text-2xl">
              {Math.round(mockAnalysisData.reduce((sum, item) => sum + item.riskScore, 0) / mockAnalysisData.length)}
            </p>
          </div>
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
            <p className="text-[#717182] mb-2">Total Anomalies</p>
            <p className="text-[#1a0a1f] text-2xl">
              {mockAnalysisData.reduce((sum, item) => sum + item.anomalies, 0)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
