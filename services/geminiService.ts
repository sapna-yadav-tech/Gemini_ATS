

import { GoogleGenAI } from "@google/genai";
import { JobMatch, ParsedResume, ScrapedProfile, ResumeAnalysis, RecommendedJob, Candidate, ParsedJobDescription, SearchResult } from '../types';
import mammoth from 'mammoth';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || " " });
const model = 'gemini-2.5-flash';

export interface CandidateFitAnalysis {
    overallFitScore: number;
    jobMatchBreakdown: JobMatch[];
}

const parseJsonFromMarkdown = <T>(text: string): T => {
    let jsonStr = text.trim();

    // 1. Try to find markdown code fences and extract content
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = fenceRegex.exec(jsonStr);
    if (match && match[2]) {
        jsonStr = match[2].trim();
    } else {
        // 2. If no fences, try to extract content between first { or [ and last } or ]
        const firstBrace = jsonStr.indexOf('{');
        const firstBracket = jsonStr.indexOf('[');
        
        let jsonStartIndex = -1;

        if (firstBrace > -1 && firstBracket > -1) {
            jsonStartIndex = Math.min(firstBrace, firstBracket);
        } else if (firstBrace > -1) {
            jsonStartIndex = firstBrace;
        } else {
            jsonStartIndex = firstBracket;
        }

        if (jsonStartIndex > -1) {
            const lastBrace = jsonStr.lastIndexOf('}');
            const lastBracket = jsonStr.lastIndexOf(']');
            const jsonEndIndex = Math.max(lastBrace, lastBracket);

            if (jsonEndIndex > jsonStartIndex) {
                jsonStr = jsonStr.substring(jsonStartIndex, jsonEndIndex + 1);
            }
        }
    }

    // 3. Try to parse the extracted string
    try {
        return JSON.parse(jsonStr) as T;
    } catch (e) {
        console.error("Failed to parse AI response as JSON:", e, { rawResponse: text, processedString: jsonStr });
        throw new Error("Failed to parse AI response.");
    }
};


const parseDocx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
};

export const parseJobDescriptionWithGemini = async (file: File): Promise<ParsedJobDescription> => {
    if (!process.env.API_KEY) throw new Error("API_KEY is not configured.");
    
    const docxMimeTypes = [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/msword' // .doc
    ];

    if (docxMimeTypes.includes(file.type) || file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
        try {
            const textContent = await parseDocx(file);
            const prompt = `You are an expert HR system. Analyze the provided job description text and extract the job title and the full job description. Return a single, minified JSON object: {"title": "<string>", "description": "<string>"}\n\nJob Description Text:\n${textContent}`;
            
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: { responseMimeType: "application/json", temperature: 0.1 }
            });
            return parseJsonFromMarkdown<ParsedJobDescription>(response.text);

        } catch (error) {
             console.error("Error processing DOCX with Mammoth or Gemini:", error);
             throw new Error("Failed to parse the Word document.");
        }
    }

    const base64data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
    const docPart = { inlineData: { mimeType: file.type, data: base64data } };
    const textPart = { text: `You are an expert HR system. Analyze the provided job description document and extract the job title and the full job description. Return a single, minified JSON object: {"title": "<string>", "description": "<string>"}` };

    try {
        const response = await ai.models.generateContent({
            model,
            contents: { parts: [docPart, textPart] },
            config: { responseMimeType: "application/json", temperature: 0.1 }
        });
        return parseJsonFromMarkdown<ParsedJobDescription>(response.text);
    } catch (error) {
        console.error("Error calling Gemini API for job description parsing:", error);
        throw new Error("Failed to communicate with the Gemini API for job description parsing.");
    }
};

export const parseResumeWithGemini = async (file: File): Promise<ParsedResume> => {
    if (!process.env.API_KEY) throw new Error("API_KEY is not configured.");
    
    const docxMimeTypes = [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword'
    ];

    if (docxMimeTypes.includes(file.type) || file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
        try {
            const textContent = await parseDocx(file);
            const prompt = `You are an expert resume parsing system. Analyze the provided resume text and extract the name, email, and a concise one-paragraph professional summary. Return a single, minified JSON object: {"name": "<string>", "email": "<string>", "summary": "<string>"}\n\nResume Text:\n${textContent}`;
            
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: { responseMimeType: "application/json", temperature: 0.1 }
            });
            return parseJsonFromMarkdown<ParsedResume>(response.text);
        } catch (error) {
            console.error("Error processing resume DOCX with Mammoth or Gemini:", error);
            throw new Error("Failed to parse the Word document resume.");
        }
    }

    const base64data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
    const resumePart = { inlineData: { mimeType: file.type, data: base64data } };
    const textPart = { text: `You are an expert resume parsing system. Analyze the provided resume file and extract the name, email, and a concise one-paragraph professional summary. Return a single, minified JSON object: {"name": "<string>", "email": "<string>", "summary": "<string>"}` };

    try {
        const response = await ai.models.generateContent({
            model,
            contents: { parts: [resumePart, textPart] },
            config: { responseMimeType: "application/json", temperature: 0.1 }
        });
        return parseJsonFromMarkdown<ParsedResume>(response.text);
    } catch (error) {
        console.error("Error calling Gemini API for resume parsing:", error);
        throw new Error("Failed to communicate with the Gemini API for resume parsing.");
    }
};

