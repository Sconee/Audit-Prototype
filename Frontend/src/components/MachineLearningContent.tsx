import { useState } from "react";
import { 
  AlertTriangle, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Upload, 
  AlertCircle, 
  Shield, 
  FileText,
  Zap 
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Button } from "./ui/button";

// Static ML Insights Data
const anomalyData = [
  {
    id: 1,
    type: "Duplicate Transactions",
    severity: "High",
    detected: 12,
    timestamp: "2024-01-15 14:30",
    status: "Active"
  },
  {
    id: 2,
    type: "Unusual Amount Pattern",
    severity: "Medium",
    detected: 5,
    timestamp: "2024-01-15 12:15",
    status: "Resolved"
  },
  {
    id: 3,
    type: "Missing Documentation",
    severity: "Low",
    detected: 3,
    timestamp: "2024-01-15 09:45",
    status: "Active"
  },
  {
    id: 4,
    type: "Access Violation",
    severity: "High",
    detected: 8,
    timestamp: "2024-01-14 16:20",
    status: "Active"
  },
];

const riskChartData = [
  { month: "Jan", risk: 45, threshold: 70 },
  { month: "Feb", risk: 52, threshold: 70 },
  { month: "Mar", risk: 61, threshold: 70 },
  { month: "Apr", risk: 58, threshold: 70 },
  { month: "May", risk: 72, threshold: 70 },
  { month: "Jun", risk: 68, threshold: 70 },
];

const staticRecommendations = [
  {
    id: 1,
    title: "Implement Two-Factor Authentication",
    description: "Based on detected access violations, enable 2FA for all users to enhance security.",
    priority: "High",
    impact: "Security Enhancement"
  },
  {
    id: 2,
    title: "Review Financial Controls",
    description: "Multiple duplicate transactions detected. Consider implementing automated validation checks.",
    priority: "High",
    impact: "Error Prevention"
  },
  {
    id: 3,
    title: "Update Documentation Policy",
    description: "Missing documentation instances found. Establish mandatory documentation requirements.",
    priority: "Medium",
    impact: "Compliance"
  },
  {
    id: 4,
    title: "Schedule Security Audit",
    description: "Unusual patterns suggest a comprehensive security review is recommended.",
    priority: "Medium",
    impact: "Risk Mitigation"
  },
];

// API Analysis Types
interface AnomalyDetail {
  timestamp: string;
  user_id: string;
  event_type: string;
  resource: string;
  risk_score: number;
  status: string;
}

interface ComplianceViolation {
  control_id: string;
  control_name: string;
  event_type: string;
  user_id: string;
  risk_score: number;
}

interface AnalysisResult {
  analysis: {
    total_events: number;
    anomalies_detected: number;
    average_risk_score: number;
    anomaly_details: AnomalyDetail[];
  };
  compliance_violations: ComplianceViolation[];
}

