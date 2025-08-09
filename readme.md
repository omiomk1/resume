# Resume Ranker App with Ollama Integration

A comprehensive resume ranking application that uses AI to parse resumes, analyze job descriptions, and provide intelligent matching insights. Built with React, TypeScript, and Tailwind CSS, powered by Ollama's llama3:8b model.

![Resume Ranker App](https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200&h=400&fit=crop)

## Features

### 🔍 Resume Management
- **Multi-format Support**: Upload PDF, DOC, DOCX, and TXT files
- **AI-Powered Parsing**: Extract candidate information using Ollama AI
- **Smart Data Extraction**: Automatically parse names, skills, experience, and summaries
- **Drag & Drop Interface**: Intuitive file upload with visual feedback

### 💼 Job Description Management
- **Dual Input Options**: Upload files or paste job descriptions directly
- **Structured Analysis**: Extract job requirements, skills, and qualifications
- **Company Information**: Parse job titles, companies, and experience levels
- **Requirement Mapping**: Identify key skills and responsibilities

### 📊 Intelligent Ranking & Matching
- **AI-Powered Matching**: Compare resumes against job descriptions
- **Detailed Scoring**: Get comprehensive matching percentages
- **Skill Analysis**: See matching, missing, and additional skills
- **Export Results**: Download rankings as CSV reports
- **Visual Insights**: Interactive score visualizations and skill chips

## Prerequisites

Before running the application, ensure you have the following installed:

### 1. Node.js and npm
- **Node.js**: Version 16.0 or higher
- **npm**: Version 7.0 or higher

```bash
# Check your versions
node --version
npm --version
```

### 2. Ollama Installation
The application requires Ollama to be installed and running locally.

#### Install Ollama:

**macOS:**
```bash
# Using Homebrew
brew install ollama

# Or download from https://ollama.ai
```

**Linux:**
```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh
```

**Windows:**
- Download the installer from [https://ollama.ai](https://ollama.ai)
- Run the installer and follow the setup instructions

#### Pull the Required Model:
```bash
# Pull the llama3:8b model (this may take several minutes)
ollama pull llama3:8b
```

#### Start Ollama Service:
```bash
# Start the Ollama service
ollama serve
```

The Ollama API will be available at `http://localhost:11434`

## Installation & Setup

### 1. Clone or Download the Project
If you have the project files, navigate to the project directory:

```bash
cd resume-ranker-app
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Usage Guide

### Step 1: Upload Resumes
1. Navigate to the **"Resumes"** tab
2. Drag and drop resume files or click to browse
3. Supported formats: PDF, DOC, DOCX, TXT
4. Wait for AI parsing to complete
5. Review extracted candidate information

### Step 2: Add Job Descriptions
1. Go to the **"Job Descriptions"** tab
2. Choose between:
   - **File Upload**: Upload job description files
   - **Text Input**: Paste job descriptions directly
3. Let the AI parse job requirements and skills
4. Review extracted job information

### Step 3: Generate Rankings
1. Switch to the **"Rankings"** tab
2. Select a job description from the dropdown
3. Click **"Generate Ranking"** to start AI analysis
4. Review detailed matching results:
   - Overall matching scores
   - Skill alignment analysis
   - Experience matching
   - Hiring recommendations
5. Export results as CSV if needed

## File Format Support

### Supported Resume Formats
- **PDF**: Full text extraction with layout preservation
- **DOC/DOCX**: Microsoft Word documents
- **TXT**: Plain text files

### File Size Limits
- Maximum file size: 10MB per file
- Recommended: Keep files under 5MB for optimal performance

## API Configuration

The application connects to Ollama running locally. Default configuration:

```javascript
const OLLAMA_BASE_URL = 'http://localhost:11434/api/generate';
const MODEL = 'llama3:8b';
```

### Troubleshooting Ollama Connection

If you encounter connection issues:

1. **Verify Ollama is running:**
   ```bash
   # Check if Ollama is running
   curl http://localhost:11434/api/tags
   ```

2. **Restart Ollama service:**
   ```bash
   # Stop Ollama (if running)
   pkill ollama
   
   # Start Ollama again
   ollama serve
   ```

3. **Check model availability:**
   ```bash
   # List installed models
   ollama list
   
   # Pull llama3:8b if not available
   ollama pull llama3:8b
   ```

## Data Storage

- **Local Storage**: Resume and job description data is stored in browser localStorage
- **Session Persistence**: Data persists between browser sessions
- **No External Database**: All data remains on your local machine

## Performance Tips

### For Best Results:
- **Resume Quality**: Use well-formatted resumes with clear sections
- **Job Descriptions**: Provide detailed job requirements and skill lists
- **File Sizes**: Keep files under 5MB for faster processing
- **Internet Connection**: Stable connection recommended for AI processing

### Processing Times:
- **Resume Parsing**: 10-30 seconds per resume
- **Job Description Parsing**: 5-15 seconds per job
- **Ranking Generation**: 15-45 seconds depending on number of resumes

## Troubleshooting

### Common Issues

#### 1. "Failed to connect to Ollama" Error
**Solution:**
- Ensure Ollama is installed and running
- Check that the llama3:8b model is downloaded
- Verify Ollama is accessible at `http://localhost:11434`

#### 2. File Upload Failures
**Solution:**
- Check file format is supported (PDF, DOC, DOCX, TXT)
- Ensure file size is under 10MB
- Try with a different file to isolate the issue

#### 3. Parsing Errors
**Solution:**
- Ensure the document contains readable text
- Try with a simpler, well-formatted document
- Check browser console for detailed error messages

#### 4. Slow Performance
**Solution:**
- Close unnecessary browser tabs
- Ensure sufficient system memory (4GB+ recommended)
- Process fewer files at once

### Getting Help

If you encounter issues:

1. **Check Browser Console**: Press F12 and look for error messages
2. **Verify Ollama Status**: Run `ollama list` to check model availability
3. **Test with Sample Files**: Try with simple, well-formatted documents
4. **Restart Services**: Restart both the web app and Ollama service

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint
```

### Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React Context for state management
├── pages/              # Main application pages
├── services/           # API and file processing services
├── types/              # TypeScript type definitions
└── App.tsx             # Main application component
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **File Processing**: PDF.js, Mammoth.js
- **AI Integration**: Ollama API (llama3:8b)
- **State Management**: React Context API
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **Build Tool**: Vite

## License

This project is open source and available under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit issues and enhancement requests.

---

**Note**: This application requires Ollama to be running locally. Make sure to follow the Ollama installation steps before using the app."# resume" 
