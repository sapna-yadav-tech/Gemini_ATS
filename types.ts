




export enum HiringStage {
    Applied = 'applied',
    Screening = 'screening',
    Interview = 'interview',
    Offer = 'offer',
    Hired = 'hired',
}

// Simplified status for candidate/referrer view
export enum ApplicationStatus {
    Received = 'Application Received',
    InReview = 'In Review',
    Interviewing = 'Interviewing',
    OfferExtended = 'Offer Extended',
    Hired = 'Hired',
    NotSelected = 'No Longer Considered',
}


export enum UserRole {
    Recruiter = 'recruiter',
    HiringManager = 'hiring_manager',
    Candidate = 'candidate',
    Referrer = 'referrer',
    Agency = 'agency',
    Admin = 'admin',
}

export enum OfferStatus {
    Draft = 'Draft',
    Sent = 'Sent',
    Accepted = 'Accepted',
    Declined = 'Declined',
}

export interface Persona {
    id: string;
    name: string;
    role: UserRole;
    description: string;
}

export interface Job {
    id: string;
    title: string;
    description: string;
    hiringManagerId: string | null;
    createdAt: string; // ISO 8601 date string
    isPublished: boolean;
}

export interface JobMatch {
    skill: string;
    rating: 'Strong' | 'Partial' | 'Missing';
    justification: string;
}

export enum ActivityType {
    StageChange = 'Stage Change',
    Note = 'Note',
    Feedback = 'Feedback',
    Applied = 'Applied',
    Referred = 'Referred',
    System = 'System',
    InterviewScheduled = 'Interview Scheduled',
}

export interface Activity {
    id: string;
    type: ActivityType;
    user: string;
    timestamp: string; // ISO 8601 string
    comment: string;
}

export interface Competency {
    name: string;
    rating: 1 | 2 | 3 | 4 | 5;
}

export interface Scorecard {
    id: string;
    interviewer: string;
    submittedAt: string; // ISO 8601 string
    recommendation: 'Strong Hire' | 'Hire' | 'No Hire';
    competencies: Competency[];
    feedback: string;
}

export interface Offer {
    id: string;
    candidateId: string;
    jobId: string;
    salary: number;
    equity: string; // e.g., "0.1% over 4 years"
    bonus?: number;
    startDate: string; // ISO 8601 date string
    status: OfferStatus;
    notes?: string;
    createdAt: string; // ISO 8601 date string
    sentAt?: string; // ISO 8601 date string
    respondedAt?: string; // ISO 8601 date string
}

export interface Interview {
    id: string;
    scheduledAt: string; // ISO 8601 string for date and time
    interviewers: string[];
    meetingLink?: string;
    notes?: string;
}

export interface Candidate {
    id: string;
    name: string;
    role: string;
    email: string;
    avatarUrl: string;
    stage: HiringStage;
    notes: string; // This will hold the AI-generated resume summary
    jobId: string;
    fitScore?: number;
    jobMatchDetails?: JobMatch[];
    applicationDate: string; // ISO 8601 date string
    referredBy?: string;
    activityLog: Activity[];
    scorecards: Scorecard[];
    interviews?: Interview[];
    hasNewFeedback?: boolean;
    offerIds: string[];
}

export interface Column {
    id: HiringStage;
    title: string;
    candidateIds: string[];
}

export interface BoardData {
    jobs: { [key: string]: Job };
    candidates: { [key: string]: Candidate };
    offers: { [key: string]: Offer };
    columns: { [key: string]: Column };
    columnOrder: HiringStage[];
}

// Data from the new candidate application form
export interface ApplicationData {
    name: string;
    email: string;
    resumeSummary: string;
}

// Data structure for the job description parsing AI service
export interface ParsedJobDescription {
    title: string;
    description: string;
}

// Data structure for the resume parsing AI service
export interface ParsedResume {
    name: string;
    email: string;
    summary: string;
}

// Data structure for LinkedIn profile scraping
export interface ScrapedProfile {
    name: string;
    email: string;
    headline: string;
    summary: string;
}

export interface ResumeAnalysis {
    missingKeywords: string[];
    suggestions: string[];
}

export interface RecommendedJob {
    jobId: string;
    jobTitle: string;
    matchScore: number;
    justification: string;
}

export interface SearchResult {
    candidate: Candidate;
    relevanceScore: number;
    justification: string;
}