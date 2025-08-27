import React, { useState, useEffect } from 'react';
import { Job, Candidate } from '../types';
import { findMatchingCandidates } from '../services/geminiService';
import { Icon } from './Icon';

interface TalentRediscoveryProps {
    job: Job;
    allCandidates: Candidate[];
    onCandidateClick: (candidateId: string) => void;
    onSourceCandidate: (candidateId: string, jobId: string) => void;
}

export const TalentRediscovery: React.FC<TalentRediscoveryProps> = ({ job, allCandidates, onCandidateClick, onSourceCandidate }) => {
    const [recommendedCandidates, setRecommendedCandidates] = useState<Candidate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        const fetchRecommendations = async () => {
            setIsLoading(true);
            // Exclude candidates already in the pipeline for this job
            const candidatesInPipelineIds = new Set(allCandidates.filter(c => c.jobId === job.id).map(c => c.id));
            const availableCandidates = allCandidates.filter(c => !candidatesInPipelineIds.has(c.id));

            const recommendations = await findMatchingCandidates(job, availableCandidates);
            setRecommendedCandidates(recommendations);
            setIsLoading(false);
        };

        if (job) {
            fetchRecommendations();
        }
    }, [job, allCandidates]);

    const handleSourceClick = (candidateId: string, jobId: string) => {
        onSourceCandidate(candidateId, jobId);
        setRecommendedCandidates(prev => prev.filter(c => c.id !== candidateId));
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-16 text-center text-cool-gray-400">
                <div className="w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="font-semibold">Searching your talent pool...</p>
                <p className="text-sm">Gemini AI is looking for matching candidates.</p>
            </div>
        )
    }

    if (recommendedCandidates.length === 0) {
        return (
             <div className="text-center py-16 bg-cool-gray-900 rounded-lg border border-dashed border-cool-gray-700">
                <Icon type="User" className="mx-auto w-12 h-12 text-cool-gray-600"/>
                <h3 className="mt-2 text-lg font-medium text-cool-gray-200">No matches found</h3>
                <p className="mt-1 text-sm text-cool-gray-500">We couldn't find any suitable past applicants in your talent pool for this role.</p>
            </div>
        )
    }

    return (
        <div className="animate-fade-in max-w-4xl mx-auto">
             <div className="mb-6">
                <h2 className="text-3xl font-bold text-cool-gray-50">Recommended from Talent Pool</h2>
                <p className="mt-1 text-cool-gray-400">AI has identified these past applicants as a potential fit for <span className="font-semibold text-indigo-400">{job.title}</span>.</p>
            </div>
            <div className="space-y-4">
                {recommendedCandidates.map(candidate => (
                    <div 
                        key={candidate.id}
                        className="bg-cool-gray-900 border border-cool-gray-800 rounded-lg p-6 shadow-lg hover:bg-cool-gray-800/50 hover:border-indigo-500 transition-all duration-200"
                    >
                        <div className="flex items-start sm:items-center space-x-4">
                             <img
                                src={candidate.avatarUrl}
                                alt={candidate.name}
                                className="w-12 h-12 rounded-full border-2 border-cool-gray-600"
                            />
                            <div
                                onClick={() => onCandidateClick(candidate.id)}
                                className="flex-1 cursor-pointer min-w-0"
                            >
                                <h3 className="text-lg font-bold text-cool-gray-100">{candidate.name}</h3>
                                <p className="text-sm text-cool-gray-400">{candidate.role} (Applied on {new Date(candidate.applicationDate).toLocaleDateString()})</p>
                                <p className="text-sm text-cool-gray-300 mt-2 italic">
                                    "{candidate.notes}"
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSourceClick(candidate.id, job.id);
                                    }}
                                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-cool-gray-900 transition-all duration-150"
                                >
                                    <Icon type="Plus" className="w-5 h-5"/>
                                    <span>Add to Job</span>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};