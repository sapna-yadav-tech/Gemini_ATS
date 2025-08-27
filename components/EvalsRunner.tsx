import React, { useState, useCallback } from 'react';
import { BoardData, Candidate, Job } from '../types';
import { Icon } from './Icon';
import { GoogleGenAI } from "@google/genai";
import { findMatchingCandidates, searchCandidatesWithGemini } from '../services/geminiService';

type EvalStatus = 'idle' | 'running' | 'pass' | 'fail';

interface EvalCase {
    id: string;
    name: string;
    description: string;
    status: EvalStatus;
    message: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || " " });
const model = 'gemini-2.5-flash';

const initialEvals: EvalCase[] = [
    { id: 'candidate-column-consistency', name: 'Candidate-Column Consistency', description: 'Verifies every candidate in a column exists in the main candidate list.', status: 'idle', message: 'Not yet run.' },
    { id: 'candidate-stage-consistency', name: 'Candidate Stage-Column Match', description: "Ensures every candidate's `stage` property matches their column.", status: 'idle', message: 'Not yet run.' },
    { id: 'job-link-integrity', name: 'Job-Candidate Link Integrity', description: 'Checks if every candidate is linked to a valid, existing job.', status: 'idle', message: 'Not yet run.' },
    { id: 'offer-link-integrity', name: 'Offer-Candidate Link Integrity', description: 'Validates all offers are correctly linked to candidates and jobs.', status: 'idle', message: 'Not yet run.' },
    { id: 'api-health-check', name: 'AI Service Health Check', description: "Pings the Gemini API to ensure it's responsive.", status: 'idle', message: 'Not yet run.' },
    { id: 'rediscovery-positive-control', name: 'AI Rediscovery (Positive Control)', description: "Tests if AI can find an obvious match for a job in the talent pool.", status: 'idle', message: 'Not yet run.' },
    { id: 'rediscovery-negative-control', name: 'AI Rediscovery (Negative Control)', description: "Tests if AI correctly rejects candidates that are poor fits for a job.", status: 'idle', message: 'Not yet run.' },
    { id: 'search-keyword-match', name: 'AI Search (Keyword Match)', description: "Tests if AI can find a candidate based on a specific keyword from their resume.", status: 'idle', message: 'Not yet run.' },
    { id: 'search-conceptual-match', name: 'AI Search (Conceptual Match)', description: "Tests if AI can understand a conceptual query and find a relevant candidate.", status: 'idle', message: 'Not yet run.' }
];

const StatusBadge: React.FC<{ status: EvalStatus }> = ({ status }) => {
    const statusConfig = {
        idle: { text: 'Idle', color: 'bg-cool-gray-200 text-cool-gray-700' },
        running: { text: 'Running', color: 'bg-blue-100 text-blue-700 animate-pulse' },
        pass: { text: 'Pass', color: 'bg-green-100 text-green-700' },
        fail: { text: 'Fail', color: 'bg-red-100 text-red-700' },
    };
    const config = statusConfig[status];
    return <span className={`px-3 py-1 text-xs font-semibold rounded-full ${config.color}`}>{config.text}</span>;
};