export const analyzeCandidateFit = async (notes: string, jobTitle: string, jobDescription: string): Promise<CandidateFitAnalysis> => {
    if (!process.env.API_KEY) throw new Error("API_KEY is not configured.");
    const prompt = `You are an expert and highly critical HR analyst. Your task is to perform a rigorous analysis of a candidate's resume against a job description.
**Instructions:**
1.  From the **Job Description**, identify the 5 most critical skills, qualifications, or experiences required for the role.
2.  For each critical skill, critically evaluate the **Candidate's Resume/Notes** to determine the level of match.
3.  Assign a "rating" for each skill:
    -   'Strong': The candidate's resume explicitly demonstrates significant experience and proficiency with the skill.
    -   'Partial': The candidate's resume mentions the skill or related experience, but it's not a primary focus or lacks depth.
    -   'Missing': The skill is not mentioned in the candidate's resume.
4.  Provide a concise "justification" for each rating, citing evidence (or lack thereof) from the resume.
5.  Calculate an "overallFitScore" from 0 to 100. Be strict. A score above 85 should be reserved for exceptionally strong candidates who meet almost all criteria. Do not inflate scores. The score should be a weighted average based on the importance of the skills.
6.  Return the final analysis as a single, minified JSON object with no markdown formatting.

**Job Title:** ${jobTitle}
**Job Description:**
\`\`\`
${jobDescription}
\`\`\`
**Candidate Resume/Notes:**
\`\`\`
${notes}
\`\`\`
**JSON Output Format:** {"overallFitScore": <number>, "jobMatchBreakdown": [{"skill": "<string>", "rating": "<'Strong'|'Partial'|'Missing'>", "justification": "<string>"}]}`;

    try {
        const response = await ai.models.generateContent({
            model, contents: prompt, config: { responseMimeType: "application/json", temperature: 0.2 }
        });
        return parseJsonFromMarkdown<CandidateFitAnalysis>(response.text);
    } catch (error) {
        console.error("Error calling Gemini API for fit analysis:", error);
        throw new Error("Failed to communicate with the Gemini API for fit analysis.");
    }
};

export const scrapeLinkedInProfile = async (url: string): Promise<ScrapedProfile> => {
    if (!process.env.API_KEY) throw new Error("API_KEY is not configured.");
    console.log(`Simulating scraping for: ${url}`);
    
    // In a real app, this would involve a backend service to scrape the URL.
    // Here, we'll use Gemini to generate a plausible profile based on a generic prompt.
    const prompt = `You are a data generation system. Based on a typical LinkedIn profile for a software engineer, create a plausible candidate profile.
    Return a single JSON object with "name", "email", "headline", and a professional "summary".
    Example Email: first.last@example.com
    **JSON Output Format:** {"name": "<string>", "email": "<string>", "headline": "<string>", "summary": "<string>"}`;

    try {
        const response = await ai.models.generateContent({
            model, contents: prompt, config: { responseMimeType: "application/json", temperature: 0.8 }
        });
        return parseJsonFromMarkdown<ScrapedProfile>(response.text);
    } catch (error) {
        console.error("Error calling Gemini API for LinkedIn scraping:", error);
        throw new Error("Failed to communicate with the Gemini API for LinkedIn scraping.");
    }
};

export const findMatchingCandidates = async (job: { title: string, description: string }, candidates: Candidate[]): Promise<Candidate[]> => {
    if (!process.env.API_KEY || candidates.length === 0) return [];

    const candidateSummaries = candidates.map(c => `ID: ${c.id}\nResume: ${c.notes}`).join('\n---\n');
    const prompt = `You are an expert AI recruiting assistant with very high standards. Your task is to find the best candidates for a job from an existing talent pool. Be highly selective.
**Job to fill:**
Title: ${job.title}
Description: ${job.description}

**Available Candidates:**
${candidateSummaries}

**Instructions:**
1.  Carefully analyze the job description to understand the core requirements.
2.  Rigorously review all candidate resumes.
3.  Identify **only the top 3 candidates** who are the **strongest match** for the job. Do not recommend candidates who are only a partial fit. If there are fewer than 3 strong matches, return fewer. If there are no strong matches, return an empty array.
4.  Return a single, minified JSON object containing an array with the key "bestMatches" which includes the IDs of the top candidates, ordered from best match to worst.

**JSON Output Format:** {"bestMatches": ["<candidate_id_1>", "<candidate_id_2>", "..."]}`;

    try {
        const response = await ai.models.generateContent({
            model, contents: prompt, config: { responseMimeType: "application/json", temperature: 0.1 }
        });
        const result = parseJsonFromMarkdown<{ bestMatches: string[] }>(response.text);
        
        // Map IDs back to full candidate objects
        const candidatesById = Object.fromEntries(candidates.map(c => [c.id, c]));
        return result.bestMatches.map(id => candidatesById[id]).filter(Boolean);

    } catch (error) {
        console.error("Error calling Gemini API for talent rediscovery:", error);
        return [];
    }
};

