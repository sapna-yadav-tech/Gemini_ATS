import React from 'react';
import { Job } from '../types';
import { Icon } from './Icon';

interface CareersPageProps {
    jobs: Job[];
    onApplyClick: (job: Job) => void;
    onTrackApplicationClick: () => void;
}

export const CareersPage: React.FC<CareersPageProps> = ({ jobs, onApplyClick, onTrackApplicationClick }) => {
    return (
        <div className="animate-fade-in py-8">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-cool-gray-900 tracking-tight sm:text-5xl">Find Your Next Opportunity</h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-cool-gray-600">
                    We're building the future. Join our team of innovators and creators.
                </p>
                <button 
                    onClick={onTrackApplicationClick}
                    className="mt-6 text-indigo-600 hover:text-indigo-500 font-semibold text-sm"
                >
                    Already applied? Track your application here &rarr;
                </button>
            </div>

            <div className="max-w-4xl mx-auto">
                {jobs.length > 0 ? (
                    <div className="bg-white border border-cool-gray-200 rounded-lg shadow-xl">
                        <ul role="list" className="divide-y divide-cool-gray-200">
                            {jobs.map((job) => (
                                <li key={job.id} className="p-6 hover:bg-cool-gray-50 transition-colors duration-200">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <h2 className="text-xl font-bold text-cool-gray-900">
                                                {job.title}
                                            </h2>
                                            <p className="mt-2 text-cool-gray-600 text-sm leading-6">
                                                {job.description}
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <button
                                                onClick={() => onApplyClick(job)}
                                                className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                                            >
                                                Apply Now
                                                <Icon type="ExternalLink" className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                     <div className="text-center py-16 bg-cool-gray-100 rounded-lg border border-dashed border-cool-gray-300">
                        <Icon type="Briefcase" className="mx-auto w-12 h-12 text-cool-gray-400"/>
                        <h3 className="mt-2 text-lg font-medium text-cool-gray-800">No open positions</h3>
                        <p className="mt-1 text-sm text-cool-gray-500">We are not currently hiring, but please check back soon!</p>
                    </div>
                )}
            </div>
        </div>
    );
};