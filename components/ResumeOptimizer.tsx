import React from 'react';
import { ResumeAnalysis } from '../types';
import { Icon } from './Icon';

interface ResumeOptimizerProps {
    analysis: ResumeAnalysis;
    onClose: () => void;
}

export const ResumeOptimizer: React.FC<ResumeOptimizerProps> = ({ analysis, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl border border-cool-gray-200 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-cool-gray-200">
                    <div className="flex items-center gap-3">
                        <Icon type="Sparkles" className="w-6 h-6 text-indigo-500" />
                        <h2 className="text-xl font-bold text-cool-gray-900">AI Resume Analysis</h2>
                    </div>
                    <button onClick={onClose} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto space-y-6 bg-cool-gray-50">
                    <div>
                        <h3 className="text-lg font-semibold text-cool-gray-900 mb-2">Missing Keywords</h3>
                        <p className="text-sm text-cool-gray-600 mb-3">Consider adding these keywords from the job description to your resume if they reflect your experience.</p>
                        <div className="flex flex-wrap gap-2">
                            {analysis.missingKeywords.length > 0 ? analysis.missingKeywords.map(kw => (
                                <span key={kw} className="px-3 py-1 bg-red-500/10 text-red-500 text-sm font-medium rounded-full">{kw}</span>
                            )) : <p className="text-sm text-green-600">Great job! It looks like you've covered the key terms.</p>}
                        </div>
                    </div>
                     <div>
                        <h3 className="text-lg font-semibold text-cool-gray-900 mb-2">Actionable Suggestions</h3>
                        <p className="text-sm text-cool-gray-600 mb-3">Here are some tips to make your resume even more impactful for this role.</p>
                        <ul className="space-y-3">
                            {analysis.suggestions.map((sugg, index) => (
                                <li key={index} className="flex items-start gap-3 p-3 bg-cool-gray-100 rounded-lg">
                                    <Icon type="CheckCircle" className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-cool-gray-700 text-sm">{sugg}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className="p-4 bg-cool-gray-100 border-t border-cool-gray-200 text-center">
                    <button onClick={onClose} className="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-500">
                        Got it, thanks!
                    </button>
                </div>
            </div>
        </div>
    );
};