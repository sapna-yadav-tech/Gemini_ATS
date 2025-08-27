import React, { useState, useCallback, useMemo, FC, useEffect } from 'react';
import { Candidate, Job, JobMatch, ActivityType, Activity, Scorecard, Competency, Persona, Offer, OfferStatus, Interview, UserRole } from '../types';
import { Icon } from './Icon';
import { analyzeCandidateFit, CandidateFitAnalysis, parseResumeWithGemini } from '../services/geminiService';
import { ScheduleInterviewModal } from './ScheduleInterviewModal';


interface CandidateModalProps {
    candidate: Candidate;
    job: Job | null;
    offers: Offer[];
    users?: Persona[];
    onClose: () => void;
    onUpdateCandidateFit: (candidateId: string, fitScore: number, jobMatchDetails: JobMatch[]) => void;
    onUpdateCandidateNotes?: (candidateId: string, newNotes: string) => void;
    onLogActivity: (candidateId: string, activity: Omit<Activity, 'id' | 'timestamp'>) => void;
    onAddScorecard: (candidateId: string, scorecard: Scorecard) => void;
    onScheduleInterview?: (candidateId: string, interviewData: Omit<Interview, 'id'>) => void;
    onSaveOffer?: (offerData: Partial<Offer>, candidateId: string, status: OfferStatus) => void;
    onUpdateOfferStatus?: (offerId: string, newStatus: OfferStatus.Accepted | OfferStatus.Declined) => void;
    activePersona: Persona;
}

const LoadingSpinner: React.FC<{text?: string}> = ({text = 'Gemini is thinking...'}) => (
    <div className="flex flex-col justify-center items-center text-center">
        <div className="flex justify-center items-center space-x-2">
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
        </div>
        <span className="text-sm text-cool-gray-500 mt-3">{text}</span>
    </div>
);

type Tab = 'details' | 'activity' | 'interviews' | 'scorecards' | 'offer';