export function MachineLearningContent() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [alertMessage, setAlertMessage] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const API_BASE_URL = 'http://localhost:8001';

  // File Upload Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      showAlert('Please select a CSV file', 'error');
      return;
    }
    setSelectedFile(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlertMessage({ message, type });
    setTimeout(() => setAlertMessage(null), 5000);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setResults(null);
    setAlertMessage(null);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(`${API_BASE_URL}/upload-logs`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      const data = await response.json();
      setResults(data);
      showAlert('Analysis completed successfully!', 'success');
    } catch (error) {
      console.error('Error:', error);
      showAlert(`Error: ${error instanceof Error ? error.message : 'Unknown error'}. Make sure your API is running on ${API_BASE_URL}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Utility Functions
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High":
        return "bg-red-100 text-red-700 border-red-300";
      case "Medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case "Low":
        return "bg-green-100 text-green-700 border-green-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "border-l-red-500";
      case "Medium":
        return "border-l-yellow-500";
      case "Low":
        return "border-l-green-500";
      default:
        return "border-l-gray-500";
    }
  };

  const getRiskBadgeClass = (riskScore: number) => {
    if (riskScore > 0.7) return "bg-red-100 text-red-800 border border-red-300";
    if (riskScore > 0.4) return "bg-yellow-100 text-yellow-800 border border-yellow-300";
    return "bg-green-100 text-green-800 border border-green-300";
  };

  const apiRecommendations = [
    'Review and investigate all flagged anomalous activities',
    'Implement additional access controls for high-risk users',
    'Monitor failed login attempts and unauthorized access patterns',
    'Update security policies based on detected compliance violations',
    'Schedule regular security audits to maintain compliance'
  ];

  return (
    <div className="px-6 py-6">
      <div className="border-t-2 border-b-2 border-dashed border-[#8b5a9e] py-3 mb-6">
        <h2 className="text-center text-[#1a0a1f]">Machine Learning Analysis</h2>
      </div>

      <p className="text-[#717182] mb-6 text-center" style={{ fontFamily: 'var(--font-secondary)' }}>
        Upload your log files for real-time ML analysis or review historical insights below
      </p>

      {/* Alert Messages */}
      {alertMessage && (
        <div 
          className={`mb-6 p-4 rounded-xl border-l-4 ${
            alertMessage.type === 'success' 
              ? 'bg-green-50 border-green-500 text-green-800' 
              : 'bg-red-50 border-red-500 text-red-800'
          }`}
          style={{ fontFamily: 'var(--font-secondary)' }}
        >
          <div className="flex items-center gap-2">
            {alertMessage.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <AlertCircle className="h-5 w-5" />
            )}
            <span>{alertMessage.message}</span>
          </div>
        </div>
      )}

      {/* Upload Section */}
      <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg mb-6">
        <div className="flex items-center gap-2 mb-6">
          <Zap className="h-6 w-6 text-[#8b5a9e]" />
          <h3 className="text-[#1a0a1f]">Real-Time Log Analysis</h3>
        </div>

        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${
            isDragging 
              ? 'border-[#8b5a9e] bg-[#f9f5fb]' 
              : 'border-[#d8b5e0] bg-[#fafafa] hover:bg-[#f9f5fb] hover:border-[#8b5a9e]'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById('fileInput')?.click()}
        >
          <Upload className="h-12 w-12 text-[#8b5a9e] mx-auto mb-4" />
          <p className="text-[#1a0a1f] mb-2">
            <strong>Drag and drop your CSV file here</strong>
          </p>
          <p className="text-[#1a0a1f] mb-2">or click to browse</p>
          <p className="text-[#717182] text-sm" style={{ fontFamily: 'var(--font-secondary)' }}>
            Supported format: CSV (max 10MB)
          </p>
          <input
            id="fileInput"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileInputChange}
          />
        </div>

        <div className="mt-6 text-center">
          {selectedFile && (
            <p className="text-[#717182] mb-4" style={{ fontFamily: 'var(--font-secondary)' }}>
              Selected: <span className="text-[#1a0a1f]">{selectedFile.name}</span>
            </p>
          )}
          <Button
            onClick={handleAnalyze}
            disabled={!selectedFile || isLoading}
            className="bg-[#1a0a1f] hover:bg-[#2a1a2f] text-white rounded-lg px-8 py-2 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {isLoading ? 'Analyzing...' : 'Analyze Logs with ML'}
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-12 shadow-lg mb-6 text-center">
          <div className="w-12 h-12 border-4 border-[#e9d5f0] border-t-[#8b5a9e] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#717182]" style={{ fontFamily: 'var(--font-secondary)' }}>
            Analyzing your logs with ML algorithms...
          </p>
        </div>
      )}

      {/* Real-Time Analysis Results */}
      {results && !isLoading && (
        <>
          <div className="border-t-2 border-dashed border-[#8b5a9e] pt-6 mb-6">
            <h3 className="text-center text-[#1a0a1f] mb-6">Real-Time Analysis Results</h3>
          </div>

          {/* Summary Stats */}
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg mb-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="h-6 w-6 text-[#8b5a9e]" />
              <h3 className="text-[#1a0a1f]">Analysis Summary</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-[#f9f5fb] to-[#f0e6f5] border-l-4 border-[#8b5a9e] rounded-xl p-6">
                <p className="text-[#717182] text-sm mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>
                  Total Events Analyzed
                </p>
                <p className="text-[#1a0a1f] text-3xl">{results.analysis.total_events}</p>
              </div>
              <div className="bg-gradient-to-br from-[#fffbeb] to-[#fef3c7] border-l-4 border-yellow-500 rounded-xl p-6">
                <p className="text-[#717182] text-sm mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>
                  Anomalies Detected
                </p>
                <p className="text-[#1a0a1f] text-3xl">{results.analysis.anomalies_detected}</p>
              </div>
              <div className="bg-gradient-to-br from-[#fef2f2] to-[#fee2e2] border-l-4 border-red-500 rounded-xl p-6">
                <p className="text-[#717182] text-sm mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>
                  Average Risk Score
                </p>
                <p className="text-[#1a0a1f] text-3xl">
                  {(results.analysis.average_risk_score * 100).toFixed(1)}%
                </p>
              </div>
              <div className="bg-gradient-to-br from-[#f9f5fb] to-[#f0e6f5] border-l-4 border-[#8b5a9e] rounded-xl p-6">
                <p className="text-[#717182] text-sm mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>
                  Compliance Violations
                </p>
                <p className="text-[#1a0a1f] text-3xl">{results.compliance_violations.length}</p>
              </div>
            </div>
          </div>

          {/* Detected Anomalies Table */}
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl shadow-lg mb-6 overflow-hidden">
            <div className="p-6 border-b-2 border-[#e9d5f0]">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-6 w-6 text-[#8b5a9e]" />
                <h3 className="text-[#1a0a1f]">Detected Anomalies</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#e9d5f0] border-b-2 border-[#c8a2d0]">
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Timestamp</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">User ID</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Event Type</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Resource</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Risk Score</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.analysis.anomaly_details && results.analysis.anomaly_details.length > 0 ? (
                    results.analysis.anomaly_details.slice(0, 10).map((anomaly, index) => (
                      <tr 
                        key={index}
                        className="border-b border-[#e9d5f0] hover:bg-[#f9f5fb] transition-colors"
                      >
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {anomaly.timestamp}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {anomaly.user_id}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {anomaly.event_type}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {anomaly.resource}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]">
                          {(anomaly.risk_score * 100).toFixed(1)}%
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${getRiskBadgeClass(anomaly.risk_score)}`}>
                            {anomaly.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[#717182]">
                        No anomalies detected
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Compliance Violations */}
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl shadow-lg mb-6 overflow-hidden">
            <div className="p-6 border-b-2 border-[#e9d5f0]">
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-[#8b5a9e]" />
                <h3 className="text-[#1a0a1f]">Compliance Violations (COBIT Framework)</h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[#e9d5f0] border-b-2 border-[#c8a2d0]">
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Control ID</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Control Name</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Event Type</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">User ID</th>
                    <th className="px-6 py-4 text-left text-[#1a0a1f]">Risk Score</th>
                  </tr>
                </thead>
                <tbody>
                  {results.compliance_violations && results.compliance_violations.length > 0 ? (
                    results.compliance_violations.slice(0, 10).map((violation, index) => (
                      <tr 
                        key={index}
                        className="border-b border-[#e9d5f0] hover:bg-[#f9f5fb] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="text-[#8b5a9e]">{violation.control_id}</span>
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {violation.control_name}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {violation.event_type}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                          {violation.user_id}
                        </td>
                        <td className="px-6 py-4 text-[#1a0a1f]">
                          {(violation.risk_score * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-[#717182]">
                        No compliance violations detected
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* API Recommendations */}
          <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg mb-6">
            <div className="flex items-center gap-2 mb-6">
              <CheckCircle2 className="h-6 w-6 text-[#8b5a9e]" />
              <h3 className="text-[#1a0a1f]">Security Recommendations</h3>
            </div>
            <ul className="space-y-3">
              {apiRecommendations.map((rec, index) => (
                <li 
                  key={index}
                  className="flex items-start gap-3 p-3 bg-[#f9f5fb] rounded-lg hover:bg-[#f0e6f5] transition-colors"
                >
                  <div className="h-2 w-2 rounded-full bg-[#8b5a9e] mt-2 flex-shrink-0"></div>
                  <span className="text-[#1a0a1f]" style={{ fontFamily: 'var(--font-secondary)' }}>
                    {rec}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* Divider for Historical Insights */}
      <div className="border-t-2 border-dashed border-[#8b5a9e] pt-6 mb-6">
        <h3 className="text-center text-[#1a0a1f] mb-6">Historical ML Insights</h3>
      </div>

      {/* Historical ML Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Total Anomalies Detected</p>
          <p className="text-[#1a0a1f] text-2xl">
            {anomalyData.reduce((sum, item) => sum + item.detected, 0)}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Average Risk Score</p>
          <p className="text-[#1a0a1f] text-2xl">
            {Math.round(riskChartData.reduce((sum, item) => sum + item.risk, 0) / riskChartData.length)}
          </p>
        </div>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <p className="text-[#717182] mb-2" style={{ fontFamily: 'var(--font-secondary)' }}>Active Recommendations</p>
          <p className="text-[#1a0a1f] text-2xl">{staticRecommendations.length}</p>
        </div>
      </div>

      {/* Anomaly Detection Panel */}
      <div className="mb-6">
        <h3 className="mb-4 text-[#1a0a1f]">Anomaly Detection Panel</h3>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {anomalyData.map((anomaly) => (
              <div
                key={anomaly.id}
                className="bg-[#f9f5fb] border-2 border-[#d8b5e0] rounded-xl p-4 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-[#8b5a9e]" />
                    <h4 className="text-[#1a0a1f]">{anomaly.type}</h4>
                  </div>
                  {anomaly.status === "Active" ? (
                    <XCircle className="h-5 w-5 text-red-500" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[#717182] text-sm">Severity:</span>
                    <span className={`px-2 py-1 rounded-full text-xs border ${getSeverityColor(anomaly.severity)}`}>
                      {anomaly.severity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#717182] text-sm">Detected:</span>
                    <span className="text-[#1a0a1f]">{anomaly.detected} instances</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#717182] text-sm">Time:</span>
                    <span className="text-[#1a0a1f] text-sm">{anomaly.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Prediction Chart */}
      <div className="mb-6">
        <h3 className="mb-4 text-[#1a0a1f]">Risk Prediction Chart</h3>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={riskChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9d5f0" />
              <XAxis dataKey="month" stroke="#717182" />
              <YAxis stroke="#717182" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "2px solid #c8a2d0",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="risk"
                stroke="#8b5a9e"
                strokeWidth={3}
                name="Risk Score"
                dot={{ fill: "#8b5a9e", r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="threshold"
                stroke="#d8b5e0"
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Risk Threshold"
                dot={{ fill: "#d8b5e0", r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 flex items-center justify-center gap-8">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-red-500" />
              <span className="text-[#717182] text-sm">Risk trend increasing in May</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <span className="text-[#717182] text-sm">Above threshold detected</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Recommendation Box */}
      <div className="mb-6">
        <h3 className="mb-4 text-[#1a0a1f]">System Recommendation Box</h3>
        <div className="bg-white border-2 border-[#c8a2d0] rounded-2xl p-6 shadow-lg">
          <div className="space-y-4">
            {staticRecommendations.map((rec) => (
              <div
                key={rec.id}
                className={`bg-[#f9f5fb] border-l-4 ${getPriorityColor(rec.priority)} border-r-2 border-t-2 border-b-2 border-r-[#d8b5e0] border-t-[#d8b5e0] border-b-[#d8b5e0] rounded-lg p-4 hover:shadow-md transition-all`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-[#1a0a1f]">{rec.title}</h4>
                  <span className={`px-3 py-1 rounded-full text-xs ${getSeverityColor(rec.priority)}`}>
                    {rec.priority} Priority
                  </span>
                </div>
                <p className="text-[#717182] text-sm mb-3">{rec.description}</p>
                <div className="flex items-center gap-2">
                  <span className="text-[#8b5a9e] text-sm">Impact:</span>
                  <span className="bg-[#e9d5f0] text-[#1a0a1f] px-2 py-1 rounded text-xs">
                    {rec.impact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
