import React, { useState, useMemo } from 'react';
import { Job, ApplicationData, ParsedResume, ResumeAnalysis } from '../types';
import { Icon } from './Icon';
import { FileUpload } from './FileUpload';
import { parseResumeWithGemini, analyzeResumeForJob } from '../services/geminiService';
import mammoth from 'mammoth';

interface ApplicationPageProps {
    job: Job;
    onSubmit: (applicationData: ApplicationData, jobId: string) => void;
    onBack: () => void;
    onOptimize: (analysis: ResumeAnalysis) => void;
}

export const ApplicationPage: React.FC<ApplicationPageProps> = ({ job, onSubmit, onBack, onOptimize }) => {
    const [formData, setFormData] = useState({ name: '', email: '' });
    const [resumeSummary, setResumeSummary] = useState('');
    const [isParsing, setIsParsing] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [resumeFile, setResumeFile] = useState<File | null>(null);

    const handleFileSelect = async (file: File | null) => {
        if (!file) {
            setResumeFile(null);
            setResumeSummary('');
            return;
        }
        setResumeFile(file);
        setIsParsing(true);
        setError('');
        try {
            const parsedData: ParsedResume = await parseResumeWithGemini(file);
            setFormData({ name: parsedData.name || '', email: parsedData.email || '' });
            setResumeSummary(parsedData.summary || 'Could not generate a summary from the resume.');
        } catch (e) {
            console.error(e);
            setError('Failed to parse resume with AI. Please fill in your details manually.');
        } finally {
            setIsParsing(false);
        }
    };

    const handleOptimizeResume = async () => {
        if (!resumeFile) {
            setError('Please upload a resume first to analyze it.');
            return;
        }
        setIsOptimizing(true);
        setError('');
        try {
            let resumeText = '';
            const fileType = resumeFile.type;
            const fileName = resumeFile.name.toLowerCase();

            if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
                resumeText = await resumeFile.text();
            } else if (fileType === 'application/msword' || fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
                const arrayBuffer = await resumeFile.arrayBuffer();
                const result = await mammoth.extractRawText({ arrayBuffer });
                resumeText = result.value;
            } else {
                 setError('Resume analysis is not supported for this file type. Please use TXT, DOC, or DOCX.');
                 setIsOptimizing(false);
                 return;
            }
            
            const analysis = await analyzeResumeForJob(resumeText, job.description);
            onOptimize(analysis);

        } catch (e) {
            console.error(e);
            setError('Failed to analyze resume. Please try again.');
        } finally {
            setIsOptimizing(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'resumeSummary') {
            setResumeSummary(value);
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !resumeSummary) {
            setError("Please ensure all fields are filled out.");
            return;
        }
        setIsSubmitting(true);
        const applicationData: ApplicationData = {
            name: formData.name,
            email: formData.email,
            resumeSummary: resumeSummary,
        };
        setTimeout(() => {
            onSubmit(applicationData, job.id);
            setIsSubmitting(false);
        }, 1000);
    };

    const isUnsupportedForOptimization = useMemo(() => {
        if (!resumeFile) return true;
        const supportedMimeTypes = ['text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        const supportedExtensions = ['.txt', '.doc', '.docx'];
        
        const hasSupportedMime = supportedMimeTypes.includes(resumeFile.type);
        const hasSupportedExt = supportedExtensions.some(ext => resumeFile.name.toLowerCase().endsWith(ext));

        return !hasSupportedMime && !hasSupportedExt;
    }, [resumeFile]);

    return (
        <div className="max-w-3xl mx-auto py-8 animate-fade-in">
            <button onClick={onBack} className="flex items-center gap-2 text-sm text-cool-gray-600 hover:text-cool-gray-900 mb-6">
                <Icon type="ArrowLeft" className="w-4 h-4"/>
                Back to all jobs
            </button>
            <div className="bg-white p-8 rounded-lg border border-cool-gray-200">
                <h1 className="text-3xl font-bold text-cool-gray-900">Apply for {job.title}</h1>
                <p className="text-cool-gray-600 mt-2">{job.description}</p>
                <div className="mt-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <FileUpload onFileSelect={handleFileSelect} isParsing={isParsing} />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <label htmlFor="name" className="block text-sm font-medium text-cool-gray-600 mb-1">Full Name</label>
                                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500"/>
                            </div>
                             <div>
                                <label htmlFor="email" className="block text-sm font-medium text-cool-gray-600 mb-1">Email Address</label>
                                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500"/>
                            </div>
                        </div>

                         <div>
                            <label htmlFor="resumeSummary" className="block text-sm font-medium text-cool-gray-600 mb-1">AI Generated Summary (Editable)</label>
                             <textarea id="resumeSummary" name="resumeSummary" value={resumeSummary} onChange={handleChange} rows={5} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500" placeholder="Upload your resume to have AI generate a summary for you..."/>
                        </div>
                        
                        {error && <p className="text-sm text-red-400">{error}</p>}

                        <div className="flex flex-col sm:flex-row justify-between items-center pt-4 gap-4">
                            <button
                                type="button"
                                onClick={handleOptimizeResume}
                                disabled={isOptimizing || !resumeFile || isUnsupportedForOptimization}
                                title={isUnsupportedForOptimization ? "Resume analysis is only available for TXT, DOC, or DOCX files." : "Analyze your resume against the job description"}
                                className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-semibold text-cool-gray-800 bg-cool-gray-200 rounded-md shadow-md hover:bg-cool-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cool-gray-500 focus:ring-offset-white transition-all duration-150 disabled:bg-cool-gray-100 disabled:text-cool-gray-400 disabled:cursor-not-allowed"
                            >
                               <Icon type="Sparkles" className="w-5 h-5"/>
                               {isOptimizing ? 'Analyzing...' : 'Analyze & Optimize Resume'}
                            </button>
                             <button
                                type="submit"
                                disabled={isSubmitting || isParsing || isOptimizing}
                                className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150 disabled:bg-cool-gray-400 disabled:cursor-not-allowed"
                            >
                               {isSubmitting ? 'Submitting...' : 'Submit Application'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};