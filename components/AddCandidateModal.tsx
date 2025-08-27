import React, { useState } from 'react';
import { Icon } from './Icon';
import { FileUpload } from './FileUpload';
import { Job, ApplicationData, ScrapedProfile, ParsedResume } from '../types';
import { scrapeLinkedInProfile, parseResumeWithGemini } from '../services/geminiService';


interface AddCandidateModalProps {
    onClose: () => void;
    onAddCandidate: (candidateData: ApplicationData, jobId: string) => void;
    jobs: Job[];
}

export const AddCandidateModal: React.FC<AddCandidateModalProps> = ({ onClose, onAddCandidate, jobs }) => {
    const [mode, setMode] = useState<'manual' | 'linkedin'>('manual');
    const [name, setName] = useState('');
    
    const publishedJobs = jobs.filter(j => j.isPublished);
    const [jobId, setJobId] = useState<string | null>(publishedJobs.length > 0 ? publishedJobs[0].id : null);

    const [email, setEmail] = useState('');
    const [notes, setNotes] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');
    
    const [isScraping, setIsScraping] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    
    const [error, setError] = useState('');

    const handleFileSelect = async (file: File | null) => {
        if (!file) {
            return;
        }
        setIsParsing(true);
        setError('');
        try {
            const parsedData: ParsedResume = await parseResumeWithGemini(file);
            setName(parsedData.name || '');
            setEmail(parsedData.email || '');
            setNotes(parsedData.summary || 'Could not generate a summary from the resume.');
        } catch (e) {
            console.error(e);
            setError('Failed to parse resume with AI. Please fill in your details manually.');
        } finally {
            setIsParsing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name && email && notes && jobId) {
            onAddCandidate({ name, email, resumeSummary: notes }, jobId);
            onClose();
        } else {
            setError('Please ensure all fields are filled and a job is selected.');
        }
    };

    const handleScrapeLinkedIn = async () => {
        if (!linkedinUrl) {
            setError('Please enter a LinkedIn profile URL.');
            return;
        }
        setIsScraping(true);
        setError('');
        try {
            const profile: ScrapedProfile = await scrapeLinkedInProfile(linkedinUrl);
            setName(profile.name);
            setEmail(profile.email);
            setNotes(profile.summary);
            setMode('manual'); // Switch back to manual form to review and submit
        } catch (e) {
            console.error(e);
            setError('Failed to scrape LinkedIn profile. Please try again or enter manually.');
        } finally {
            setIsScraping(false);
        }
    };

    const isBusy = isParsing || isScraping;

    return (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-cool-gray-200 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-cool-gray-200 flex-shrink-0">
                    <h2 className="text-xl font-bold text-cool-gray-900">Add New Candidate</h2>
                    <button onClick={onClose} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                <div className="flex-shrink-0 p-2">
                    <div className="flex bg-cool-gray-100 rounded-lg p-1">
                        <button onClick={() => setMode('manual')} className={`flex-1 py-2 text-sm rounded-md transition-colors ${mode === 'manual' ? 'bg-indigo-600 text-white font-semibold' : 'text-cool-gray-600 hover:bg-cool-gray-200'}`}>
                            Manual Entry
                        </button>
                        <button onClick={() => setMode('linkedin')} className={`flex-1 py-2 text-sm rounded-md transition-colors ${mode === 'linkedin' ? 'bg-indigo-600 text-white font-semibold' : 'text-cool-gray-600 hover:bg-cool-gray-200'}`}>
                            Import from LinkedIn
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto">
                    {mode === 'manual' ? (
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <FileUpload 
                                onFileSelect={handleFileSelect} 
                                isParsing={isParsing} 
                                label="Upload Resume (AI-Powered Parsing)"
                            />
                            
                            <fieldset disabled={isParsing} className="space-y-4">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-cool-gray-600 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        id="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100 disabled:text-cool-gray-500"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="job" className="block text-sm font-medium text-cool-gray-600 mb-1">Applying for Job</label>
                                    <select
                                        id="job"
                                        value={jobId || ''}
                                        onChange={(e) => setJobId(e.target.value || null)}
                                        required
                                        className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100"
                                    >
                                        {publishedJobs.length > 0 ? (
                                            publishedJobs.map(job => (
                                                <option key={job.id} value={job.id}>{job.title}</option>
                                            ))
                                        ) : (
                                            <option value="" disabled>No published jobs available</option>
                                        )}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-cool-gray-600 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100 disabled:text-cool-gray-500"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="notes" className="block text-sm font-medium text-cool-gray-600 mb-1">AI Generated Summary (Editable)</label>
                                    <textarea
                                        id="notes"
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={6}
                                        required
                                        className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100 disabled:text-cool-gray-500"
                                        placeholder="Upload a resume to auto-populate or paste text here..."
                                    />
                                </div>
                            </fieldset>
                            {error && <p className="text-red-400 text-sm">{error}</p>}
                            <div className="flex justify-end pt-4">
                                <button
                                    type="submit"
                                    disabled={isBusy}
                                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150 disabled:bg-cool-gray-400 disabled:cursor-not-allowed"
                                >
                                <Icon type="Plus" className="w-5 h-5" />
                                Add Candidate
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="p-6 space-y-4">
                            <div>
                                <label htmlFor="linkedinUrl" className="block text-sm font-medium text-cool-gray-600 mb-1">LinkedIn Profile URL</label>
                                <input
                                    type="url"
                                    id="linkedinUrl"
                                    value={linkedinUrl}
                                    onChange={(e) => setLinkedinUrl(e.target.value)}
                                    required
                                    className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                    placeholder="https://www.linkedin.com/in/..."
                                />
                            </div>
                            {error && <p className="text-red-400 text-sm">{error}</p>}
                            <div className="flex justify-end pt-4">
                                <button
                                    type="button"
                                    onClick={handleScrapeLinkedIn}
                                    disabled={isScraping}
                                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150 disabled:bg-cool-gray-400 disabled:cursor-not-allowed"
                                >
                                    {isScraping ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            <span>Importing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Icon type="Sparkles" className="w-5 h-5" />
                                            <span>Import Profile</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};