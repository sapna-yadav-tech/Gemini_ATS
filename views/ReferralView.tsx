
import React, { useState, useMemo } from 'react';
import { Persona, Job, ApplicationStatus, Candidate, ApplicationData, HiringStage } from '../types';
import { Icon } from '../components/Icon';
import { FileUpload } from '../components/FileUpload';

interface ReferralViewProps {
    persona: Persona;
    jobs: Job[];
    candidates: Candidate[];
    onAddCandidate: (candidateData: ApplicationData, jobId: string, referredBy?: string) => void;
}

type Tab = 'refer' | 'track';

export const ReferralView: React.FC<ReferralViewProps> = ({ persona, jobs, candidates, onAddCandidate }) => {
    const [activeTab, setActiveTab] = useState<Tab>('refer');
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const myReferrals = useMemo(() => {
        return candidates.filter(c => c.referredBy === persona.name).map(c => ({
            ...c,
            jobTitle: jobs.find(j => j.id === c.jobId)?.title || 'Unknown Job',
            status: c.stage === HiringStage.Hired ? ApplicationStatus.Hired : ApplicationStatus.InReview,
        }));
    }, [candidates, persona.name, jobs]);

    const handleRefer = (job: Job) => {
        setSelectedJob(job);
        // Reset form
        setName('');
        setEmail('');
        setNotes('');
        setIsSubmitting(false);
    }
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !notes || !selectedJob) return;
        
        setIsSubmitting(true);
        const applicationData: ApplicationData = { name, email, resumeSummary: notes };
        onAddCandidate(applicationData, selectedJob.id, persona.name);
        
        setTimeout(() => {
            setIsSubmitting(false);
            setSelectedJob(null);
            setActiveTab('track');
        }, 1000);
    }

    if (selectedJob) {
        return (
             <div className="max-w-2xl mx-auto py-8 animate-fade-in">
                <button onClick={() => setSelectedJob(null)} className="flex items-center gap-2 text-sm text-cool-gray-400 hover:text-cool-gray-100 mb-6">
                    <Icon type="ArrowLeft" className="w-4 h-4"/>
                    Back to all jobs
                </button>
                <div className="bg-cool-gray-900 p-8 rounded-lg border border-cool-gray-800">
                    <h1 className="text-3xl font-bold text-cool-gray-50">Refer a Candidate for {selectedJob.title}</h1>
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <p className="text-sm text-cool-gray-400">You're referring as: <span className="font-semibold text-cool-gray-200">{persona.name}</span></p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <label htmlFor="name" className="block text-sm font-medium text-cool-gray-300 mb-1">Candidate's Name</label>
                                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"/>
                            </div>
                             <div>
                                <label htmlFor="email" className="block text-sm font-medium text-cool-gray-300 mb-1">Candidate's Email</label>
                                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"/>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-cool-gray-300 mb-1">Resume / Notes</label>
                             <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={5} required className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100" placeholder="Paste their resume or add notes here..."/>
                        </div>
                        <div className="flex justify-end pt-2">
                             <button type="submit" disabled={isSubmitting} className="flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 disabled:bg-cool-gray-600">
                               {isSubmitting ? 'Submitting...' : 'Submit Referral'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h2 className="text-3xl font-bold text-cool-gray-50">Employee Referral Portal</h2>
                    <p className="mt-1 text-cool-gray-400">Refer talented people and help us grow our team.</p>
                </div>

                <div className="border-b border-cool-gray-800 mb-6">
                    <nav className="-mb-px flex space-x-6">
                        <button onClick={() => setActiveTab('refer')} className={`flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'refer' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-cool-gray-400 hover:text-cool-gray-200'}`}><Icon type="Gift" />Refer a Candidate</button>
                        <button onClick={() => setActiveTab('track')} className={`flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'track' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-cool-gray-400 hover:text-cool-gray-200'}`}><Icon type="Timeline" />Track My Referrals</button>
                    </nav>
                </div>

                {activeTab === 'refer' ? (
                    <div className="bg-cool-gray-900 border border-cool-gray-800 rounded-lg shadow-xl">
                        <ul role="list" className="divide-y divide-cool-gray-800">
                            {jobs.map((job) => (
                                <li key={job.id} className="p-6">
                                    <div className="flex items-center justify-between gap-4">
                                        <div><h3 className="text-lg font-bold text-cool-gray-100">{job.title}</h3><p className="text-sm text-cool-gray-400">{job.description}</p></div>
                                        <button onClick={() => handleRefer(job)} className="flex-shrink-0 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-500">Refer</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                     <div className="bg-cool-gray-900 border border-cool-gray-800 rounded-lg shadow-xl">
                         {myReferrals.length > 0 ? (
                            <ul role="list" className="divide-y divide-cool-gray-800">
                                {myReferrals.map((ref) => (
                                    <li key={ref.id} className="p-6">
                                        <div className="flex items-center justify-between gap-4">
                                            <div><h3 className="text-lg font-bold text-cool-gray-100">{ref.name}</h3><p className="text-sm text-cool-gray-400">Referred for {ref.jobTitle} on {new Date(ref.applicationDate).toLocaleDateString()}</p></div>
                                            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${ref.status === ApplicationStatus.Hired ? 'bg-green-500/10 text-green-400' : 'bg-sky-500/10 text-sky-400'}`}>{ref.status}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                         ) : (
                            <p className="text-center text-cool-gray-500 py-12">You haven't referred any candidates yet.</p>
                         )}
                    </div>
                )}
            </div>
        </div>
    );
};
