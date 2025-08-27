import React, { useState, useCallback, useMemo } from 'react';
import { RecruiterView } from './views/RecruiterView';
import { HiringManagerView } from './views/HiringManagerView';
import { CandidateView } from './views/CandidateView';
import { SuperAdminView } from './views/SuperAdminView';
import { ReferralView } from './views/ReferralView';
import { AgencyView } from './views/AgencyView';
import { LoginView } from './views/LoginView';
import { PersonaHeader } from './components/PersonaHeader';
import { Candidate, HiringStage, BoardData, Job, JobMatch, UserRole, Persona, ApplicationData, Activity, Scorecard, ActivityType, Offer, OfferStatus, Interview } from './types';
import { INITIAL_BOARD_DATA } from './data/initialData';
import { PERSONAS } from './personas';

export const App: React.FC = () => {
    const [boardData, setBoardData] = useState<BoardData>(INITIAL_BOARD_DATA);
    const [users, setUsers] = useState<{ [key: string]: Persona }>(PERSONAS);
    const [activePersona, setActivePersona] = useState<Persona | null>(null);
    const [offerState, setOfferState] = useState<{ isOpen: boolean; candidateId: string | null }>({ isOpen: false, candidateId: null });


    const handlePersonaChange = (personaId: string) => {
        const newPersona = users[personaId];
        if (newPersona) {
            setActivePersona(newPersona);
        }
    };

    const handleLogin = (persona: Persona) => {
        setActivePersona(persona);
    };

    const handleLogout = () => {
        setActivePersona(null);
    };

    const handleAddNewUser = useCallback((userData: Omit<Persona, 'id'>) => {
        const newUserId = userData.name.toLowerCase().replace(/\s+/g, '-');
        const newUser: Persona = {
            id: newUserId,
            ...userData,
        };
        
        setUsers(prevUsers => ({
            ...prevUsers,
            [newUserId]: newUser,
        }));
    }, []);
    
    const logActivity = useCallback((candidateId: string, activity: Omit<Activity, 'id' | 'timestamp'>) => {
        setBoardData(prevData => {
            const newCandidates = { ...prevData.candidates };
            const candidateToUpdate = newCandidates[candidateId];
            if (candidateToUpdate) {
                const newActivity: Activity = {
                    ...activity,
                    id: `activity-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                };
                candidateToUpdate.activityLog = [newActivity, ...(candidateToUpdate.activityLog || [])];
                newCandidates[candidateId] = candidateToUpdate;
            }
            return { ...prevData, candidates: newCandidates };
        });
    }, []);

    const handleAddJob = useCallback((jobData: Partial<Job>) => {
        const newJobId = `job-${Date.now()}`;
        const newJob: Job = { 
            id: newJobId, 
            title: jobData.title || 'Untitled Job', 
            description: jobData.description || '',
            hiringManagerId: jobData.hiringManagerId || null,
            createdAt: new Date().toISOString(),
            isPublished: jobData.isPublished === undefined ? true : jobData.isPublished,
        };

        setBoardData(prevData => ({
            ...prevData,
            jobs: {
                ...prevData.jobs,
                [newJobId]: newJob,
            }
        }));
        return newJobId;
    }, []);
    
    const handleEditJob = useCallback((jobId: string, jobData: Partial<Job>) => {
        setBoardData(prevData => {
            const newJobs = { ...prevData.jobs };
            const jobToUpdate = newJobs[jobId];
            if (jobToUpdate) {
                newJobs[jobId] = { ...jobToUpdate, ...jobData };
            }
            return { ...prevData, jobs: newJobs };
        });
    }, []);
    
    const handleAddCandidate = useCallback((candidateData: ApplicationData, jobId: string, referredBy?: string) => {
        const newCandidateId = `candidate-${Date.now()}`;
        const job = boardData.jobs[jobId];
        
        const newCandidate: Candidate = {
            id: newCandidateId,
            name: candidateData.name,
            role: job?.title || 'Not Specified',
            email: candidateData.email,
            avatarUrl: `https://picsum.photos/seed/${newCandidateId}/100/100`,
            stage: HiringStage.Applied,
            notes: candidateData.resumeSummary,
            jobId: jobId,
            applicationDate: new Date().toISOString(),
            referredBy: referredBy || undefined,
            activityLog: [],
            scorecards: [],
            interviews: [],
            offerIds: [],
        };
        
        setBoardData(prevData => {
            const newData = { ...prevData };
            newData.candidates[newCandidateId] = newCandidate;
            newData.columns.applied.candidateIds.unshift(newCandidateId); // Add to top
            return newData;
        });
        
        const activityType = referredBy ? ActivityType.Referred : ActivityType.Applied;
        const comment = referredBy ? `Referred by ${referredBy}` : `Applied for ${job?.title || 'a job'}.`;
        logActivity(newCandidateId, { type: activityType, user: candidateData.name, comment });

    }, [boardData.jobs, logActivity]);
    
    const handleUpdateCandidateFit = useCallback((candidateId: string, fitScore: number, jobMatchDetails: JobMatch[]) => {
        setBoardData(prevData => {
            const newCandidates = { ...prevData.candidates };
            const candidateToUpdate = newCandidates[candidateId];
            if (candidateToUpdate) {
                newCandidates[candidateId] = {
                    ...candidateToUpdate,
                    fitScore,
                    jobMatchDetails,
                };
            }
            return { ...prevData, candidates: newCandidates };
        });
        logActivity(candidateId, {type: ActivityType.System, user: 'Gemini AI', comment: 'Generated Job Fit Analysis.'});
    }, [logActivity]);
    
    const handleUpdateCandidateNotes = useCallback((candidateId: string, newNotes: string) => {
        setBoardData(prevData => {
            const newCandidates = { ...prevData.candidates };
            const candidateToUpdate = newCandidates[candidateId];
            if (candidateToUpdate) {
                newCandidates[candidateId] = {
                    ...candidateToUpdate,
                    notes: newNotes,
                };
            }
            return { ...prevData, candidates: newCandidates };
        });
        if (activePersona) {
            logActivity(candidateId, {type: ActivityType.System, user: activePersona.name, comment: 'Updated candidate resume summary.'});
        }
    }, [logActivity, activePersona]);

    const handleUpdateCandidateProfile = useCallback((candidateId: string, profileData: Partial<Pick<Candidate, 'name' | 'email' | 'notes'>>) => {
        setBoardData(prevData => {
            const newCandidates = { ...prevData.candidates };
            const candidateToUpdate = newCandidates[candidateId];
            if (candidateToUpdate) {
                const updatedCandidate = {
                    ...candidateToUpdate,
                    ...profileData,
                };
                
                const newActivity: Activity = {
                    id: `activity-${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    type: ActivityType.Note,
                    user: updatedCandidate.name,
                    comment: 'Updated profile information.'
                };

                updatedCandidate.activityLog = [newActivity, ...(updatedCandidate.activityLog || [])];
                newCandidates[candidateId] = updatedCandidate;
                return { ...prevData, candidates: newCandidates };
            }
            return prevData;
        });
    }, []);

    const handleDragEnd = useCallback((candidateId: string, sourceColumnId: HiringStage, destinationColumnId: HiringStage) => {
        if (sourceColumnId === destinationColumnId || !activePersona) return;
        
        let shouldOpenOfferModal = false;

        setBoardData(prevData => {
            const newBoardData = { ...prevData };
            const candidate = { ...newBoardData.candidates[candidateId] };

            // Remove from source
            const sourceColumn = { ...newBoardData.columns[sourceColumnId] };
            sourceColumn.candidateIds = sourceColumn.candidateIds.filter(id => id !== candidateId);
            newBoardData.columns[sourceColumnId] = sourceColumn;

            // Add to destination
            const destinationColumn = { ...newBoardData.columns[destinationColumnId] };
            destinationColumn.candidateIds = [...destinationColumn.candidateIds, candidateId];
            newBoardData.columns[destinationColumnId] = destinationColumn;
            
            // Update candidate stage
            candidate.stage = destinationColumnId;

            // Reset feedback flag on stage change
            if (candidate.hasNewFeedback) {
                candidate.hasNewFeedback = false;
            }
            
            const hasActiveOffer = candidate.offerIds?.some(offerId => {
                const offer = prevData.offers[offerId];
                return offer && (offer.status === OfferStatus.Draft || offer.status === OfferStatus.Sent);
            });

            if (destinationColumnId === HiringStage.Offer && !hasActiveOffer) {
                shouldOpenOfferModal = true;
            }

            newBoardData.candidates[candidateId] = candidate;

            return newBoardData;
        });
        
        const destColumnTitle = boardData.columns[destinationColumnId].title;
        logActivity(candidateId, { type: ActivityType.StageChange, user: activePersona.name, comment: `Moved to ${destColumnTitle}` });
        
        if (shouldOpenOfferModal) {
            setOfferState({ isOpen: true, candidateId: candidateId });
        }

    }, [activePersona, boardData.columns, logActivity]);
    
    const handleAddScorecard = useCallback((candidateId: string, scorecard: Scorecard) => {
        setBoardData(prevData => {
            const newCandidates = { ...prevData.candidates };
            const candidateToUpdate = newCandidates[candidateId];
            if (candidateToUpdate) {
                candidateToUpdate.scorecards = [scorecard, ...(candidateToUpdate.scorecards || [])];
                // Flag for recruiter review.
                candidateToUpdate.hasNewFeedback = true;
                newCandidates[candidateId] = candidateToUpdate;
            }
            return { ...prevData, candidates: newCandidates };
        });
        logActivity(candidateId, {type: ActivityType.Feedback, user: scorecard.interviewer, comment: `Submitted scorecard with recommendation: ${scorecard.recommendation}.`});
    }, [logActivity]);

    const handleScheduleInterview = useCallback((candidateId: string, interviewData: Omit<Interview, 'id'>) => {
        if (!activePersona) return;
        setBoardData(prevData => {
            const newCandidates = { ...prevData.candidates };
            const candidateToUpdate = newCandidates[candidateId];
            if (candidateToUpdate) {
                const newInterview: Interview = {
                    ...interviewData,
                    id: `interview-${Date.now()}`,
                };
                candidateToUpdate.interviews = [newInterview, ...(candidateToUpdate.interviews || [])];
                newCandidates[candidateId] = candidateToUpdate;
            }
            return { ...prevData, candidates: newCandidates };
        });
        
        const interviewers = interviewData.interviewers.join(', ');
        const date = new Date(interviewData.scheduledAt).toLocaleString();
        logActivity(candidateId, {type: ActivityType.InterviewScheduled, user: activePersona.name, comment: `Scheduled interview with ${interviewers} on ${date}.`});
    }, [activePersona, logActivity]);


    const handleSaveOffer = useCallback((offerData: Partial<Offer>, candidateId: string, status: OfferStatus = OfferStatus.Draft) => {
        if (!activePersona) return;
        setBoardData(prevData => {
            const newOffers = { ...prevData.offers };
            const newCandidates = { ...prevData.candidates };
            const candidate = newCandidates[candidateId];
            if (!candidate) return prevData;

            let offerId = offerData.id;
            let newOffer: Offer;
            let comment: string;

            if (offerId && newOffers[offerId]) { // Update existing offer
                newOffer = { ...newOffers[offerId], ...offerData, status };
                comment = status === OfferStatus.Sent ? 'Offer updated and sent to candidate.' : 'Offer draft updated.';
            } else { // Create new offer
                offerId = `offer-${Date.now()}`;
                const job = prevData.jobs[candidate.jobId];
                if (!job) return prevData;

                newOffer = {
                    id: offerId,
                    candidateId: candidateId,
                    jobId: job.id,
                    createdAt: new Date().toISOString(),
                    ...offerData,
                    status: status,
                } as Offer;
                candidate.offerIds = [...candidate.offerIds, offerId];
                comment = status === OfferStatus.Sent ? 'New offer sent to candidate.' : 'New offer details saved as draft.';
            }
            
            if (status === OfferStatus.Sent && !newOffer.sentAt) {
                newOffer.sentAt = new Date().toISOString();
            }

            newOffers[offerId] = newOffer;
            newCandidates[candidateId] = candidate;
            
            logActivity(candidateId, { type: ActivityType.System, user: activePersona.name, comment });
            
            return { ...prevData, offers: newOffers, candidates: newCandidates };
        });
    }, [activePersona, logActivity]);

    const handleUpdateOfferStatus = useCallback((offerId: string, newStatus: OfferStatus.Accepted | OfferStatus.Declined, actorName: string) => {
        setBoardData(prevData => {
            // --- Create mutable copies of data for this update ---
            const newBoardData = {
                ...prevData,
                offers: { ...prevData.offers },
                candidates: { ...prevData.candidates },
                columns: { ...prevData.columns },
            };
    
            const offer = newBoardData.offers[offerId];
            if (!offer) return prevData;
    
            const candidate = newBoardData.candidates[offer.candidateId];
            if (!candidate) return prevData;
    
            // --- Update Offer ---
            const updatedOffer = {
                ...offer,
                status: newStatus,
                respondedAt: new Date().toISOString(),
            };
            newBoardData.offers[offerId] = updatedOffer;
    
            // --- Update Candidate and Activity Log ---
            const candidateToUpdate = { ...candidate };
            candidateToUpdate.activityLog = [...(candidateToUpdate.activityLog || [])];
    
            const comment = newStatus === OfferStatus.Accepted ? 'Offer Accepted.' : 'Offer Declined.';
            const offerStatusActivity: Activity = {
                id: `activity-${Date.now()}-offer`,
                timestamp: new Date().toISOString(),
                type: ActivityType.System,
                user: actorName, // The user who triggered the action
                comment,
            };
            candidateToUpdate.activityLog.unshift(offerStatusActivity);
    
            // --- If Accepted, move candidate to Hired stage ---
            if (newStatus === OfferStatus.Accepted && candidateToUpdate.stage !== HiringStage.Hired) {
                const originalStage = candidateToUpdate.stage;
                
                candidateToUpdate.stage = HiringStage.Hired;
                
                const stageChangeActivity: Activity = {
                    id: `activity-${Date.now()}-stage`,
                    timestamp: new Date().toISOString(),
                    type: ActivityType.StageChange,
                    user: 'System', // This action is automated by the system
                    comment: `Moved from ${prevData.columns[originalStage].title} to Hired`,
                };
                candidateToUpdate.activityLog.unshift(stageChangeActivity);
    
                // Update columns
                const newSourceColumn = { ...newBoardData.columns[originalStage] };
                newSourceColumn.candidateIds = newSourceColumn.candidateIds.filter(id => id !== candidate.id);
                newBoardData.columns[originalStage] = newSourceColumn;
    
                const newHiredColumn = { ...newBoardData.columns[HiringStage.Hired] };
                if (!newHiredColumn.candidateIds.includes(candidate.id)) {
                    newHiredColumn.candidateIds = [...newHiredColumn.candidateIds, candidate.id];
                }
                newBoardData.columns[HiringStage.Hired] = newHiredColumn;
            }
            
            newBoardData.candidates[candidate.id] = candidateToUpdate;
            
            return newBoardData;
        });
    }, []);

    const handleCloseOfferModal = () => {
        setOfferState({ isOpen: false, candidateId: null });
    };

    const handleSourceCandidate = useCallback((candidateId: string, jobId: string) => {
        if (!activePersona) return;
        setBoardData(prevData => {
            const newBoardData = { ...prevData };
            const candidateToUpdate = { ...newBoardData.candidates[candidateId] };
            
            if (!candidateToUpdate) return prevData;

            const oldStage = candidateToUpdate.stage;

            // Remove from the old column in the board if they were in one
            if (oldStage && newBoardData.columns[oldStage]) {
                const sourceColumn = { ...newBoardData.columns[oldStage] };
                sourceColumn.candidateIds = sourceColumn.candidateIds.filter(id => id !== candidateId);
                newBoardData.columns[oldStage] = sourceColumn;
            }

            // Update candidate's job and stage
            candidateToUpdate.jobId = jobId;
            candidateToUpdate.stage = HiringStage.Screening;
            newBoardData.candidates[candidateId] = candidateToUpdate;

            // Add to the 'Screening' column
            const destinationColumn = { ...newBoardData.columns[HiringStage.Screening] };
            if (!destinationColumn.candidateIds.includes(candidateId)) {
                destinationColumn.candidateIds.unshift(candidateId); // Add to top for visibility
            }
            newBoardData.columns[HiringStage.Screening] = destinationColumn;
            
            return newBoardData;
        });
        
        const job = boardData.jobs[jobId];
        const comment = `Sourced from talent pool for "${job?.title || 'a job'}".`;
        logActivity(candidateId, { type: ActivityType.System, user: activePersona.name, comment });
    }, [activePersona, boardData.jobs, logActivity]);

    const renderActiveView = () => {
        if (!activePersona) return null;
        
        const usersList = Object.values(users);
        switch(activePersona.role) {
            case UserRole.Recruiter:
                return <RecruiterView
                    boardData={boardData}
                    users={usersList}
                    onDragEnd={handleDragEnd}
                    onAddCandidate={handleAddCandidate}
                    onAddJob={handleAddJob}
                    onEditJob={handleEditJob}
                    onUpdateCandidateFit={handleUpdateCandidateFit}
                    onUpdateCandidateNotes={handleUpdateCandidateNotes}
                    activePersona={activePersona}
                    onLogActivity={logActivity}
                    onAddScorecard={handleAddScorecard}
                    onScheduleInterview={handleScheduleInterview}
                    onSourceCandidate={handleSourceCandidate}
                    offerState={offerState}
                    onSaveOffer={handleSaveOffer}
                    onCloseOfferModal={handleCloseOfferModal}
                    onUpdateOfferStatus={(offerId, status) => handleUpdateOfferStatus(offerId, status, activePersona.name)}
                />;
            case UserRole.HiringManager:
                return <HiringManagerView
                    boardData={boardData}
                    persona={activePersona}
                    onUpdateCandidateFit={handleUpdateCandidateFit}
                    onLogActivity={logActivity}
                    onAddScorecard={handleAddScorecard}
                    onUpdateOfferStatus={(offerId, status) => handleUpdateOfferStatus(offerId, status, activePersona.name)}
                />;
            case UserRole.Candidate:
                 return <CandidateView 
                    jobs={Object.values(boardData.jobs).filter(j => j.isPublished)}
                    candidates={Object.values(boardData.candidates)}
                    offers={boardData.offers}
                    onApply={handleAddCandidate}
                    onUpdateProfile={handleUpdateCandidateProfile}
                    onUpdateOfferStatus={(offerId, status, actorName) => handleUpdateOfferStatus(offerId, status, actorName)}
                 />;
            case UserRole.Referrer:
                return <ReferralView 
                    persona={activePersona}
                    jobs={Object.values(boardData.jobs).filter(j => j.isPublished)}
                    candidates={Object.values(boardData.candidates)}
                    onAddCandidate={handleAddCandidate}
                />;
            case UserRole.Agency:
                return <AgencyView />;
            case UserRole.Admin:
                return <SuperAdminView users={usersList} onAddNewUser={handleAddNewUser} boardData={boardData} />;
            default:
                return <div className="text-center p-8">Invalid Persona Role</div>;
        }
    }
    
    if (!activePersona) {
        return <LoginView onLogin={handleLogin} personas={users} />;
    }

    return (
        <div className="min-h-screen bg-cool-gray-100 text-cool-gray-900 font-sans flex flex-col">
            <PersonaHeader 
                activePersona={activePersona}
                onPersonaChange={handlePersonaChange}
                users={Object.values(users)}
                onLogout={handleLogout}
            />
            <div className="flex-grow flex flex-col overflow-hidden">
                {renderActiveView()}
            </div>
        </div>
    );
};