import React, { useState, useMemo, useCallback } from 'react';
import { KanbanBoard } from '../components/KanbanBoard';
import { Header } from '../components/Header';
import { AddCandidateModal } from '../components/AddCandidateModal';
import { AddJobModal } from '../components/AddJobModal';
import { CandidateModal } from '../components/CandidateModal';
import { TalentRediscovery } from '../components/TalentRediscovery';
import { TalentSearch } from '../components/TalentSearch';
import { Icon } from '../components/Icon';
import { OfferLetterModal } from '../components/OfferLetterModal';
import { BoardData, Candidate, HiringStage, Job, JobMatch, ApplicationData, Persona, Activity, Scorecard, Offer, OfferStatus, Interview } from '../types';

interface RecruiterViewProps {
    boardData: BoardData;
    users: Persona[];
    onDragEnd: (candidateId: string, sourceColumnId: HiringStage, destinationColumnId: HiringStage) => void;
    onAddCandidate: (candidateData: ApplicationData, jobId: string) => void;
    onAddJob: (jobData: Partial<Job>) => string;
    onEditJob: (jobId: string, jobData: Partial<Job>) => void;
    onUpdateCandidateFit: (candidateId: string, fitScore: number, jobMatchDetails: JobMatch[]) => void;
    onUpdateCandidateNotes: (candidateId: string, newNotes: string) => void;
    onLogActivity: (candidateId: string, activity: Omit<Activity, 'id' | 'timestamp'>) => void;
    onAddScorecard: (candidateId: string, scorecard: Scorecard) => void;
    onScheduleInterview: (candidateId: string, interviewData: Omit<Interview, 'id'>) => void;
    onSourceCandidate: (candidateId: string, jobId: string) => void;
    activePersona: Persona;
    offerState: { isOpen: boolean; candidateId: string | null };
    onSaveOffer: (offerData: Partial<Offer>, candidateId: string, status: OfferStatus) => void;
    onUpdateOfferStatus: (offerId: string, newStatus: OfferStatus.Accepted | OfferStatus.Declined, actorName: string) => void;
    onCloseOfferModal: () => void;
}

