import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Candidate, Job, SearchResult } from '../types';
import { searchCandidatesWithGemini } from '../services/geminiService';
import { Icon } from './Icon';

interface TalentSearchProps {
    allCandidates: Candidate[];
    jobs: Job[];
    onCandidateClick: (candidateId: string) => void;
    onSourceCandidate: (candidateId: string, jobId: string) => void;
}

const SearchResultCard: React.FC<{ result: SearchResult; onCandidateClick: (id: string) => void; onAddToJob: (id: string) => void; }> = ({ result, onCandidateClick, onAddToJob }) => {
    const { candidate, relevanceScore, justification } = result;

    const scoreColor = relevanceScore >= 85 ? 'text-green-400' 
        : relevanceScore >= 60 ? 'text-amber-400' 
        : 'text-red-400';

    return (
        <div className="bg-cool-gray-900 border border-cool-gray-800 rounded-lg p-4 shadow-lg hover:bg-cool-gray-800/50 hover:border-indigo-500 transition-all duration-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <img src={candidate.avatarUrl} alt={candidate.name} className="w-16 h-16 rounded-full border-2 border-cool-gray-600" />
                <div onClick={() => onCandidateClick(candidate.id)} className="flex-1 cursor-pointer min-w-0">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-cool-gray-100">{candidate.name}</h3>
                        <div className={`flex items-center gap-1.5 font-bold ${scoreColor}`} title="Relevance Score">
                             <Icon type="Sparkles" className="w-4 h-4" />
                            <span>{relevanceScore}%</span>
                        </div>
                    </div>
                    <p className="text-sm text-cool-gray-400">{candidate.role} (Applied on {new Date(candidate.applicationDate).toLocaleDateString()})</p>
                    <div className="mt-3 bg-cool-gray-800/60 p-3 rounded-md">
                        <p className="text-sm text-amber-300 font-semibold mb-1">AI Justification:</p>
                        <p className="text-sm text-cool-gray-300 italic">"{justification}"</p>
                    </div>
                </div>
                <div className="flex-shrink-0 self-center sm:self-auto">
                    <button onClick={() => onAddToJob(candidate.id)} className="flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500">
                        <Icon type="Plus" className="w-4 h-4"/> Add to Job
                    </button>
                </div>
            </div>
        </div>
    );
};

export const TalentSearch: React.FC<TalentSearchProps> = ({ allCandidates, jobs, onCandidateClick, onSourceCandidate }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [error, setError] = useState('');
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleSearch = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) {
            setResults([]);
            setSearched(true);
            return;
        }
        setIsLoading(true);
        setSearched(true);
        setError('');
        try {
            const searchResults = await searchCandidatesWithGemini(query, allCandidates);
            setResults(searchResults);
        } catch (err) {
            setError('An error occurred while searching. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [query, allCandidates]);

    const handleSource = (candidateId: string, jobId: string) => {
        onSourceCandidate(candidateId, jobId);
        setResults(prev => prev.filter(r => r.candidate.id !== candidateId));
        setActiveDropdown(null);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <main className="flex-grow overflow-y-auto p-4 sm:p-6 lg:p-8 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-cool-gray-50">Find Candidates</h1>
                    <p className="mt-1 text-cool-gray-400">Use AI-powered search to find the perfect candidate from your talent pool.</p>
                </div>

                <form onSubmit={handleSearch} className="flex gap-2 mb-8">
                    <div className="relative flex-grow">
                        <Icon type="Search" className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-cool-gray-500" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search for skills, experience, names, e.g., 'React developer with payments experience'"
                            className="w-full bg-cool-gray-900 border border-cool-gray-700 rounded-md py-3 pl-10 pr-4 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />
                    </div>
                    <button type="submit" disabled={isLoading} className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 disabled:bg-cool-gray-600">
                        {isLoading ? 'Searching...' : 'Search'}
                    </button>
                </form>

                {isLoading && (
                    <div className="flex flex-col items-center justify-center p-16 text-center text-cool-gray-400">
                        <div className="w-8 h-8 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="font-semibold">Searching your talent pool...</p>
                    </div>
                )}
                
                {!isLoading && searched && results.length === 0 && (
                    <div className="text-center py-16 bg-cool-gray-900 rounded-lg border border-dashed border-cool-gray-700">
                        <Icon type="User" className="mx-auto w-12 h-12 text-cool-gray-600"/>
                        <h3 className="mt-2 text-lg font-medium text-cool-gray-200">No results found</h3>
                        <p className="mt-1 text-sm text-cool-gray-500">Try a different search term to find candidates in your talent pool.</p>
                    </div>
                )}

                {!isLoading && results.length > 0 && (
                    <div className="space-y-4">
                        {results.map(result => (
                            <div key={result.candidate.id} className="relative">
                                <SearchResultCard
                                    result={result}
                                    onCandidateClick={onCandidateClick}
                                    onAddToJob={() => setActiveDropdown(activeDropdown === result.candidate.id ? null : result.candidate.id)}
                                />
                                {activeDropdown === result.candidate.id && (
                                    <div ref={dropdownRef} className="absolute top-full right-0 mt-1 w-64 bg-cool-gray-800 border border-cool-gray-700 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                                        <div className="p-2 font-semibold text-xs text-cool-gray-400">Add to job...</div>
                                        <ul className="divide-y divide-cool-gray-700">
                                            {jobs.filter(j=>j.isPublished).map(job => (
                                                <li key={job.id}>
                                                    <button onClick={() => handleSource(result.candidate.id, job.id)} className="w-full text-left px-3 py-2 text-sm text-cool-gray-200 hover:bg-indigo-600">
                                                        {job.title}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
                
                {!isLoading && !searched && (
                    <div className="text-center py-16 bg-cool-gray-900/50 rounded-lg">
                        <Icon type="Search" className="mx-auto w-12 h-12 text-cool-gray-600"/>
                        <p className="mt-4 text-sm text-cool-gray-500">Enter a query above to start searching.</p>
                    </div>
                )}

            </div>
        </main>
    );
};