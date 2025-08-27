import React from 'react';
import { Icon } from './Icon';
import { Job, Persona, UserRole } from '../types';

interface HeaderProps {
    onAddCandidateClick?: () => void;
    onAddJobClick?: () => void;
    onEditJobClick?: () => void;
    jobs?: Job[];
    activeJobId?: string | null;
    onJobChange?: (jobId: string | null) => void;
    activeRecommendation?: string;
    onRecommendationChange?: (recommendation: string) => void;
    activePersona: Persona;
    onBackToDashboard?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
    onAddCandidateClick, 
    onAddJobClick,
    onEditJobClick,
    jobs = [], 
    activeJobId, 
    onJobChange = () => {}, 
    activeRecommendation,
    onRecommendationChange,
    activePersona, 
    onBackToDashboard,
}) => {
    const isRecruiter = activePersona.role === UserRole.Recruiter;

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <div className="flex items-center space-x-4">
                    {isRecruiter && (
                        <>
                            <div className="relative">
                                <select
                                    value={activeJobId === null ? 'all' : activeJobId}
                                    onChange={(e) => onJobChange(e.target.value === 'all' ? null : e.target.value)}
                                    className="appearance-none bg-cool-gray-100 border border-cool-gray-300 rounded-md py-2 pl-3 pr-10 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition"
                                    aria-label="Filter by job"
                                >
                                    <option value="all">All Jobs</option>
                                    {jobs.map(job => (
                                        <option key={job.id} value={job.id}>{job.title}</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-cool-gray-500">
                                    <Icon type="ChevronDown" className="w-4 h-4"/>
                                </div>
                            </div>
                            <div className="relative">
                                <select
                                    value={activeRecommendation}
                                    onChange={(e) => onRecommendationChange?.(e.target.value)}
                                    className="appearance-none bg-cool-gray-100 border border-cool-gray-300 rounded-md py-2 pl-3 pr-10 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition"
                                    aria-label="Filter by recommendation"
                                >
                                    <option value="all">All Recommendations</option>
                                    <option value="yet_to_review">Yet to review</option>
                                    <option value="Strong Hire">Strong Hire</option>
                                    <option value="Hire">Hire</option>
                                    <option value="No Hire">No Hire</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-cool-gray-500">
                                    <Icon type="ChevronDown" className="w-4 h-4"/>
                                </div>
                            </div>
                        </>
                    )}
                    {!isRecruiter && onBackToDashboard && (
                        <button
                            onClick={onBackToDashboard}
                            className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-cool-gray-700 rounded-md hover:bg-cool-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                        >
                            <Icon type="ArrowLeft" className="w-5 h-5" />
                            <span>Back to Dashboard</span>
                        </button>
                    )}
                </div>
                <div className="flex items-center space-x-2">
                    {isRecruiter && onAddJobClick && onAddCandidateClick && (
                        <>
                            {activeJobId && onEditJobClick && (
                                <button
                                    onClick={onEditJobClick}
                                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-cool-gray-700 rounded-md hover:bg-cool-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                                >
                                    <Icon type="Edit" className="w-4 h-4" />
                                    <span>Edit Job</span>
                                </button>
                            )}
                            <button
                                onClick={onAddJobClick}
                                className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-cool-gray-800 bg-cool-gray-200 rounded-md shadow-md hover:bg-cool-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                            >
                                <Icon type="Plus" className="w-5 h-5" />
                                <span>Add Job</span>
                            </button>
                            <button
                                onClick={onAddCandidateClick}
                                className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                            >
                                <Icon type="Plus" className="w-5 h-5" />
                                <span>Add Candidate</span>
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};