export const RecruiterView: React.FC<RecruiterViewProps> = (props) => {
    const { boardData, users, onDragEnd, onAddCandidate, onAddJob, onEditJob, onUpdateCandidateFit, onUpdateCandidateNotes, onLogActivity, onAddScorecard, onScheduleInterview, onSourceCandidate, activePersona, offerState, onSaveOffer, onCloseOfferModal, onUpdateOfferStatus } = props;

    const [mainTab, setMainTab] = useState<'dashboard' | 'search'>('dashboard');
    const [isAddCandidateModalOpen, setAddCandidateModalOpen] = useState(false);
    const [isJobModalOpen, setJobModalOpen] = useState(false);
    const [jobToEdit, setJobToEdit] = useState<Job | null>(null);
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [activeJobId, setActiveJobId] = useState<string | null>(null);
    const [recommendationFilter, setRecommendationFilter] = useState<string>('all');
    const [activeTab, setActiveTab] = useState<'pipeline' | 'talentPool'>('pipeline');

    const jobs = useMemo(() => Object.values(boardData.jobs), [boardData.jobs]);
    const candidates = useMemo(() => Object.values(boardData.candidates), [boardData.candidates]);

    const handleSaveJob = (jobData: Partial<Job>) => {
        if(jobData.id) { // Editing existing job
            onEditJob(jobData.id, jobData);
        } else { // Adding new job
            const newJobId = onAddJob(jobData);
            setActiveJobId(newJobId);
        }
        setJobModalOpen(false);
        setJobToEdit(null);
    };

    const handleOpenAddJobModal = () => {
        setJobToEdit(null);
        setJobModalOpen(true);
    };

    const handleOpenEditJobModal = () => {
        if (activeJobId) {
            setJobToEdit(boardData.jobs[activeJobId]);
            setJobModalOpen(true);
        }
    };

    const handleAddCandidateInternal = (candidateData: ApplicationData, jobId: string) => {
        onAddCandidate(candidateData, jobId);
        setAddCandidateModalOpen(false);
    };

    const openCandidateDetails = useCallback((candidateId: string) => {
        setSelectedCandidate(boardData.candidates[candidateId]);
    }, [boardData.candidates]);

    const closeCandidateDetails = useCallback(() => {
        setSelectedCandidate(null);
    }, []);

    const finalBoardData = useMemo(() => {
        const noJobFilter = activeJobId === null;
        const noRecFilter = recommendationFilter === 'all';

        if (noJobFilter && noRecFilter) {
            return boardData;
        }

        let candidatesToConsider = Object.values(boardData.candidates); 

        if (!noJobFilter) {
            candidatesToConsider = candidatesToConsider.filter(c => c.jobId === activeJobId);
        }

        if (!noRecFilter) {
            if (recommendationFilter === 'yet_to_review') {
                candidatesToConsider = candidatesToConsider.filter(c => !c.scorecards || c.scorecards.length === 0);
            } else {
                candidatesToConsider = candidatesToConsider.filter(c => {
                    const latestScorecard = c.scorecards?.[0];
                    return latestScorecard?.recommendation === recommendationFilter;
                });
            }
        }

        const filteredCandidateIds = new Set(candidatesToConsider.map(c => c.id));

        const newColumns = JSON.parse(JSON.stringify(boardData.columns));
        Object.values(newColumns).forEach((column: any) => {
            column.candidateIds = column.candidateIds.filter((id: string) => filteredCandidateIds.has(id));
        });
        return { ...boardData, columns: newColumns };
    }, [boardData, activeJobId, recommendationFilter]);

    const selectedJobForModal = useMemo(() => {
        if (selectedCandidate?.jobId) return boardData.jobs[selectedCandidate.jobId] || null;
        return null;
    }, [selectedCandidate, boardData.jobs]);
    
    const activeJob = activeJobId ? boardData.jobs[activeJobId] : null;

    const candidateForOffer = offerState.isOpen && offerState.candidateId ? boardData.candidates[offerState.candidateId] : null;
    const jobForOffer = candidateForOffer ? boardData.jobs[candidateForOffer.jobId] : null;
    
    const existingOfferForModal = useMemo(() => {
        if (!candidateForOffer) return null;
        // Find the most recent draft offer to edit, otherwise it's a new offer.
        const draftOffer = candidateForOffer.offerIds
            .map(id => boardData.offers[id])
            .filter(o => o && o.status === OfferStatus.Draft)
            .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            [0];
        return draftOffer || null;
    }, [candidateForOffer, boardData.offers]);

    const candidateOffers = useMemo(() => {
        if (!selectedCandidate?.offerIds) return [];
        return selectedCandidate.offerIds.map(id => boardData.offers[id]).filter((o): o is Offer => !!o);
    }, [selectedCandidate, boardData.offers]);


    return (
        <div className="flex flex-col h-full">
            <div className="bg-white border-b border-cool-gray-200 flex-shrink-0">
                <nav className="container mx-auto px-4 sm:px-6 lg:px-8 flex space-x-6">
                    <button onClick={() => setMainTab('dashboard')} className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${mainTab === 'dashboard' ? 'border-indigo-500 text-indigo-500' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-900 hover:border-cool-gray-300'}`}>
                        <Icon type="Briefcase" className="w-5 h-5"/> Dashboard
                    </button>
                    <button onClick={() => setMainTab('search')} className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${mainTab === 'search' ? 'border-indigo-500 text-indigo-500' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-900 hover:border-cool-gray-300'}`}>
                        <Icon type="Search" className="w-5 h-5"/> Find Candidates
                    </button>
                </nav>
            </div>
            
            {mainTab === 'dashboard' && (
                <>
                    <div className="bg-white border-b border-cool-gray-200 flex-shrink-0">
                         <Header
                            onAddCandidateClick={() => setAddCandidateModalOpen(true)}
                            onAddJobClick={handleOpenAddJobModal}
                            onEditJobClick={handleOpenEditJobModal}
                            jobs={jobs}
                            activeJobId={activeJobId}
                            onJobChange={setActiveJobId}
                            activePersona={activePersona}
                            activeRecommendation={recommendationFilter}
                            onRecommendationChange={setRecommendationFilter}
                        />
                    </div>
                    {activeJobId && (
                        <div className="border-b border-cool-gray-200 px-8 flex-shrink-0 bg-cool-gray-100">
                            <nav className="-mb-px flex space-x-6">
                                <button onClick={() => setActiveTab('pipeline')} className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'pipeline' ? 'border-indigo-500 text-indigo-500' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-900 hover:border-cool-gray-300'}`}>
                                    <Icon type="Briefcase" className="w-5 h-5"/> Pipeline
                                </button>
                                 <button onClick={() => setActiveTab('talentPool')} className={`flex items-center gap-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'talentPool' ? 'border-indigo-500 text-indigo-500' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-900 hover:border-cool-gray-300'}`}>
                                   <Icon type="Sparkles" className="w-5 h-5"/> AI Recommended Talent
                                </button>
                            </nav>
                        </div>
                    )}
                    <main className="flex-grow overflow-y-auto p-4 sm:p-6 lg:p-8">
                        {activeTab === 'pipeline' || !activeJobId ? (
                            <KanbanBoard
                                boardData={finalBoardData}
                                onDragEnd={onDragEnd}
                                onCandidateClick={openCandidateDetails}
                            />
                        ) : (
                            activeJob && <TalentRediscovery job={activeJob} allCandidates={candidates} onCandidateClick={openCandidateDetails} onSourceCandidate={onSourceCandidate} />
                        )}
                    </main>
                </>
            )}

            {mainTab === 'search' && (
                <TalentSearch
                    allCandidates={candidates}
                    jobs={jobs}
                    onCandidateClick={openCandidateDetails}
                    onSourceCandidate={onSourceCandidate}
                />
            )}

            {isAddCandidateModalOpen && (
                <AddCandidateModal
                    onClose={() => setAddCandidateModalOpen(false)}
                    onAddCandidate={handleAddCandidateInternal}
                    jobs={jobs}
                />
            )}
            {isJobModalOpen && (
                <AddJobModal
                    onClose={() => setJobModalOpen(false)}
                    onSaveJob={handleSaveJob}
                    jobToEdit={jobToEdit}
                    users={users}
                />
            )}
            {offerState.isOpen && candidateForOffer && jobForOffer && (
                <OfferLetterModal
                    candidate={candidateForOffer}
                    job={jobForOffer}
                    existingOffer={existingOfferForModal}
                    onClose={onCloseOfferModal}
                    onSave={onSaveOffer}
                />
            )}
            {selectedCandidate && (
                <CandidateModal
                    candidate={selectedCandidate}
                    job={selectedJobForModal}
                    offers={candidateOffers}
                    onClose={closeCandidateDetails}
                    onUpdateCandidateFit={onUpdateCandidateFit}
                    onUpdateCandidateNotes={onUpdateCandidateNotes}
                    onLogActivity={onLogActivity}
                    onAddScorecard={onAddScorecard}
                    onScheduleInterview={onScheduleInterview}
                    onSaveOffer={onSaveOffer}
                    onUpdateOfferStatus={(offerId, status) => onUpdateOfferStatus(offerId, status, activePersona.name)}
                    activePersona={activePersona}
                    users={users}
                />
            )}
        </div>
    );
};