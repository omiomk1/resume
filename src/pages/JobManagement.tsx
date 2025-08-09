import React, { useState } from 'react';
import { Briefcase, Trash2, Building, FileText, Type } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { extractTextFromFile } from '../services/fileProcessor';
import { parseJobDescription } from '../services/ollamaApi';
import { JobDescription } from '../types';
import FileUploader from '../components/FileUploader';
import LoadingSpinner from '../components/LoadingSpinner';
import SkillChip from '../components/SkillChip';
import ConfirmDialog from '../components/ConfirmDialog';
import toast from 'react-hot-toast';

const JobManagement: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobText, setJobText] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; jobId: string | null }>({
    isOpen: false,
    jobId: null
  });
  const [expandedSummaries, setExpandedSummaries] = useState<Set<string>>(new Set());
  const [inputType, setInputType] = useState<'file' | 'text'>('file');

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    
    try {
      toast.loading('Extracting text from file...', { id: 'processing' });
      const extractedText = await extractTextFromFile(file);
      
      toast.loading('Parsing job description with AI...', { id: 'processing' });
      const parsedData = await parseJobDescription(extractedText, file.name);
      
      const jobDescription: JobDescription = {
        id: Date.now().toString(),
        createdAt: new Date(),
        ...parsedData
      } as JobDescription;
      
      dispatch({ type: 'ADD_JOB_DESCRIPTION', payload: jobDescription });
      toast.success(`Successfully parsed job: ${jobDescription.jobTitle}`, { id: 'processing' });
      
    } catch (error) {
      console.error('Error processing job description:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to process job description', { id: 'processing' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextSubmit = async () => {
    if (!jobText.trim()) {
      toast.error('Please enter a job description');
      return;
    }

    setIsProcessing(true);
    
    try {
      toast.loading('Parsing job description with AI...', { id: 'processing' });
      const parsedData = await parseJobDescription(jobText);
      
      const jobDescription: JobDescription = {
        id: Date.now().toString(),
        createdAt: new Date(),
        ...parsedData
      } as JobDescription;
      
      dispatch({ type: 'ADD_JOB_DESCRIPTION', payload: jobDescription });
      toast.success(`Successfully parsed job: ${jobDescription.jobTitle}`, { id: 'processing' });
      setJobText('');
      
    } catch (error) {
      console.error('Error processing job description:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to process job description', { id: 'processing' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (jobId: string) => {
    setDeleteDialog({ isOpen: true, jobId });
  };

  const confirmDelete = () => {
    if (deleteDialog.jobId) {
      dispatch({ type: 'DELETE_JOB_DESCRIPTION', payload: deleteDialog.jobId });
      toast.success('Job description deleted successfully');
    }
  };

  const toggleSummary = (jobId: string) => {
    const newExpanded = new Set(expandedSummaries);
    if (newExpanded.has(jobId)) {
      newExpanded.delete(jobId);
    } else {
      newExpanded.add(jobId);
    }
    setExpandedSummaries(newExpanded);
  };

  const truncateText = (text: string, maxLength: number = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Description Management</h1>
        <p className="text-gray-600">Upload files or paste job descriptions for AI analysis</p>
      </div>

      {/* Input Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setInputType('file')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-colors ${
              inputType === 'file'
                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <FileText size={18} />
            <span>Upload File</span>
          </button>
          <button
            onClick={() => setInputType('text')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-colors ${
              inputType === 'text'
                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Type size={18} />
            <span>Paste Text</span>
          </button>
        </div>

        {inputType === 'file' ? (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Job Description</h2>
            <FileUploader
              onFileSelect={handleFileSelect}
              disabled={isProcessing}
            />
          </div>
        ) : (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Paste Job Description</h2>
            <textarea
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              placeholder="Paste the job description here..."
              rows={8}
              disabled={isProcessing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
            />
            <button
              onClick={handleTextSubmit}
              disabled={isProcessing || !jobText.trim()}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Parse Job Description
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="mt-4 flex justify-center">
            <LoadingSpinner text="Processing job description..." />
          </div>
        )}
      </div>

      {/* Job List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <Briefcase size={20} />
            <span>Parsed Job Descriptions ({state.jobDescriptions.length})</span>
          </h2>
        </div>
        
        {state.jobDescriptions.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Briefcase size={48} className="mx-auto mb-4 text-gray-300" />
            <p>No job descriptions added yet. Add your first job description to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {state.jobDescriptions.map((job) => {
              const isExpanded = expandedSummaries.has(job.id);
              
              return (
                <div key={job.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {job.jobTitle}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                            {job.company && (
                              <div className="flex items-center space-x-1">
                                <Building size={14} />
                                <span>{job.company}</span>
                              </div>
                            )}
                            {job.fileName && <span>File: {job.fileName}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDelete(job.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      {/* Experience Level */}
                      {job.experienceLevel && (
                        <div className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {job.experienceLevel}
                        </div>
                      )}

                      {/* Required Skills */}
                      {job.requiredSkills.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Required Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {job.requiredSkills.map((skill, index) => (
                              <SkillChip key={index} skill={skill} size="sm" variant="matching" />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Summary */}
                      {job.summary && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Job Summary</h4>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {isExpanded ? job.summary : truncateText(job.summary)}
                            {job.summary.length > 150 && (
                              <button
                                onClick={() => toggleSummary(job.id)}
                                className="ml-2 text-blue-600 hover:text-blue-800 font-medium"
                              >
                                {isExpanded ? 'Show less' : 'Read more'}
                              </button>
                            )}
                          </p>
                        </div>
                      )}

                      {/* Qualifications */}
                      {job.qualifications.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Qualifications</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {job.qualifications.map((qual, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 flex-shrink-0" />
                                <span>{qual}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Responsibilities */}
                      {job.responsibilities.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Key Responsibilities</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {job.responsibilities.slice(0, 3).map((resp, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                                <span>{resp}</span>
                              </li>
                            ))}
                            {job.responsibilities.length > 3 && (
                              <li className="text-gray-500 text-xs">
                                +{job.responsibilities.length - 3} more responsibilities
                              </li>
                            )}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, jobId: null })}
        onConfirm={confirmDelete}
        title="Delete Job Description"
        message="Are you sure you want to delete this job description? This action cannot be undone."
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
};

export default JobManagement;