export const EvalsRunner: React.FC<{ boardData: BoardData }> = ({ boardData }) => {
    const [evals, setEvals] = useState<EvalCase[]>(initialEvals);
    const [isRunningAll, setIsRunningAll] = useState(false);

    const runEval = useCallback(async (evalId: string): Promise<{ status: 'pass' | 'fail'; message: string }> => {
        switch (evalId) {
            case 'candidate-column-consistency': {
                const errors: string[] = [];
                Object.values(boardData.columns).forEach(col => {
                    col.candidateIds.forEach(id => {
                        if (!boardData.candidates[id]) {
                            errors.push(`Column "${col.title}" lists non-existent candidate ID: ${id}`);
                        }
                    });
                });
                return errors.length > 0
                    ? { status: 'fail', message: errors.join('; ') }
                    : { status: 'pass', message: 'All candidate links are valid.' };
            }
            case 'candidate-stage-consistency': {
                const errors: string[] = [];
                 Object.values(boardData.columns).forEach(col => {
                    col.candidateIds.forEach(id => {
                        const candidate = boardData.candidates[id];
                        if (candidate && candidate.stage !== col.id) {
                            errors.push(`Candidate ${candidate.name} is in column "${col.title}" but stage is set to "${candidate.stage}".`);
                        }
                    });
                });
                return errors.length > 0
                    ? { status: 'fail', message: errors.join('; ') }
                    : { status: 'pass', message: 'All candidate stages match their column.' };
            }
            case 'job-link-integrity': {
                const errors: string[] = [];
                Object.values(boardData.candidates).forEach(c => {
                    if (!c.jobId || !boardData.jobs[c.jobId]) {
                        errors.push(`Candidate ${c.name} has an invalid or missing jobId: ${c.jobId}.`);
                    }
                });
                return errors.length > 0
                    ? { status: 'fail', message: errors.join('; ') }
                    : { status: 'pass', message: 'All candidates are linked to valid jobs.' };
            }
            case 'offer-link-integrity': {
                const errors: string[] = [];
                Object.values(boardData.offers).forEach(o => {
                    if (!o.candidateId || !boardData.candidates[o.candidateId]) {
                        errors.push(`Offer ${o.id} has an invalid or missing candidateId: ${o.candidateId}.`);
                    }
                    if (!o.jobId || !boardData.jobs[o.jobId]) {
                        errors.push(`Offer ${o.id} has an invalid or missing jobId: ${o.jobId}.`);
                    }
                });
                return errors.length > 0
                    ? { status: 'fail', message: errors.join('; ') }
                    : { status: 'pass', message: 'All offers are linked to valid candidates and jobs.' };
            }
            case 'api-health-check': {
                try {
                    await ai.models.generateContent({ model, contents: "test" });
                    return { status: 'pass', message: 'Gemini API is responsive.' };
                } catch (e: any) {
                    return { status: 'fail', message: `API call failed: ${e.message}` };
                }
            }
            case 'rediscovery-positive-control': {
                const testJob: Job = { id: 'test-job-fe', title: 'Frontend Engineer', description: 'Experience with React and TypeScript is a must.', hiringManagerId: '', createdAt: '', isPublished: true };
                // Elena Rodriguez is a perfect fit
                const testCandidate = boardData.candidates['candidate-1'];
                if (!testCandidate) return { status: 'fail', message: 'Test candidate-1 not found.' };
                const results = await findMatchingCandidates(testJob, [testCandidate]);
                if (results.length === 1 && results[0].id === 'candidate-1') {
                    return { status: 'pass', message: 'AI correctly identified the strong frontend candidate.' };
                }
                return { status: 'fail', message: 'AI failed to find the obvious frontend candidate match.' };
            }
            case 'rediscovery-negative-control': {
                const testJob: Job = { id: 'test-job-fe', title: 'Frontend Engineer', description: 'Experience with React and TypeScript is a must.', hiringManagerId: '', createdAt: '', isPublished: true };
                // Aisha Khan is a Product Manager, a poor fit
                const testCandidate = boardData.candidates['candidate-3'];
                if (!testCandidate) return { status: 'fail', message: 'Test candidate-3 not found.' };
                const results = await findMatchingCandidates(testJob, [testCandidate]);
                if (results.length === 0) {
                    return { status: 'pass', message: 'AI correctly rejected the non-frontend candidate.' };
                }
                return { status: 'fail', message: 'AI incorrectly matched a non-frontend candidate.' };
            }
            case 'search-keyword-match': {
                // Marcus Holloway has "Kubernetes" in his notes.
                const testCandidate = boardData.candidates['candidate-4'];
                if (!testCandidate) return { status: 'fail', message: 'Test candidate-4 not found.' };
                const results = await searchCandidatesWithGemini("Kubernetes", [testCandidate]);
                 if (results.length === 1 && results[0].candidate.id === 'candidate-4') {
                    return { status: 'pass', message: 'AI search found candidate by keyword "Kubernetes".' };
                }
                return { status: 'fail', message: `AI search failed to find candidate by keyword. Found ${results.length} results.` };
            }
            case 'search-conceptual-match': {
                 // Elena Rodriguez "led a team to rebuild a high-traffic e-commerce checkout flow, resulting in a 15% conversion increase."
                const testCandidate = boardData.candidates['candidate-1'];
                 if (!testCandidate) return { status: 'fail', message: 'Test candidate-1 not found.' };
                const results = await searchCandidatesWithGemini("someone who improves conversion rates", [testCandidate]);
                if (results.length > 0 && results.some(r => r.candidate.id === 'candidate-1')) {
                    return { status: 'pass', message: 'AI search correctly found a candidate based on a conceptual query.' };
                }
                return { status: 'fail', message: `AI search failed to make a conceptual connection. Found ${results.length} results.` };
            }
            default:
                return { status: 'fail', message: 'Unknown eval case.' };
        }
    }, [boardData]);
    
    const handleRunSingle = useCallback(async (evalId: string) => {
        setEvals(prev => prev.map(e => e.id === evalId ? { ...e, status: 'running', message: 'Running...' } : e));
        const result = await runEval(evalId);
        setEvals(prev => prev.map(e => e.id === evalId ? { ...e, ...result } : e));
    }, [runEval]);

    const handleRunAll = useCallback(async () => {
        setIsRunningAll(true);
        setEvals(prev => prev.map(e => ({ ...e, status: 'running', message: 'Queued...' })));

        for (const singleEval of initialEvals) {
            setEvals(prev => prev.map(e => e.id === singleEval.id ? { ...e, status: 'running', message: 'Running...' } : e));
            const result = await runEval(singleEval.id);
            setEvals(prev => prev.map(e => e.id === singleEval.id ? { ...e, ...result } : e));
            await new Promise(resolve => setTimeout(resolve, 100)); // Small delay
        }

        setIsRunningAll(false);
    }, [runEval]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-cool-gray-800">System Evaluation Cases</h3>
                <button
                    onClick={handleRunAll}
                    disabled={isRunningAll}
                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 disabled:bg-cool-gray-400"
                >
                    <Icon type="CommandLine" className="w-5 h-5"/>
                    {isRunningAll ? 'Running All...' : 'Run All Evals'}
                </button>
            </div>
            <div className="bg-white border border-cool-gray-200 rounded-lg shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-cool-gray-200">
                        <thead className="bg-cool-gray-100">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-cool-gray-600 uppercase tracking-wider">Test Case</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-cool-gray-600 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-cool-gray-600 uppercase tracking-wider">Message</th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">Run</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-cool-gray-200">
                            {evals.map((e) => (
                                <tr key={e.id}>
                                    <td className="px-6 py-4 whitespace-normal">
                                        <div className="text-sm font-medium text-cool-gray-900">{e.name}</div>
                                        <div className="text-sm text-cool-gray-500">{e.description}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <StatusBadge status={e.status} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-normal text-sm text-cool-gray-600">
                                        {e.message}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => handleRunSingle(e.id)}
                                            disabled={isRunningAll || e.status === 'running'}
                                            className="text-indigo-600 hover:text-indigo-900 disabled:text-cool-gray-400 disabled:cursor-not-allowed"
                                        >
                                            Run
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};