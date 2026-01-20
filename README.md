# Excel Comparison Platform

A powerful web application for comparing Excel sheets, detecting changes, and generating intelligent reports with AI-powered insights.

## Features

- 📊 **Multi-Sheet Support**: Compare Excel files with multiple sheets
- 🔍 **Change Detection**: Automatically detect additions, removals, and modifications
- 📈 **Visual Analytics**: Interactive charts and graphs showing change patterns
- 🤖 **AI-Powered Insights**: Get intelligent analysis and recommendations (with optional OpenAI integration)
- 📄 **PDF Reports**: Generate comprehensive PDF reports with detailed change analysis
- 🎨 **Modern UI**: Beautiful, responsive interface with drag-and-drop file upload

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

## Usage

1. **Upload Files**: 
   - Upload your "Previous" Excel file (the older version)
   - Upload your "Current" Excel file (the newer version)
   - Both files can be uploaded via drag-and-drop or file browser

2. **Compare**: 
   - Click "Compare & Generate Report" to analyze the differences

3. **Review Results**:
   - View detailed change tables showing what changed and by what value
   - Explore visualizations showing change patterns
   - Read AI-powered insights and recommendations

4. **Export Report**:
   - Click "Download PDF Report" to generate a comprehensive PDF document

## AI Integration (Optional)

The platform includes AI-powered insights that can analyze changes and provide intelligent recommendations.

### Local AI Insights (Default)
- Works without any API key
- Provides basic pattern analysis and trend detection
- Categorizes changes and identifies significant patterns

### Enhanced AI Insights (OpenAI)
For more advanced AI analysis:

1. Click "AI Settings" in the top right
2. Enter your OpenAI API key
3. The system will use GPT-4 for enhanced insights including:
   - Advanced pattern recognition
   - Contextual recommendations
   - Deeper trend analysis

**Note**: The OpenAI API key is optional. The platform works perfectly fine with local AI insights if you don't provide an API key.

### Getting an OpenAI API Key

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy your API key

### Where to Paste Your API Key

**Option 1: In the Application UI (Recommended for Testing)**
1. Start the app: `npm run dev`
2. Click the **"AI Settings"** button in the top right corner
3. Paste your API key in the input field
4. The key will be stored in your browser for the current session

**Option 2: Environment Variable (Recommended for Production)**
1. Create a `.env` file in the project root directory
2. Add this line to the file:
   ```
   VITE_OPENAI_API_KEY=sk-your-actual-api-key-here
   ```
3. Replace `sk-your-actual-api-key-here` with your actual API key
4. Restart the development server (`npm run dev`)
5. The key will be automatically loaded when the app starts

**Security**: Your API key is stored only locally and never sent to any server except OpenAI's API. The `.env` file is already in `.gitignore` to prevent accidental commits.

## How It Works

### Change Detection
- Automatically identifies key columns (ID, Key, Name, Code, SKU, etc.)
- Compares rows based on these keys
- Detects:
  - **Added**: New rows in current file
  - **Removed**: Rows deleted from previous file
  - **Modified**: Changed values in existing rows
  - **Unchanged**: Rows with no changes

### Value Analysis
- Calculates numeric differences (increase/decrease)
- Computes percentage changes
- Highlights significant changes with visual indicators

### Report Generation
- Comprehensive change tables
- Summary statistics
- Visual charts and graphs
- AI insights and recommendations
- Exportable PDF format

## Technical Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **XLSX** - Excel file parsing
- **Recharts** - Data visualization
- **jsPDF** - PDF generation
- **OpenAI API** - AI insights (optional)
- **Lucide React** - Icons

## Project Structure

```
src/
├── components/
│   ├── FileUpload.tsx      # File upload component with drag-and-drop
│   └── ChangeReport.tsx    # Report display with charts and tables
├── utils/
│   ├── excelParser.ts      # Excel file parsing logic
│   ├── comparisonEngine.ts # Change detection and comparison
│   ├── aiInsights.ts       # AI-powered insights generation
│   └── pdfGenerator.ts     # PDF report generation
└── App.tsx                 # Main application component
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

MIT
