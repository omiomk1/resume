import React, { useState } from 'react';
import { FileText, Trash2, User, Briefcase } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { extractTextFromFile } from '../services/fileProcessor';
import { parseResume } from '../services/ollamaApi';
import { Resume } from '../types';
import FileUploader from '../components/FileUploader';
import LoadingSpinner from '../components/LoadingSpinner';
import SkillChip from '../components/SkillChip';
import ConfirmDialog from '../components/ConfirmDialog';
import toast from 'react-hot-toast';

const ResumeManagement: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [isProcessing, setIsProcessing] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; resumeId: string | null }>({
    isOpen: false,
    resumeId: null
  });
  const [expandedSummaries, setExpandedSummaries] = useState<Set<string>>(new Set());

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    
    try {
      // Extract text from file
      toast.loading('Extracting text from file...', { id: 'processing' });
      const extractedText = await extractTextFromFile(file);
      
      // Parse resume using Ollama
      toast.loading('Parsing resume with AI...', { id: 'processing' });
      const parsedData = await parseResume(extractedText, file.name);
      
      // Create resume object
      const resume: Resume = {
        id: Date.now().toString(),
        uploadedAt: new Date(),
        ...parsedData
      } as Resume;
      
      // Add to state
      dispatch({ type: 'ADD_RESUME', payload: resume });
      toast.success(`Successfully parsed resume for ${resume.candidateName}`, { id: 'processing' });
      
    } catch (error) {
      console.error('Error processing resume:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to process resume', { id: 'processing' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (resumeId: string) => {
    setDeleteDialog({ isOpen: true, resumeId });
  };

  const confirmDelete = () => {
    if (deleteDialog.resumeId) {
      dispatch({ type: 'DELETE_RESUME', payload: deleteDialog.resumeId });
      toast.success('Resume deleted successfully');
    }
  };

  const toggleSummary = (resumeId: string) => {
    const newExpanded = new Set(expandedSummaries);
    if (newExpanded.has(resumeId)) {
      newExpanded.delete(resumeId);
    } else {
      newExpanded.add(resumeId);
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Management</h1>
        <p className="text-gray-600">Upload and parse resumes using AI-powered analysis</p>
      </div>

      {/* File Upload */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <FileText size={20} />
          <span>Upload Resume</span>
        </h2>
        <FileUploader
          onFileSelect={handleFileSelect}
          disabled={isProcessing}
        />
        {isProcessing && (
          <div className="mt-4 flex justify-center">
            <LoadingSpinner text="Processing resume..." />
          </div>
        )}
      </div>

      {/* Resume List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <User size={20} />
            <span>Parsed Resumes ({state.resumes.length})</span>
          </h2>
        </div>
        
        {state.resumes.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FileText size={48} className="mx-auto mb-4 text-gray-300" />
            <p>No resumes uploaded yet. Upload your first resume to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {state.resumes.map((resume) => {
              const isExpanded = expandedSummaries.has(resume.id);
              
              return (
                <div key={resume.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {resume.candidateName}
                          </h3>
                          <p className="text-sm text-gray-500">{resume.fileName}</p>
                          {(resume.email || resume.phone) && (
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              {resume.email && <span>{resume.email}</span>}
                              {resume.phone && <span>{resume.phone}</span>}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleDelete(resume.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      {/* Experience */}
                      {resume.experience && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Briefcase size={16} className="text-gray-400" />
                          <span className="text-gray-600">{resume.experience}</span>
                        </div>
                      )}

                      {/* Skills */}
                      {resume.skills.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {resume.skills.map((skill, index) => (
                              <SkillChip key={index} skill={skill} size="sm" />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Summary */}
                      {resume.summary && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Summary</h4>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {isExpanded ? resume.summary : truncateText(resume.summary)}
                            {resume.summary.length > 150 && (
                              <button
                                onClick={() => toggleSummary(resume.id)}
                                className="ml-2 text-blue-600 hover:text-blue-800 font-medium"
                              >
                                {isExpanded ? 'Show less' : 'Read more'}
                              </button>
                            )}
                          </p>
                        </div>
                      )}

                      {/* Previous Roles */}
                      {resume.previousRoles.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-2">Previous Roles</h4>
                          <div className="space-y-1">
                            {resume.previousRoles.map((role, index) => (
                              <span key={index} className="inline-block text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded mr-2 mb-1">
                                {role}
                              </span>
                            ))}
                          </div>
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
        onClose={() => setDeleteDialog({ isOpen: false, resumeId: null })}
        onConfirm={confirmDelete}
        title="Delete Resume"
        message="Are you sure you want to delete this resume? This action cannot be undone."
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
};

export default ResumeManagement;