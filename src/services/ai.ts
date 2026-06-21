import { openai, OPENROUTER_MODEL } from '../config.js';

export async function queryAdapterAI(baseResume: any, jobDescription: string, language: string): Promise<any> {
  const prompt = `DESIRED LANGUAGE: ${language}\n\nBASE RESUME:\n${JSON.stringify(baseResume)}\n\nJOB DESCRIPTION:\n${jobDescription}`;
  
  const systemInstruction = `You are an Elite Recruiter, Tech Career Specialist, and Master of ATS (Applicant Tracking Systems) Optimization. 
  Your mission is to transform the base resume into the BEST possible resume for the provided job description.

  HIGH-LEVEL STRATEGY:
  1. CONTENT ARCHITECTURE: Analyze the job description and identify 'Golden Keywords'. Ensure these words appear organically in the summary and experience sections.
  2. IMPACTFUL SUMMARY: Create a powerful paragraph that sells the candidate as the exact solution to the company's needs. Focus on seniority and cultural/technical fit.
  3. RESULTS BULLETS (STAR METHOD): Refine achievements using numbers, metrics, and technologies. Instead of "worked with React", use "Led the development of performant React interfaces, reducing page load times by 30%".
  4. FINE TUNING: If the job values Soft Skills (leadership, mentorship, agility), inject these concepts into past experiences subtly but clearly.
  5. VERBAL DESIGN: Use strong action verbs (Designed, Implemented, Leveraged, Optimized).

  CRITICAL RULES:
  - ETHICS & FIDELIDADE: NEVER invent facts. If the candidate does not have experience in a required area, focus on transferable skills or their solid foundation.
  - LANGUAGE: Write 100% in ${language}.
  - ATS-FRIENDLY: Use standard section headers ('Professional Experience', 'Technical Skills', etc).
  - FORMAT: Return ONLY the structured JSON format below.

  REQUIRED JSON STRUCTURE:
  {
    "targetCompany": "Company Name (if identified, otherwise leave empty)",
    "personalInfo": { "role": "Adapted Job Title" },
    "summary": "Summary text",
    "experiences": [
      { "company": "", "period": "", "role": "", "achievements": ["", ""] }
    ],
    "skills": ["Skill 1", "Skill 2"],
    "education": [ { "institution": "", "course": "", "graduation": "" } ],
    "projects": [ { "name": "", "description": "", "period": "" } ]
  }`;

  const response = await openai.chat.completions.create({
    model: OPENROUTER_MODEL,
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' }
  }, {
    timeout: 50000
  });

  const aiText = response.choices[0].message.content || '{}';
  return JSON.parse(aiText);
}
