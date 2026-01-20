import { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { ChangeReport } from './components/ChangeReport';
import { parseExcelFile } from './utils/excelParser';
import { compareExcelSheets, ComparisonResult } from './utils/comparisonEngine';
import { generateAIInsights, AIInsight } from './utils/aiInsights';
import { Loader2, Sparkles, Settings } from 'lucide-react';

function App() {
  const [prevFile, setPrevFile] = useState<File | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [prevData, setPrevData] = useState<any[]>([]);
  const [currentData, setCurrentData] = useState<any[]>([]);
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [openAIKey, setOpenAIKey] = useState<string>(
    import.meta.env.VITE_OPENAI_API_KEY || ''
  );
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handlePrevFileSelect = async (file: File | null) => {
    setPrevFile(file);
    if (file) {
      setIsProcessing(true);
      try {
        const data = await parseExcelFile(file);
        setPrevData(data);
      } catch (error) {
        alert('Error parsing previous file: ' + (error as Error).message);
      } finally {
        setIsProcessing(false);
      }
    } else {
      setPrevData([]);
    }
  };

  const handleCurrentFileSelect = async (file: File | null) => {
    setCurrentFile(file);
    if (file) {
      setIsProcessing(true);
      try {
        const data = await parseExcelFile(file);
        setCurrentData(data);
      } catch (error) {
        alert('Error parsing current file: ' + (error as Error).message);
      } finally {
        setIsProcessing(false);
      }
    } else {
      setCurrentData([]);
    }
  };

  const handleCompare = () => {
    if (prevData.length === 0 || currentData.length === 0) {
      alert('Please upload both files before comparing');
      return;
    }

    setIsProcessing(true);
    try {
      const results = compareExcelSheets(prevData, currentData);
      setComparisonResults(results);

      const allChanges = results.flatMap((r) => r.changes.filter((c) => c.type !== 'unchanged'));
      setIsGeneratingInsights(true);
      setApiError(null);
      generateAIInsights(allChanges, openAIKey || undefined)
        .then((insights) => {
          setAiInsights(insights);
          if (openAIKey && insights.length === 0) {
            setApiError('Using local AI insights (API unavailable)');
          }
        })
        .catch((error) => {
          console.error('Error generating AI insights:', error);
          setAiInsights([]);
          if (openAIKey) {
            setApiError('API error: ' + (error as Error).message + '. Using local insights instead.');
          }
        })
        .finally(() => {
          setIsGeneratingInsights(false);
        });
    } catch (error) {
      alert('Error comparing files: ' + (error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const canCompare = prevFile && currentFile && prevData.length > 0 && currentData.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Excel Comparison Platform
          </h1>
          <p className="text-lg text-gray-600">
            Upload previous and current Excel sheets to detect changes and generate intelligent reports
          </p>
        </div>

        <div className="mb-6 flex justify-end">
          <button
            onClick={() => setShowApiKeyInput(!showApiKeyInput)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span>AI Settings</span>
          </button>
        </div>

        {showApiKeyInput && (
          <div className="mb-6 bg-white rounded-lg shadow-md p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key (Optional - for enhanced AI insights)
            </label>
            <div className="flex space-x-2">
              <input
                type="password"
                value={openAIKey}
                onChange={(e) => setOpenAIKey(e.target.value)}
                placeholder="sk-..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={() => {
                  setOpenAIKey('');
                  setShowApiKeyInput(false);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Clear
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Leave empty to use local AI insights. Add your OpenAI API key for enhanced analysis.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <FileUpload
            label="Previous Excel File"
            onFileSelect={handlePrevFileSelect}
            selectedFile={prevFile}
          />
          <FileUpload
            label="Current Excel File"
            onFileSelect={handleCurrentFileSelect}
            selectedFile={currentFile}
          />
        </div>

        <div className="text-center mb-8">
          <button
            onClick={handleCompare}
            disabled={!canCompare || isProcessing}
            className={`px-8 py-3 rounded-lg font-semibold text-white transition-all ${
              canCompare && !isProcessing
                ? 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <span className="flex items-center space-x-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </span>
            ) : (
              <span className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5" />
                <span>Compare & Generate Report</span>
              </span>
            )}
          </button>
        </div>

        {isGeneratingInsights && (
          <div className="mb-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-purple-700">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Generating AI insights...</span>
            </div>
          </div>
        )}

        {apiError && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-yellow-800">
              <span className="text-sm">⚠️ {apiError}</span>
            </div>
          </div>
        )}

        {comparisonResults.length > 0 && (
          <ChangeReport
            results={comparisonResults}
            prevFileName={prevFile?.name || 'Previous File'}
            currentFileName={currentFile?.name || 'Current File'}
            aiInsights={aiInsights}
          />
        )}

        {prevData.length > 0 && currentData.length > 0 && comparisonResults.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <p className="text-yellow-800">
              Files loaded successfully. Click "Compare & Generate Report" to analyze changes.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