const DetailsTab: FC<Omit<CandidateModalProps, 'onLogActivity' | 'onAddScorecard' | 'onScheduleInterview'| 'onSaveOffer' | 'onUpdateOfferStatus' | 'onClose'> & { onSetActiveTab: (tab: Tab) => void }> = ({ candidate, job, offers, onUpdateCandidateFit, onUpdateCandidateNotes, onSetActiveTab }) => {
    const [fitAnalysis, setFitAnalysis] = useState<CandidateFitAnalysis | null>(
        candidate.fitScore !== undefined && candidate.jobMatchDetails
            ? { overallFitScore: candidate.fitScore, jobMatchBreakdown: candidate.jobMatchDetails }
            : null
    );
    const [isAnalyzingFit, setIsAnalyzingFit] = useState<boolean>(false);
    const [fitAnalysisError, setFitAnalysisError] = useState<string>('');
    const [isUpdatingResume, setIsUpdatingResume] = useState(false);
    const [resumeUpdateError, setResumeUpdateError] = useState('');
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    
    const latestOffer = useMemo(() => {
        if (!offers || offers.length === 0) return null;
        // Sort by creation date, descending
        const sortedOffers = [...offers].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        // Find the most recent offer that isn't declined, or fall back to the absolute most recent one if all are declined.
        return sortedOffers.find(o => o.status !== OfferStatus.Declined) || sortedOffers[0];
    }, [offers]);
    
    const ratingStyles: { [key: string]: { label: string; color: string; } } = {
        Strong: { label: 'Strong', color: 'bg-green-500' },
        Partial: { label: 'Partial', color: 'bg-amber-500' },
        Missing: { label: 'Missing', color: 'bg-red-500' },
    };

    const offerStatusStyles: { [key in OfferStatus]: { text: string; color: string; } } = {
        [OfferStatus.Draft]: { text: 'Draft', color: 'text-cool-gray-600' },
        [OfferStatus.Sent]: { text: 'Sent', color: 'text-blue-500' },
        [OfferStatus.Accepted]: { text: 'Accepted', color: 'text-green-500' },
        [OfferStatus.Declined]: { text: 'Declined', color: 'text-red-500' },
    };

    const handleAnalyzeFit = useCallback(async () => {
        if (!job) {
            setFitAnalysisError("A job must be associated with the candidate to analyze fit.");
            return;
        }
        setIsAnalyzingFit(true);
        setFitAnalysisError('');
        setFitAnalysis(null);
        try {
            const result = await analyzeCandidateFit(candidate.notes, job.title, job.description);
            setFitAnalysis(result);
            onUpdateCandidateFit(candidate.id, result.overallFitScore, result.jobMatchBreakdown);
        } catch(e) {
            setFitAnalysisError('Failed to analyze job fit. Please try again.');
            console.error(e);
        } finally {
            setIsAnalyzingFit(false);
        }
    }, [candidate, job, onUpdateCandidateFit]);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !onUpdateCandidateNotes) {
            return;
        }

        setIsUpdatingResume(true);
        setResumeUpdateError('');
        try {
            const parsedData = await parseResumeWithGemini(file);
            onUpdateCandidateNotes(candidate.id, parsedData.summary);
        } catch(e) {
            setResumeUpdateError('Failed to parse new resume. Please try again.');
            console.error(e);
        } finally {
            setIsUpdatingResume(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleUpdateResumeClick = () => {
        fileInputRef.current?.click();
    };

    const fitScoreColor = useMemo(() => {
        if (!fitAnalysis) return 'text-cool-gray-500';
        if (fitAnalysis.overallFitScore >= 85) return 'text-green-500';
        if (fitAnalysis.overallFitScore >= 60) return 'text-amber-500';
        return 'text-red-500';
    }, [fitAnalysis]);
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-6">
                <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-indigo-500 uppercase tracking-wider">Contact Information</h3>
                    <p className="text-cool-gray-700 flex items-center gap-3">
                        <Icon type="Mail" className="w-5 h-5 text-cool-gray-500" />
                        {candidate.email}
                    </p>
                </div>
                {latestOffer && (
                    <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-indigo-500 uppercase tracking-wider">Latest Offer Status</h3>
                        <div className="bg-white p-4 rounded-lg border border-cool-gray-200 flex justify-between items-center">
                            <div>
                                <p className={`text-lg font-bold ${offerStatusStyles[latestOffer.status].color}`}>{offerStatusStyles[latestOffer.status].text}</p>
                                <p className="text-sm text-cool-gray-700">
                                    Salary: ${latestOffer.salary.toLocaleString()}
                                    {latestOffer.bonus ? ` + $${latestOffer.bonus.toLocaleString()} Bonus` : ''}
                                </p>
                            </div>
                            <button
                                onClick={() => onSetActiveTab('offer')}
                                className="flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold text-cool-gray-800 bg-cool-gray-200 rounded-md hover:bg-cool-gray-300 transition-colors"
                            >
                                View Offer History
                                <Icon type="ExternalLink" className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                )}
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <h3 className="text-sm font-semibold text-indigo-500 uppercase tracking-wider">AI-Generated Resume Summary</h3>
                         {onUpdateCandidateNotes && (
                            <>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    accept=".pdf,.doc,.docx,.txt"
                                    disabled={isUpdatingResume}
                                />
                                <button
                                    onClick={handleUpdateResumeClick}
                                    disabled={isUpdatingResume}
                                    className="flex items-center gap-1.5 text-xs font-semibold text-cool-gray-600 hover:text-cool-gray-900 transition-colors disabled:opacity-50"
                                    title="Upload a new resume to update this summary"
                                >
                                    <Icon type="Upload" className="w-4 h-4" />
                                    {isUpdatingResume ? 'Updating...' : 'Update Resume'}
                                </button>
                            </>
                        )}
                    </div>
                     <div className="bg-white p-4 rounded-lg border border-cool-gray-200 max-h-80 min-h-[120px] flex flex-col justify-center overflow-y-auto">
                        {isUpdatingResume ? (
                            <LoadingSpinner text="Parsing new resume..." />
                        ) : (
                            <p className="text-cool-gray-800 whitespace-pre-wrap text-sm">{candidate.notes || 'No summary available.'}</p>
                        )}
                        {!isUpdatingResume && resumeUpdateError && <p className="text-xs text-red-400 mt-2 text-center">{resumeUpdateError}</p>}
                    </div>
                </div>
            </div>
            <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-indigo-500 uppercase tracking-wider">AI Job Fit Analysis</h3>
                    <button onClick={handleAnalyzeFit} disabled={isAnalyzingFit || !job} className="flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150 disabled:bg-cool-gray-400 disabled:cursor-not-allowed">
                        <Icon type="Sparkles" className="w-4 h-4"/>
                        {isAnalyzingFit ? 'Analyzing...' : (fitAnalysis ? 'Re-analyze' : 'Analyze Fit')}
                    </button>
                </div>
                <div className="bg-white p-4 rounded-lg border border-cool-gray-200 min-h-[300px] flex flex-col justify-center">
                    {isAnalyzingFit && <LoadingSpinner text="Analyzing job fit..." />}
                    {fitAnalysisError && <p className="text-red-500 text-center text-sm">{fitAnalysisError}</p>}
                    {!job && !isAnalyzingFit && !fitAnalysisError && (
                        <p className="text-cool-gray-500 text-sm text-center">No job assigned to this candidate.</p>
                    )}
                    {fitAnalysis && !isAnalyzingFit && (
                         <div className="animate-fade-in">
                            <div className="text-center mb-4">
                                <p className="text-sm text-cool-gray-500">Overall Fit Score</p>
                                <p className={`text-5xl font-bold ${fitScoreColor}`}>{fitAnalysis.overallFitScore}%</p>
                            </div>
                            <div className="space-y-2">
                                {fitAnalysis.jobMatchBreakdown.map((match) => (
                                    <div key={match.skill} title={match.justification} className="flex items-center justify-between text-cool-gray-700 py-1 px-2 rounded hover:bg-cool-gray-100 cursor-help transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className={`w-2.5 h-2.5 rounded-full ${ratingStyles[match.rating]?.color}`}></span>
                                            <span className="text-sm">{match.skill}</span>
                                        </div>
                                        <span className="text-sm font-semibold text-cool-gray-600">{ratingStyles[match.rating]?.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {!isAnalyzingFit && !fitAnalysisError && !fitAnalysis && job && <p className="text-cool-gray-500 text-sm text-center">Click "Analyze Fit" to see an AI-powered breakdown of skills.</p>}
                </div>
            </div>
        </div>
    );
};

const ActivityTab: FC<{candidate: Candidate, onLogActivity: CandidateModalProps['onLogActivity'], activePersona: Persona}> = ({ candidate, onLogActivity, activePersona }) => {
    const [note, setNote] = useState('');
    
    const handleAddNote = (e: React.FormEvent) => {
        e.preventDefault();
        if(!note.trim()) return;
        onLogActivity(candidate.id, {
            type: ActivityType.Note,
            user: activePersona.name,
            comment: note
        });
        setNote('');
    };

    const activityIcons: Record<ActivityType, React.ReactNode> = {
        [ActivityType.StageChange]: <Icon type="Briefcase" className="w-4 h-4 text-purple-500" />,
        [ActivityType.Note]: <Icon type="Edit" className="w-4 h-4 text-sky-500" />,
        [ActivityType.Feedback]: <Icon type="Star" className="w-4 h-4 text-amber-500" />,
        [ActivityType.Applied]: <Icon type="Mail" className="w-4 h-4 text-green-500" />,
        [ActivityType.Referred]: <Icon type="Gift" className="w-4 h-4 text-pink-500" />,
        [ActivityType.System]: <Icon type="Sparkles" className="w-4 h-4 text-indigo-500" />,
        [ActivityType.InterviewScheduled]: <Icon type="VideoCamera" className="w-4 h-4 text-blue-500" />,
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
                <h3 className="text-lg font-semibold text-cool-gray-800 mb-4">Activity Timeline</h3>
                <div className="space-y-6 border-l-2 border-cool-gray-300 ml-3">
                    {candidate.activityLog.map(activity => (
                        <div key={activity.id} className="relative pl-8">
                            <div className="absolute left-0 -translate-x-1/2 top-1 w-6 h-6 bg-cool-gray-200 rounded-full flex items-center justify-center border-2 border-cool-gray-300">
                                {activityIcons[activity.type] || <Icon type="User" className="w-4 h-4 text-cool-gray-500" />}
                            </div>
                            <div className="bg-white rounded-lg p-4 border border-cool-gray-200">
                                <p className="text-cool-gray-700 text-sm">{activity.comment}</p>
                                <div className="text-xs text-cool-gray-500 mt-2 flex items-center justify-between">
                                    <span>By {activity.user}</span>
                                    <span>{new Date(activity.timestamp).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {candidate.activityLog.length === 0 && <p className="pl-8 text-sm text-cool-gray-500">No activity yet.</p>}
                </div>
            </div>
            <div>
                 <h3 className="text-lg font-semibold text-cool-gray-800 mb-4">Add a Note</h3>
                 <form onSubmit={handleAddNote} className="space-y-3">
                     <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={4}
                        placeholder={`Add a note as ${activePersona.name}...`}
                        className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                     />
                     <button type="submit" className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-cool-gray-100">
                        Add Note
                     </button>
                 </form>
            </div>
        </div>
    );
};

const InterviewsTab: FC<{
    candidate: Candidate;
    onScheduleClick: () => void;
}> = ({ candidate, onScheduleClick }) => {
    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-cool-gray-800">Scheduled Interviews</h3>
                <button onClick={onScheduleClick} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500">
                    <Icon type="Plus" className="w-5 h-5" />
                    Schedule Interview
                </button>
            </div>

            <div className="space-y-4">
                {(candidate.interviews || []).map(interview => (
                    <div key={interview.id} className="bg-white p-4 rounded-lg border border-cool-gray-200">
                        <div className="flex justify-between items-start">
                             <div>
                                <p className="font-semibold text-cool-gray-900">
                                    Interview with {interview.interviewers.join(', ')}
                                </p>
                                <p className="text-sm text-cool-gray-600">
                                    {new Date(interview.scheduledAt).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}
                                </p>
                            </div>
                            {interview.meetingLink && (
                                <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                                    <Icon type="VideoCamera" className="w-5 h-5"/> Join Meeting
                                </a>
                            )}
                        </div>
                        {interview.notes && (
                            <div className="mt-3 pt-3 border-t border-cool-gray-200">
                                <p className="text-sm text-cool-gray-700 italic">"{interview.notes}"</p>
                            </div>
                        )}
                    </div>
                ))}
                {(candidate.interviews || []).length === 0 && (
                    <div className="text-center py-16 bg-cool-gray-100 rounded-lg border border-dashed border-cool-gray-300">
                        <Icon type="VideoCamera" className="mx-auto w-12 h-12 text-cool-gray-400"/>
                        <h3 className="mt-2 text-lg font-medium text-cool-gray-800">No interviews scheduled</h3>
                        <p className="mt-1 text-sm text-cool-gray-500">Click the button above to schedule the first interview.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const ScorecardsTab: FC<{candidate: Candidate, onAddScorecard: CandidateModalProps['onAddScorecard'], activePersona: Persona}> = ({ candidate, onAddScorecard, activePersona }) => {
    const [showForm, setShowForm] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [recommendation, setRecommendation] = useState<'Hire' | 'Strong Hire' | 'No Hire'>('Hire');
    const [competencies, setCompetencies] = useState<Competency[]>([
        { name: 'Technical Skills', rating: 3 },
        { name: 'Communication', rating: 3 },
        { name: 'Teamwork', rating: 3 },
    ]);

    const handleCompetencyChange = (index: number, rating: number) => {
        const newCompetencies = [...competencies];
        newCompetencies[index].rating = rating as Competency['rating'];
        setCompetencies(newCompetencies);
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newScorecard: Scorecard = {
            id: `scorecard-${Date.now()}`,
            interviewer: activePersona.name,
            submittedAt: new Date().toISOString(),
            recommendation,
            competencies,
            feedback,
        };
        onAddScorecard(candidate.id, newScorecard);
        setShowForm(false);
        setFeedback('');
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-cool-gray-800">Interview Scorecards</h3>
                <button onClick={() => setShowForm(!showForm)} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500">
                    {showForm ? 'Cancel' : 'Add Feedback'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="bg-cool-gray-50 p-6 rounded-lg border border-cool-gray-200 mb-6 space-y-4 animate-fade-in">
                    <h4 className="text-md font-semibold text-cool-gray-900">New Scorecard from {activePersona.name}</h4>
                    <div>
                        <label className="block text-sm font-medium text-cool-gray-600 mb-2">Overall Recommendation</label>
                        <div className="flex space-x-2">
                            {(['Strong Hire', 'Hire', 'No Hire'] as const).map(rec => (
                                <button type="button" key={rec} onClick={() => setRecommendation(rec)} className={`px-3 py-1 text-sm rounded-full transition-colors ${recommendation === rec ? 'bg-indigo-600 text-white font-semibold' : 'bg-cool-gray-200 hover:bg-cool-gray-300 text-cool-gray-700'}`}>
                                    {rec}
                                </button>
                            ))}
                        </div>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-cool-gray-600 mb-2">Competencies</label>
                        <div className="space-y-3">
                            {competencies.map((comp, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="text-cool-gray-700">{comp.name}</span>
                                    <div className="flex items-center space-x-1">
                                        {[1,2,3,4,5].map(r => (
                                            <button type="button" key={r} onClick={() => handleCompetencyChange(index, r)} className={`w-7 h-7 rounded-full text-xs transition-colors ${comp.rating >= r ? 'bg-amber-400 text-cool-gray-900' : 'bg-cool-gray-200 hover:bg-cool-gray-300 text-cool-gray-700'}`}>
                                                {r}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="feedback" className="block text-sm font-medium text-cool-gray-600 mb-1">Feedback</label>
                        <textarea id="feedback" value={feedback} onChange={(e) => setFeedback(e.target.value)} rows={4} required className="w-full bg-cool-gray-200 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="flex justify-end">
                        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-500">Submit Scorecard</button>
                    </div>
                </form>
            )}

            <div className="space-y-4">
                {candidate.scorecards.map(sc => (
                    <div key={sc.id} className="bg-white p-4 rounded-lg border border-cool-gray-200">
                        <div className="flex justify-between items-center mb-2">
                            <p className="font-semibold text-cool-gray-900">Feedback from {sc.interviewer}</p>
                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${sc.recommendation === 'Strong Hire' || sc.recommendation === 'Hire' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>{sc.recommendation}</span>
                        </div>
                        <p className="text-sm text-cool-gray-700 italic">"{sc.feedback}"</p>
                        <div className="mt-3 pt-3 border-t border-cool-gray-200 flex flex-wrap gap-4">
                             {sc.competencies.map(comp => (
                                <div key={comp.name} className="text-sm">
                                    <span className="text-cool-gray-600">{comp.name}: </span>
                                    <span className="font-semibold text-amber-500">{comp.rating}/5</span>
                                </div>
                             ))}
                        </div>
                    </div>
                ))}
                {candidate.scorecards.length === 0 && !showForm && <p className="text-sm text-cool-gray-500 text-center py-8">No scorecards submitted yet.</p>}
            </div>
        </div>
    );
};

const OfferForm: FC<{
    candidate: Candidate;
    offer: Offer | null;
    onSaveOffer: NonNullable<CandidateModalProps['onSaveOffer']>;
    onUpdateOfferStatus?: NonNullable<CandidateModalProps['onUpdateOfferStatus']>;
    onCancel: () => void;
}> = ({ candidate, offer, onSaveOffer, onUpdateOfferStatus, onCancel }) => {
    const [isSaving, setIsSaving] = useState(false);
    const [salary, setSalary] = useState(offer?.salary || '');
    const [equity, setEquity] = useState(offer?.equity || '');
    const [bonus, setBonus] = useState(offer?.bonus || '');
    const [startDate, setStartDate] = useState(offer?.startDate ? new Date(offer.startDate).toISOString().split('T')[0] : '');
    const [notes, setNotes] = useState(offer?.notes || '');
    
    useEffect(() => {
        setSalary(offer?.salary || '');
        setEquity(offer?.equity || '');
        setBonus(offer?.bonus || '');
        setStartDate(offer?.startDate ? new Date(offer.startDate).toISOString().split('T')[0] : '');
        setNotes(offer?.notes || '');
    }, [offer]);

    const handleSave = (status: OfferStatus) => {
        setIsSaving(true);
        const offerData: Partial<Offer> = {
            id: offer?.id,
            salary: Number(salary),
            equity: String(equity),
            bonus: Number(bonus) || undefined,
            startDate: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
            notes: notes,
        };
        onSaveOffer(offerData, candidate.id, status);
        setTimeout(() => {
            setIsSaving(false);
            if (status !== OfferStatus.Draft) {
                onCancel();
            }
        }, 1000);
    };

    const handleUpdateStatus = (newStatus: OfferStatus.Accepted | OfferStatus.Declined) => {
        if (offer && onUpdateOfferStatus) {
            onUpdateOfferStatus(offer.id, newStatus);
            onCancel();
        }
    }
    
    const isReadOnly = offer && offer.status !== OfferStatus.Draft;
    const isNew = !offer;

    return (
        <form onSubmit={(e) => { e.preventDefault(); handleSave(OfferStatus.Draft); }} className="p-4 bg-white border border-cool-gray-200 rounded-lg animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-cool-gray-800">
                    {isNew ? 'Create New Offer' : (isReadOnly ? 'View Offer Details' : 'Edit Offer Draft')}
                </h3>
                 <button type="button" onClick={onCancel} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                    <Icon type="Close" className="w-5 h-5" />
                </button>
            </div>
            <fieldset disabled={isReadOnly} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="salary" className="block text-sm font-medium text-cool-gray-600 mb-1">Annual Salary ($)</label>
                        <input type="number" id="salary" value={salary} onChange={(e) => setSalary(e.target.value)} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 disabled:bg-cool-gray-200/50" placeholder="e.g. 120000" />
                    </div>
                    <div>
                        <label htmlFor="bonus" className="block text-sm font-medium text-cool-gray-600 mb-1">Signing Bonus ($)</label>
                        <input type="number" id="bonus" value={bonus} onChange={(e) => setBonus(e.target.value)} className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 disabled:bg-cool-gray-200/50" placeholder="e.g. 10000" />
                    </div>
                </div>
                <div>
                    <label htmlFor="equity" className="block text-sm font-medium text-cool-gray-600 mb-1">Equity</label>
                    <input type="text" id="equity" value={equity} onChange={(e) => setEquity(e.target.value)} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 disabled:bg-cool-gray-200/50" placeholder="e.g. 0.1% over 4 years" />
                </div>
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-cool-gray-600 mb-1">Proposed Start Date</label>
                    <input type="date" id="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 disabled:bg-cool-gray-200/50" />
                </div>
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-cool-gray-600 mb-1">Notes / Contingencies</label>
                    <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 disabled:bg-cool-gray-200/50" placeholder="e.g. Offer is contingent upon successful background check." />
                </div>
            </fieldset>
            
            <div className="flex justify-end pt-4 space-x-3">
                {!isReadOnly && (
                    <>
                        <button type="submit" disabled={isSaving} className="px-4 py-2 text-sm font-semibold text-cool-gray-700 rounded-md hover:bg-cool-gray-200 disabled:opacity-50">
                            {isSaving && offer?.status === OfferStatus.Draft ? 'Saving...' : 'Save Draft'}
                        </button>
                        <button type="button" onClick={() => handleSave(OfferStatus.Sent)} disabled={isSaving} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 disabled:bg-cool-gray-400">
                            <Icon type="Mail" className="w-4 h-4"/>
                            {isSaving && offer?.status !== OfferStatus.Draft ? 'Sending...' : (isNew ? 'Send Offer' : 'Send Updated Offer')}
                        </button>
                    </>
                )}
                {offer?.status === OfferStatus.Sent && onUpdateOfferStatus && (
                    <>
                        <button type="button" onClick={() => handleUpdateStatus(OfferStatus.Declined)} className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-md hover:bg-red-500">Mark as Declined</button>
                        <button type="button" onClick={() => handleUpdateStatus(OfferStatus.Accepted)} className="px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-md hover:bg-green-500">Mark as Accepted</button>
                    </>
                )}
            </div>
        </form>
    );
};

const OfferTab: FC<{candidate: Candidate, offers: Offer[], onSaveOffer?: CandidateModalProps['onSaveOffer'], onUpdateOfferStatus?: CandidateModalProps['onUpdateOfferStatus']}> = ({ candidate, offers, onSaveOffer, onUpdateOfferStatus }) => {
    const [selectedOffer, setSelectedOffer] = useState<Offer | {} | null>(null);

    const sortedOffers = useMemo(() => {
        if (!offers) return [];
        return [...offers].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [offers]);
    
    const statusConfig: {[key in OfferStatus]: { text: string; color: string; icon: React.ReactNode }} = {
        [OfferStatus.Draft]: { text: 'Draft', color: 'bg-cool-gray-500/10 text-cool-gray-500 border-cool-gray-200', icon: <Icon type="Edit" className="w-3 h-3"/> },
        [OfferStatus.Sent]: { text: 'Sent', color: 'bg-blue-500/10 text-blue-500 border-blue-200', icon: <Icon type="Mail" className="w-3 h-3"/> },
        [OfferStatus.Accepted]: { text: 'Accepted', color: 'bg-green-500/10 text-green-400 border-green-200', icon: <Icon type="CheckCircle" className="w-3 h-3"/> },
        [OfferStatus.Declined]: { text: 'Declined', color: 'bg-red-500/10 text-red-400 border-red-200', icon: <Icon type="Close" className="w-3 h-3"/> },
    };

    if (!onSaveOffer) {
        return <p className="text-cool-gray-500">You do not have permission to manage offers.</p>;
    }

    return (
        <div>
            {!selectedOffer ? (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-cool-gray-800">Offer History</h3>
                        <button onClick={() => setSelectedOffer({})} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500">
                            <Icon type="Plus" className="w-5 h-5" />
                            Create New Offer
                        </button>
                    </div>
                    <div className="space-y-3">
                        {sortedOffers.map(o => (
                            <div key={o.id} onClick={() => setSelectedOffer(o)} className={`p-4 rounded-lg border hover:border-indigo-500 cursor-pointer transition-colors bg-white ${statusConfig[o.status].color}`}>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold text-cool-gray-900">${o.salary.toLocaleString()} Salary</p>
                                        <p className="text-xs text-cool-gray-600">
                                            Created on {new Date(o.createdAt).toLocaleDateString()}
                                            {o.respondedAt && ` | Responded ${new Date(o.respondedAt).toLocaleDateString()}`}
                                        </p>
                                    </div>
                                    <div className={`flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-full ${statusConfig[o.status].color}`}>
                                        {statusConfig[o.status].icon}
                                        {statusConfig[o.status].text}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {sortedOffers.length === 0 && <p className="text-center text-cool-gray-500 py-8">No offers have been made yet.</p>}
                    </div>
                </div>
            ) : (
                <OfferForm
                    candidate={candidate}
                    offer={'id' in selectedOffer ? selectedOffer : null}
                    onSaveOffer={onSaveOffer}
                    onUpdateOfferStatus={onUpdateOfferStatus}
                    onCancel={() => setSelectedOffer(null)}
                />
            )}
        </div>
    );
};

export const CandidateModal: React.FC<CandidateModalProps> = (props) => {
    const { candidate, onClose, onSaveOffer, onScheduleInterview, users, offers } = props;
    const [activeTab, setActiveTab] = useState<Tab>('details');
    const [isScheduleModalOpen, setScheduleModalOpen] = useState(false);

    const handleScheduleInterview = (interviewData: Omit<Interview, 'id'>) => {
        if (onScheduleInterview) {
            onScheduleInterview(candidate.id, interviewData);
            setScheduleModalOpen(false);
        }
    };
    
    const tabs: {id: Tab, label: string, icon: React.ReactNode, visible: boolean}[] = [
        { id: 'details', label: 'Details & AI Fit', icon: <Icon type="User" className="w-5 h-5"/>, visible: true },
        { id: 'activity', label: 'Activity', icon: <Icon type="Timeline" className="w-5 h-5"/>, visible: true },
        { id: 'interviews', label: 'Interviews', icon: <Icon type="VideoCamera" className="w-5 h-5"/>, visible: !!onScheduleInterview },
        { id: 'scorecards', label: 'Scorecards', icon: <Icon type="Star" className="w-5 h-5"/>, visible: true },
        { id: 'offer', label: 'Offer', icon: <Icon type="FileText" className="w-5 h-5"/>, visible: !!onSaveOffer || (offers && offers.length > 0) },
    ];
    
    return (
        <div className="fixed inset-0 bg-black/30 z-40 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-cool-gray-100 rounded-xl shadow-2xl w-full max-w-4xl border border-cool-gray-300 max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-start p-4 border-b border-cool-gray-200 flex-shrink-0">
                    <div className="flex items-center space-x-4">
                        <img src={candidate.avatarUrl} alt={candidate.name} className="w-12 h-12 rounded-full border-2 border-cool-gray-300" />
                        <div>
                            <h2 className="text-xl font-bold text-cool-gray-900">{candidate.name}</h2>
                            <p className="text-cool-gray-600">{candidate.role}</p>
                            {candidate.referredBy && <p className="text-xs text-amber-500 mt-1">Referred by {candidate.referredBy}</p>}
                        </div>
                    </div>
                    <button onClick={onClose} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                {/* Tabs */}
                <div className="border-b border-cool-gray-200 px-6 flex-shrink-0">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto">
                        {tabs.map(tab => tab.visible && (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-800 hover:border-cool-gray-300'}`}>
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto flex-grow">
                    {activeTab === 'details' && <DetailsTab {...props} onSetActiveTab={setActiveTab} />}
                    {activeTab === 'activity' && <ActivityTab candidate={props.candidate} onLogActivity={props.onLogActivity} activePersona={props.activePersona} />}
                    {activeTab === 'interviews' && <InterviewsTab candidate={candidate} onScheduleClick={() => setScheduleModalOpen(true)} />}
                    {activeTab === 'scorecards' && <ScorecardsTab candidate={props.candidate} onAddScorecard={props.onAddScorecard} activePersona={props.activePersona} />}
                    {activeTab === 'offer' && <OfferTab candidate={props.candidate} offers={props.offers} onSaveOffer={props.onSaveOffer} onUpdateOfferStatus={props.onUpdateOfferStatus} />}
                </div>
                {isScheduleModalOpen && onScheduleInterview && users && (
                    <ScheduleInterviewModal
                        onClose={() => setScheduleModalOpen(false)}
                        onSchedule={handleScheduleInterview}
                        users={users}
                    />
                )}
            </div>
        </div>
    );
};