import React, { useState } from 'react';
import { Job, Candidate, ApplicationData, ResumeAnalysis, ParsedResume, Offer, OfferStatus } from '../types';
import { CareersPage } from '../components/CareersPage';
import { ApplicationPage } from '../components/ApplicationPage';
import { CandidatePortal } from '../components/CandidatePortal';
import { ResumeOptimizer } from '../components/ResumeOptimizer';

type CandidateSubView = 'careers' | 'application' | 'portal';

interface CandidateViewProps {
    jobs: Job[];
    candidates: Candidate[];
    offers: { [key: string]: Offer };
    onApply: (applicationData: ApplicationData, jobId: string) => void;
    onUpdateProfile: (candidateId: string, profileData: Partial<Pick<Candidate, 'name' | 'email' | 'notes'>>) => void;
    onUpdateOfferStatus: (offerId: string, newStatus: OfferStatus.Accepted | OfferStatus.Declined, actorName: string) => void;
}

export const CandidateView: React.FC<CandidateViewProps> = ({ jobs, candidates, offers, onApply, onUpdateProfile, onUpdateOfferStatus }) => {
    const [view, setView] = useState<CandidateSubView>('careers');
    const [selectedJob, setSelectedJob] = useState<Job | null>(null);
    const [loggedInEmail, setLoggedInEmail] = useState<string | null>(null);

    const [optimizerResult, setOptimizerResult] = useState<ResumeAnalysis | null>(null);
    const [isOptimizing, setIsOptimizing] = useState(false);

    const handleShowOptimizer = (analysis: ResumeAnalysis) => {
        setOptimizerResult(analysis);
        setIsOptimizing(true);
    };

    const handleCloseOptimizer = () => {
        setOptimizerResult(null);
        setIsOptimizing(false);
    };

    const handleApplyClick = (job: Job) => {
        setSelectedJob(job);
        setView('application');
    };

    const handleShowPortal = () => {
        setView('portal');
    };
    
    const handleShowCareers = () => {
        setSelectedJob(null);
        setView('careers');
    }

    const handleApplicationSubmit = (applicationData: ApplicationData, jobId: string) => {
        onApply(applicationData, jobId);
        setLoggedInEmail(applicationData.email); 
        setView('portal');
    };

    const renderContent = () => {
        switch (view) {
            case 'application':
                return selectedJob ? (
                    <ApplicationPage 
                        job={selectedJob} 
                        onSubmit={handleApplicationSubmit}
                        onBack={handleShowCareers}
                        onOptimize={handleShowOptimizer}
                    />
                ) : null;
            case 'portal':
                return (
                    <CandidatePortal 
                        allCandidates={candidates}
                        jobs={jobs}
                        offers={offers}
                        loggedInEmail={loggedInEmail}
                        setLoggedInEmail={setLoggedInEmail}
                        onBackToCareers={handleShowCareers}
                        onUpdateProfile={onUpdateProfile}
                        onUpdateOfferStatus={onUpdateOfferStatus}
                    />
                );
            case 'careers':
            default:
                return (
                    <CareersPage 
                        jobs={jobs} 
                        onApplyClick={handleApplyClick}
                        onTrackApplicationClick={handleShowPortal}
                    />
                );
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:p-8 relative bg-cool-gray-100">
            {renderContent()}
            {isOptimizing && optimizerResult && (
                <ResumeOptimizer 
                    analysis={optimizerResult}
                    onClose={handleCloseOptimizer}
                />
            )}
        </div>
    );
};