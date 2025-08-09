import { Resume, JobDescription, MatchingResult } from '../types';

const OLLAMA_BASE_URL = 'http://localhost:11434/api/generate';
const MODEL = 'llama3:8b';

interface OllamaResponse {
  response: string;
  done: boolean;
}

const callOllama = async (prompt: string): Promise<string> => {
  try {
    const response = await fetch(OLLAMA_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 2000,
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }

    const data: OllamaResponse = await response.json();
    return data.response;
  } catch (error) {
    console.error('Ollama API call failed:', error);
    throw new Error('Failed to connect to Ollama. Make sure Ollama is running locally.');
  }
};

export const parseResume = async (resumeText: string, fileName: string): Promise<Partial<Resume>> => {
  const prompt = `
Parse this resume and extract the following information in JSON format only. Do not include any other text in your response:
{
  "candidateName": "Full name",
  "email": "Email address or null",
  "phone": "Phone number or null", 
  "skills": ["skill1", "skill2", "skill3"],
  "experience": "Years of experience or experience summary",
  "summary": "Professional summary in 2-3 sentences",
  "education": "Highest education or null",
  "previousRoles": ["role1", "role2"]
}

Resume text: ${resumeText}
`;

  const response = await callOllama(prompt);
  
  try {
    // Extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const parsedData = JSON.parse(jsonMatch[0]);
    
    return {
      fileName,
      candidateName: parsedData.candidateName || 'Unknown',
      email: parsedData.email,
      phone: parsedData.phone,
      skills: Array.isArray(parsedData.skills) ? parsedData.skills : [],
      experience: parsedData.experience || '',
      summary: parsedData.summary || '',
      education: parsedData.education,
      previousRoles: Array.isArray(parsedData.previousRoles) ? parsedData.previousRoles : [],
      rawText: resumeText
    };
  } catch (error) {
    console.error('Failed to parse resume response:', error);
    throw new Error('Failed to parse resume data from AI response');
  }
};

export const parseJobDescription = async (jobText: string, fileName?: string): Promise<Partial<JobDescription>> => {
  const prompt = `
Parse this job description and extract the following information in JSON format only. Do not include any other text in your response:
{
  "jobTitle": "Position title",
  "company": "Company name or null",
  "requiredSkills": ["skill1", "skill2", "skill3"],
  "experienceLevel": "Entry/Mid/Senior level",
  "summary": "Job summary in 2-3 sentences",
  "qualifications": ["qualification1", "qualification2"],
  "responsibilities": ["responsibility1", "responsibility2"]
}

Job description: ${jobText}
`;

  const response = await callOllama(prompt);
  
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const parsedData = JSON.parse(jsonMatch[0]);
    
    return {
      fileName,
      jobTitle: parsedData.jobTitle || 'Untitled Position',
      company: parsedData.company,
      requiredSkills: Array.isArray(parsedData.requiredSkills) ? parsedData.requiredSkills : [],
      experienceLevel: parsedData.experienceLevel || '',
      summary: parsedData.summary || '',
      qualifications: Array.isArray(parsedData.qualifications) ? parsedData.qualifications : [],
      responsibilities: Array.isArray(parsedData.responsibilities) ? parsedData.responsibilities : [],
      rawText: jobText
    };
  } catch (error) {
    console.error('Failed to parse job description response:', error);
    throw new Error('Failed to parse job description from AI response');
  }
};

export const matchResumeToJob = async (resume: Resume, job: JobDescription): Promise<MatchingResult> => {
  const prompt = `
Compare this resume against the job description and provide a detailed matching analysis in JSON format only. Do not include any other text in your response:
{
  "overallScore": 85,
  "skillsMatch": {
    "matching": ["skill1", "skill2"],
    "missing": ["skill3", "skill4"],
    "additional": ["skill5"]
  },
  "experienceMatch": "Strong/Moderate/Weak match explanation",
  "strengths": ["strength1", "strength2"],
  "gaps": ["gap1", "gap2"],
  "recommendation": "Hiring recommendation"
}

Resume Data:
Name: ${resume.candidateName}
Skills: ${resume.skills.join(', ')}
Experience: ${resume.experience}
Summary: ${resume.summary}
Previous Roles: ${resume.previousRoles.join(', ')}

Job Description:
Title: ${job.jobTitle}
Required Skills: ${job.requiredSkills.join(', ')}
Experience Level: ${job.experienceLevel}
Qualifications: ${job.qualifications.join(', ')}
Responsibilities: ${job.responsibilities.join(', ')}
`;

  const response = await callOllama(prompt);
  
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const parsedData = JSON.parse(jsonMatch[0]);
    
    return {
      resumeId: resume.id,
      overallScore: Math.max(0, Math.min(100, parsedData.overallScore || 0)),
      skillsMatch: {
        matching: Array.isArray(parsedData.skillsMatch?.matching) ? parsedData.skillsMatch.matching : [],
        missing: Array.isArray(parsedData.skillsMatch?.missing) ? parsedData.skillsMatch.missing : [],
        additional: Array.isArray(parsedData.skillsMatch?.additional) ? parsedData.skillsMatch.additional : []
      },
      experienceMatch: parsedData.experienceMatch || '',
      strengths: Array.isArray(parsedData.strengths) ? parsedData.strengths : [],
      gaps: Array.isArray(parsedData.gaps) ? parsedData.gaps : [],
      recommendation: parsedData.recommendation || ''
    };
  } catch (error) {
    console.error('Failed to parse matching response:', error);
    throw new Error('Failed to generate matching analysis');
  }
};