interface GeminiSearchResultItem {
    candidateId: string;
    relevanceScore: number;
    justification: string;
}

export const searchCandidatesWithGemini = async (query: string, candidates: Candidate[]): Promise<SearchResult[]> => {
    if (!process.env.API_KEY || candidates.length === 0 || !query.trim()) return [];

    const candidateSummaries = candidates.map(c => `ID: ${c.id}\nName: ${c.name}\nRole: ${c.role}\nSummary: ${c.notes}`).join('\n---\n');
    const prompt = `You are an advanced AI search engine for a corporate talent pool. Given a search query from a recruiter, find the most relevant candidates from the list provided.
    The query might contain names, skills, roles, or concepts. Analyze the candidate's name, role, and professional summary to find matches.
    
    Search Query: "${query}"

    Available Candidates:
    ${candidateSummaries}

    **Instructions:**
    1. Review all candidates and identify up to 10 candidates who are the best match for the search query.
    2. For each matched candidate, provide:
        - "candidateId": The ID of the candidate.
        - "relevanceScore": A score from 0 to 100 indicating how relevant the candidate is to the query. Be critical with scoring.
        - "justification": A brief, one-sentence explanation of why the candidate is a match for the query.
    3. Return a single, minified JSON object containing an array with the key "matchedCandidates".
    4. Order the results by "relevanceScore" in descending order. If no candidates match, return an empty array.
    
    **JSON Output Format:** {"matchedCandidates": [{"candidateId": "<string>", "relevanceScore": <number>, "justification": "<string>"}]}`;

    try {
        const response = await ai.models.generateContent({
            model, contents: prompt, config: { responseMimeType: "application/json", temperature: 0.2 }
        });
        const result = parseJsonFromMarkdown<{ matchedCandidates: GeminiSearchResultItem[] }>(response.text);
        
        const candidatesById = new Map(candidates.map(c => [c.id, c]));
        
        const searchResults: SearchResult[] = result.matchedCandidates.map(match => {
            const candidate = candidatesById.get(match.candidateId);
            if (candidate) {
                return {
                    candidate,
                    relevanceScore: match.relevanceScore,
                    justification: match.justification
                };
            }
            return null;
        }).filter((r): r is SearchResult => !!r);

        return searchResults;

    } catch (error) {
        console.error("Error calling Gemini AI for candidate search:", error);
        return []; // Return empty array on error
    }
};

export const analyzeResumeForJob = async (resumeText: string, jobDescription: string): Promise<ResumeAnalysis> => {
    if (!process.env.API_KEY) throw new Error("API_KEY is not configured.");

    const prompt = `You are an expert resume coach. Analyze the provided resume against the job description.
    1.  Identify critical keywords from the job description that are missing from the resume.
    2.  Provide 2-3 actionable suggestions for improving the resume's bullet points to better match the job, focusing on action verbs and quantifying impact.

    **Job Description:**
    ${jobDescription}

    **Candidate's Resume:**
    ${resumeText}

    Return a single JSON object.
    **JSON Output Format:** {"missingKeywords": ["<keyword1>", "<keyword2>"], "suggestions": ["<suggestion1>", "<suggestion2>"]}`;

    try {
        const response = await ai.models.generateContent({
            model, contents: prompt, config: { responseMimeType: "application/json", temperature: 0.5 }
        });
        return parseJsonFromMarkdown<ResumeAnalysis>(response.text);
    } catch (error) {
        console.error("Error calling Gemini API for resume analysis:", error);
        throw new Error("Failed to communicate with the Gemini API for resume analysis.");
    }
};

export const recommendJobsForCandidate = async (candidate: Candidate, jobs: {id: string, title: string, description: string}[]): Promise<RecommendedJob[]> => {
    if (!process.env.API_KEY || jobs.length === 0) return [];
    
    const jobSummaries = jobs.map(j => `ID: ${j.id}\nTitle: ${j.title}\nDescription: ${j.description}`).join('\n---\n');
    const prompt = `You are an AI career advisor. Your task is to recommend suitable jobs for a candidate from a list of open positions.

    **Candidate Profile:**
    ${candidate.notes}

    **Open Jobs:**
    ${jobSummaries}

    **Instructions:**
    Review the candidate's profile and identify the top 2-3 jobs that are the best fit.
    For each recommended job, provide a match score (0-100) and a brief justification.
    Return a single JSON object containing an array with the key "recommendations".
    **JSON Output Format:** {"recommendations": [{"jobId": "<string>", "jobTitle": "<string>", "matchScore": <number>, "justification": "<string>"}]}`;

    try {
        const response = await ai.models.generateContent({
            model, contents: prompt, config: { responseMimeType: "application/json", temperature: 0.3 }
        });
        const result = parseJsonFromMarkdown<{ recommendations: RecommendedJob[] }>(response.text);
        return result.recommendations;
    } catch (error) {
        console.error("Error calling Gemini API for job recommendations:", error);
        return [];
    }
}