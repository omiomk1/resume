import React, { useState } from 'react';
import { TrendingUp, Download, RotateCcw, ChevronDown, ChevronUp, User, Award } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { matchResumeToJob } from '../services/ollamaApi';
import { RankingResult } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ScoreVisualization from '../components/ScoreVisualization';
import SkillChip from '../components/SkillChip';
import toast from 'react-hot-toast';

const ResumeRanking: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  const selectedJob = state.jobDescriptions.find(job => job.id === selectedJobId);

  const handleGenerateRanking = async () => {
    if (!selectedJob) {
      toast.error('Please select a job description');
      return;
    }

    if (state.resumes.length === 0) {
      toast.error('No resumes available for ranking');
      return;
    }

    setIsGenerating(true);
    dispatch({ type: 'CLEAR_RANKINGS' });

    try {
      const rankings: RankingResult[] = [];
      
      for (let i = 0; i < state.resumes.length; i++) {
        const resume = state.resumes[i];
        toast.loading(`Analyzing resume ${i + 1} of ${state.resumes.length}: ${resume.candidateName}`, { id: 'ranking' });
        
        const matching = await matchResumeToJob(resume, selectedJob);
        rankings.push({ resume, matching });
      }

      // Sort by overall score descending
      rankings.sort((a, b) => b.matching.overallScore - a.matching.overallScore);
      
      dispatch({ type: 'SET_RANKINGS', payload: rankings });
      toast.success(`Successfully ranked ${rankings.length} resumes`, { id: 'ranking' });
      
    } catch (error) {
      console.error('Error generating rankings:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to generate rankings', { id: 'ranking' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    dispatch({ type: 'CLEAR_RANKINGS' });
    setSelectedJobId('');
    setExpandedCards(new Set());
  };

  const toggleCardExpansion = (resumeId: string) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(resumeId)) {
      newExpanded.delete(resumeId);
    } else {
      newExpanded.add(resumeId);
    }
    setExpandedCards(newExpanded);
  };

  const exportResults = () => {
    if (state.rankings.length === 0) {
      toast.error('No rankings to export');
      return;
    }

    // Create CSV content
    const headers = ['Rank', 'Candidate Name', 'Overall Score', 'Matching Skills', 'Missing Skills', 'Recommendation'];
    const csvContent = [
      headers.join(','),
      ...state.rankings.map((ranking, index) => [
        index + 1,
        `"${ranking.resume.candidateName}"`,
        ranking.matching.overallScore,
        `"${ranking.matching.skillsMatch.matching.join(', ')}"`,
        `"${ranking.matching.skillsMatch.missing.join(', ')}"`,
        `"${ranking.matching.recommendation}"`
      ].join(','))
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-rankings-${selectedJob?.jobTitle.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('Rankings exported successfully');
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Rankings</h1>
        <p className="text-gray-600">Match resumes against job descriptions and get AI-powered insights</p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 lg:mr-4">
            <label htmlFor="job-select" className="block text-sm font-medium text-gray-700 mb-2">
              Select Job Description
            </label>
            <select
              id="job-select"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              disabled={isGenerating}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50"
            >
              <option value="">Choose a job description...</option>
              {state.jobDescriptions.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.jobTitle} {job.company && `at ${job.company}`}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={handleGenerateRanking}
              disabled={!selectedJobId || isGenerating || state.resumes.length === 0}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <TrendingUp size={18} />
              <span>{isGenerating ? 'Generating...' : 'Generate Ranking'}</span>
            </button>
            
            {state.rankings.length > 0 && (
              <>
                <button
                  onClick={handleReset}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                >
                  <RotateCcw size={18} />
                  <span>Reset</span>
                </button>
                
                <button
                  onClick={exportResults}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                >
                  <Download size={18} />
                  <span>Export CSV</span>
                </button>
              </>
            )}
          </div>
        </div>

        {isGenerating && (
          <div className="mt-6 flex justify-center">
            <LoadingSpinner text={`Analyzing resumes against "${selectedJob?.jobTitle}"...`} />
          </div>
        )}
      </div>

      {/* Job Summary */}
      {selectedJob && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Matching Against: {selectedJob.jobTitle}
          </h3>
          {selectedJob.company && (
            <p className="text-blue-700 mb-3">{selectedJob.company}</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-blue-900">Experience Level:</span>
              <span className="ml-2 text-blue-700">{selectedJob.experienceLevel}</span>
            </div>
            <div>
              <span className="font-medium text-blue-900">Required Skills ({selectedJob.requiredSkills.length}):</span>
              <div className="mt-2 flex flex-wrap gap-1">
                {selectedJob.requiredSkills.map((skill, index) => (
                  <SkillChip key={index} skill={skill} size="sm" />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rankings */}
      {state.rankings.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Award size={20} />
              <span>Ranking Results ({state.rankings.length} candidates)</span>
            </h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {state.rankings.map((ranking, index) => {
              const isExpanded = expandedCards.has(ranking.resume.id);
              const { resume, matching } = ranking;
              
              return (
                <div key={resume.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' :
                          index === 1 ? 'bg-gray-400' :
                          index === 2 ? 'bg-amber-600' :
                          'bg-blue-500'
                        }`}>
                          {index + 1}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                          <User size={18} />
                          <span>{resume.candidateName}</span>
                        </h3>
                        <p className="text-sm text-gray-600">{resume.summary}</p>
                        {resume.experience && (
                          <p className="text-sm text-gray-500 mt-1">Experience: {resume.experience}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <ScoreVisualization score={matching.overallScore} size="md" />
                      <button
                        onClick={() => toggleCardExpansion(resume.id)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                    </div>
                  </div>

                  {/* Quick Skills Overview */}
                  <div className="mb-4 space-y-3">
                    {matching.skillsMatch.matching.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-green-800 mb-2">
                          Matching Skills ({matching.skillsMatch.matching.length})
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {matching.skillsMatch.matching.map((skill, index) => (
                            <SkillChip key={index} skill={skill} size="sm" variant="matching" />
                          ))}
                        </div>
                      </div>
                    )}

                    {matching.skillsMatch.missing.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-red-800 mb-2">
                          Missing Skills ({matching.skillsMatch.missing.length})
                        </h4>
                        <div className="flex flex-wrap gap-1">
                          {matching.skillsMatch.missing.slice(0, 5).map((skill, index) => (
                            <SkillChip key={index} skill={skill} size="sm" variant="missing" />
                          ))}
                          {matching.skillsMatch.missing.length > 5 && (
                            <span className="text-xs text-gray-500 px-2 py-1">
                              +{matching.skillsMatch.missing.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-200 pt-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Experience Match</h4>
                          <p className="text-sm text-gray-600">{matching.experienceMatch}</p>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Recommendation</h4>
                          <p className="text-sm text-gray-600">{matching.recommendation}</p>
                        </div>
                      </div>

                      {matching.strengths.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Key Strengths</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {matching.strengths.map((strength, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                                <span>{strength}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {matching.gaps.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Areas for Development</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {matching.gaps.map((gap, index) => (
                              <li key={index} className="flex items-start space-x-2">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0" />
                                <span>{gap}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {matching.skillsMatch.additional.length > 0 && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Additional Skills</h4>
                          <div className="flex flex-wrap gap-1">
                            {matching.skillsMatch.additional.map((skill, index) => (
                              <SkillChip key={index} skill={skill} size="sm" variant="additional" />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {state.rankings.length === 0 && !isGenerating && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <TrendingUp size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Rankings Generated</h3>
          <p className="text-gray-600 mb-4">
            Select a job description and click "Generate Ranking" to see how resumes match up.
          </p>
          <div className="text-sm text-gray-500 space-y-1">
            <p>Available Resumes: {state.resumes.length}</p>
            <p>Available Job Descriptions: {state.jobDescriptions.length}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeRanking;