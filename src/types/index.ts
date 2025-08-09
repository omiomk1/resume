export interface Resume {
  id: string;
  fileName: string;
  candidateName: string;
  email?: string;
  phone?: string;
  skills: string[];
  experience: string;
  summary: string;
  education?: string;
  previousRoles: string[];
  rawText: string;
  uploadedAt: Date;
}

export interface JobDescription {
  id: string;
  fileName?: string;
  jobTitle: string;
  company?: string;
  requiredSkills: string[];
  experienceLevel: string;
  summary: string;
  qualifications: string[];
  responsibilities: string[];
  rawText: string;
  createdAt: Date;
}

export interface MatchingResult {
  resumeId: string;
  overallScore: number;
  skillsMatch: {
    matching: string[];
    missing: string[];
    additional: string[];
  };
  experienceMatch: string;
  strengths: string[];
  gaps: string[];
  recommendation: string;
}

export interface RankingResult {
  resume: Resume;
  matching: MatchingResult;
}