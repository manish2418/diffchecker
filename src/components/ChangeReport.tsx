import { useState } from 'react';
import { ComparisonResult, calculateChangeValue, calculatePercentageChange } from '../utils/comparisonEngine';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, TrendingUp, TrendingDown, Plus, Minus, Edit, Loader2 } from 'lucide-react';
import { generatePDFReport } from '../utils/pdfGenerator';

interface ChangeReportProps {
  results: ComparisonResult[];
  prevFileName: string;
  currentFileName: string;
  aiInsights?: any[];
}

const COLORS = {
  added: '#10b981',
  removed: '#ef4444',
  modified: '#f59e0b',
  unchanged: '#6b7280',
};

export const ChangeReport = ({ results, prevFileName, currentFileName, aiInsights = [] }: ChangeReportProps) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;
    
    try {
      if (!results || results.length === 0) {
        alert('No comparison results available to download.');
        return;
      }
      
      setIsGeneratingPDF(true);
      console.log('Starting PDF generation...');
      
      setTimeout(() => {
        try {
          generatePDFReport(results, prevFileName, currentFileName, aiInsights);
          console.log('PDF generation completed');
        } catch (error) {
          console.error('PDF generation error:', error);
          const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
          alert(`Failed to generate PDF: ${errorMessage}\n\nPlease check the browser console (F12) for more details.`);
        } finally {
          setIsGeneratingPDF(false);
        }
      }, 100);
    } catch (error) {
      console.error('PDF generation error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Failed to generate PDF: ${errorMessage}\n\nPlease check the browser console (F12) for more details.`);
      setIsGeneratingPDF(false);
    }
  };

  const chartData = results.map((result, index) => ({
    name: `Sheet ${index + 1}`,
    Added: result.summary.added,
    Removed: result.summary.removed,
    Modified: result.summary.modified,
  }));

  const pieData = results.reduce(
    (acc, result) => {
      acc[0].value += result.summary.added;
      acc[1].value += result.summary.removed;
      acc[2].value += result.summary.modified;
      return acc;
    },
    [
      { name: 'Added', value: 0 },
      { name: 'Removed', value: 0 },
      { name: 'Modified', value: 0 },
    ]
  );

  const getChangeIcon = (type: string) => {
    switch (type) {
      case 'added':
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'removed':
        return <Minus className="w-4 h-4 text-red-600" />;
      case 'modified':
        return <Edit className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getChangeColor = (type: string) => {
    switch (type) {
      case 'added':
        return 'bg-green-50 border-green-200';
      case 'removed':
        return 'bg-red-50 border-red-200';
      case 'modified':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Change Analysis Report</h2>
          <p className="text-sm text-gray-600 mt-1">
            Comparing: <span className="font-medium">{prevFileName}</span> → <span className="font-medium">{currentFileName}</span>
          </p>
        </div>
        <button
          onClick={handleDownloadPDF}
          disabled={isGeneratingPDF}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
            isGeneratingPDF
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700'
          } text-white`}
        >
          {isGeneratingPDF ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating PDF...</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>Download PDF Report</span>
            </>
          )}
        </button>
      </div>

      {results.map((result, sheetIndex) => {
        const significantChanges = result.changes.filter(
          (c) => c.type !== 'unchanged'
        );

        return (
          <div key={sheetIndex} className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Sheet {sheetIndex + 1} - Summary
            </h3>

            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Plus className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-green-900">Added</span>
                </div>
                <p className="text-2xl font-bold text-green-700">{result.summary.added}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Minus className="w-5 h-5 text-red-600" />
                  <span className="text-sm font-medium text-red-900">Removed</span>
                </div>
                <p className="text-2xl font-bold text-red-700">{result.summary.removed}</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Edit className="w-5 h-5 text-yellow-600" />
                  <span className="text-sm font-medium text-yellow-900">Modified</span>
                </div>
                <p className="text-2xl font-bold text-yellow-700">{result.summary.modified}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-sm font-medium text-gray-900">Total Changes</span>
                </div>
                <p className="text-2xl font-bold text-gray-700">{result.summary.totalChanges}</p>
              </div>
            </div>

            {significantChanges.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Detailed Changes</h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Key
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Field
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Old Value
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          New Value
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Change
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {significantChanges.slice(0, 100).map((change, idx) => {
                        const changeValue = calculateChangeValue(change.oldValue, change.newValue);
                        const percentChange = calculatePercentageChange(change.oldValue, change.newValue);
                        const isNumeric = !isNaN(changeValue) && change.type === 'modified';

                        return (
                          <tr key={idx} className={`${getChangeColor(change.type)} hover:bg-opacity-80`}>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center space-x-2">
                                {getChangeIcon(change.type)}
                                <span className="text-sm font-medium capitalize">{change.type}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {change.key}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {change.field}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                              {change.oldValue !== null ? String(change.oldValue) : '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                              {change.newValue !== null ? String(change.newValue) : '-'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">
                              {isNumeric && changeValue !== 0 ? (
                                <div className="flex items-center space-x-1">
                                  {changeValue > 0 ? (
                                    <TrendingUp className="w-4 h-4 text-green-600" />
                                  ) : (
                                    <TrendingDown className="w-4 h-4 text-red-600" />
                                  )}
                                  <span className={changeValue > 0 ? 'text-green-600' : 'text-red-600'}>
                                    {changeValue > 0 ? '+' : ''}{changeValue.toFixed(2)} ({percentChange.toFixed(1)}%)
                                  </span>
                                </div>
                              ) : (
                                <span className="text-gray-500">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {significantChanges.length > 100 && (
                    <p className="text-sm text-gray-500 mt-2 text-center">
                      Showing first 100 changes. Total: {significantChanges.length} changes
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Visualizations</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Changes by Sheet</h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Added" fill={COLORS.added} />
                  <Bar dataKey="Removed" fill={COLORS.removed} />
                  <Bar dataKey="Modified" fill={COLORS.modified} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">Change Distribution</h4>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {aiInsights.length > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-md p-6 border border-purple-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <span>🤖</span>
            <span>AI-Powered Insights</span>
          </h3>
          <div className="space-y-4">
            {aiInsights.map((insight, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border ${
                  insight.severity === 'high'
                    ? 'bg-red-50 border-red-200'
                    : insight.severity === 'medium'
                    ? 'bg-yellow-50 border-yellow-200'
                    : 'bg-green-50 border-green-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">{insight.category}</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      insight.severity === 'high'
                        ? 'bg-red-200 text-red-800'
                        : insight.severity === 'medium'
                        ? 'bg-yellow-200 text-yellow-800'
                        : 'bg-green-200 text-green-800'
                    }`}
                  >
                    {insight.severity.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-2">{insight.insight}</p>
                {insight.recommendation && (
                  <p className="text-xs text-gray-600 italic">💡 {insight.recommendation}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
