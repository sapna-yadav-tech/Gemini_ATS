import React, { useState, useMemo, useCallback } from 'react';
import { KanbanBoard } from '../components/KanbanBoard';
import { CandidateModal } from '../components/CandidateModal';
import { HiringManagerDashboard } from '../components/HiringManagerDashboard';
import { Header } from '../components/Header';
import { BoardData, Candidate, JobMatch, Persona, Activity, Scorecard, Offer, OfferStatus } from '../types';

interface HiringManagerViewProps {
    boardData: BoardData;
    persona: Persona;
    onUpdateCandidateFit: (candidateId: string, fitScore: number, jobMatchDetails: JobMatch[]) => void;
    onLogActivity: (candidateId: string, activity: Omit<Activity, 'id' | 'timestamp'>) => void;
    onAddScorecard: (candidateId: string, scorecard: Scorecard) => void;
    onUpdateOfferStatus: (offerId: string, newStatus: OfferStatus.Accepted | OfferStatus.Declined, actorName: string) => void;
}

export const HiringManagerView: React.FC<HiringManagerViewProps> = ({ boardData, persona, onUpdateCandidateFit, onLogActivity, onAddScorecard, onUpdateOfferStatus }) => {
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [activeJobId, setActiveJobId] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'dashboard' | 'kanban'>('dashboard');

    const handleManagerSelectJob = (jobId: string) => {
        setActiveJobId(jobId);
        setViewMode('kanban');
    };

    const handleBackToDashboard = () => {
        setActiveJobId(null);
        setViewMode('dashboard');
    };

    const openCandidateDetails = useCallback((candidateId: string) => {
        setSelectedCandidate(boardData.candidates[candidateId]);
    }, [boardData.candidates]);

    const closeCandidateDetails = useCallback(() => {
        setSelectedCandidate(null);
    }, []);

    const finalBoardData = useMemo(() => {
        if (activeJobId === null) {
            // Should not happen in this view, but as a fallback
            const emptyColumns = Object.fromEntries(boardData.columnOrder.map(id => [id, {...boardData.columns[id], candidateIds: []}]));
            return { ...boardData, columns: emptyColumns };
        }

        const filteredCandidateIds = new Set<string>(
            Object.values(boardData.candidates)
                .filter(c => c.jobId === activeJobId)
                .map(c => c.id)
        );
        
        const newColumns = JSON.parse(JSON.stringify(boardData.columns));
        Object.values(newColumns).forEach((column: any) => {
            column.candidateIds = column.candidateIds.filter((id: string) => filteredCandidateIds.has(id));
        });

        return {
            ...boardData,
            columns: newColumns,
        };
    }, [boardData, activeJobId]);

    const selectedJobForModal = useMemo(() => {
        if (selectedCandidate?.jobId) {
            return boardData.jobs[selectedCandidate.jobId] || null;
        }
        return null;
    }, [selectedCandidate, boardData.jobs]);
    
    const candidateOffers = useMemo(() => {
        if (!selectedCandidate?.offerIds) return [];
        return selectedCandidate.offerIds.map(id => boardData.offers[id]).filter((o): o is Offer => !!o);
    }, [selectedCandidate, boardData.offers]);

    return (
        <div className="flex flex-col h-full">
            {viewMode === 'kanban' && (
                 <div className="bg-white border-b border-cool-gray-200 flex-shrink-0">
                    <Header
                        activePersona={persona}
                        onBackToDashboard={handleBackToDashboard}
                    />
                </div>
            )}
            <main className="flex-grow overflow-y-auto">
                {viewMode === 'kanban' ? (
                     <div className="p-4 sm:p-6 lg:p-8">
                        <KanbanBoard
                            boardData={finalBoardData}
                            onDragEnd={() => {}} // No drag-and-drop for managers
                            onCandidateClick={openCandidateDetails}
                            isManagerView={true}
                            jobTitle={activeJobId ? boardData.jobs[activeJobId]?.title : undefined}
                        />
                    </div>
                ) : (
                    <HiringManagerDashboard 
                        boardData={boardData}
                        persona={persona}
                        onSelectJob={handleManagerSelectJob}
                    />
                )}
            </main>
            {selectedCandidate && (
                <CandidateModal
                    candidate={selectedCandidate}
                    job={selectedJobForModal}
                    offers={candidateOffers}
                    onClose={closeCandidateDetails}
                    onUpdateCandidateFit={onUpdateCandidateFit}
                    onLogActivity={onLogActivity}
                    onAddScorecard={onAddScorecard}
                    onUpdateOfferStatus={(offerId, status) => onUpdateOfferStatus(offerId, status, persona.name)}
                    activePersona={persona}
                />
            )}
        </div>
    );
};