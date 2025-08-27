import React, { useMemo } from 'react';
import { Candidate, HiringStage, Offer, OfferStatus } from '../types';
import { Icon } from './Icon';

interface CandidateCardProps {
    candidate: Candidate;
    sourceColumnId: HiringStage;
    onClick: () => void;
    offers: { [key: string]: Offer };
}

export const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, sourceColumnId, onClick, offers }) => {
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData('candidateId', candidate.id);
        e.dataTransfer.setData('sourceColumnId', sourceColumnId);
        e.currentTarget.style.opacity = '0.5';
    };

    const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
        e.currentTarget.style.opacity = '1';
    };

    const latestOffer = useMemo(() => {
        if (!candidate.offerIds || candidate.offerIds.length === 0) {
            return null;
        }
        const candidateOffers = candidate.offerIds
            .map(id => offers[id])
            .filter((o): o is Offer => !!o);

        if (candidateOffers.length === 0) {
            return null;
        }

        // Sort by creation date, descending, to find the most recent one
        return candidateOffers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    }, [candidate.offerIds, offers]);

    const offerConfig = useMemo(() => {
        if (!latestOffer) return null;

        const config: { [key in OfferStatus]?: { 
            text: string; 
            ribbonColor: string;
        } } = {
            [OfferStatus.Draft]: { text: 'Draft', ribbonColor: 'bg-cool-gray-400 text-cool-gray-900' },
            [OfferStatus.Sent]: { text: 'Sent', ribbonColor: 'bg-blue-500' },
            [OfferStatus.Declined]: { text: 'Declined', ribbonColor: 'bg-red-500' },
            [OfferStatus.Accepted]: { text: 'Accepted', ribbonColor: 'bg-green-500' },
        };
        const statusDetails = config[latestOffer.status];
        if (!statusDetails) return null;
        
        return {
            ...statusDetails,
            title: `Offer Status: ${statusDetails.text}`,
        };
    }, [latestOffer]);

    const interviewConfig = useMemo(() => {
        if (candidate.stage !== HiringStage.Interview) {
            return null;
        }

        if (!candidate.interviews || candidate.interviews.length === 0) {
            return null;
        }

        // Sort interviews to find the most recent one (latest scheduled date)
        const sortedInterviews = [...candidate.interviews].sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());
        const latestInterview = sortedInterviews[0];
        const latestInterviewTime = new Date(latestInterview.scheduledAt).getTime();
        const now = new Date().getTime();

        if (latestInterviewTime > now) {
            // Interview is in the future
            return {
                text: 'Scheduled',
                ribbonColor: 'bg-blue-500',
                title: `Interview scheduled for ${new Date(latestInterview.scheduledAt).toLocaleString()}`
            };
        } else {
            // Interview is in the past, check for feedback
            const latestScorecard = candidate.scorecards && candidate.scorecards.length > 0
                ? [...candidate.scorecards].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0]
                : null;

            const hasFeedbackAfterInterview = latestScorecard && new Date(latestScorecard.submittedAt).getTime() > latestInterviewTime;

            if (!hasFeedbackAfterInterview) {
                // No feedback submitted after the interview, so it's past-due
                return {
                    text: 'Past-due',
                    ribbonColor: 'bg-amber-500',
                    title: `Feedback for interview on ${new Date(latestInterview.scheduledAt).toLocaleString()} is past-due`
                };
            }
        }

        // If interview is in the past and has feedback, or other conditions not met, show nothing.
        return null;
    }, [candidate]);

    const fitScoreColor = candidate.fitScore && candidate.fitScore >= 85 ? 'text-green-500' 
        : candidate.fitScore && candidate.fitScore >= 60 ? 'text-amber-500' 
        : 'text-indigo-500';

    const latestScorecard = candidate.hasNewFeedback && candidate.scorecards?.[0];
    
    const recommendationConfig = latestScorecard ? {
        'Strong Hire': { text: 'Strong Hire', icon: 'Star', color: 'text-green-500', bg: 'bg-green-500/10' },
        'Hire': { text: 'Hire', icon: 'Star', color: 'text-sky-500', bg: 'bg-sky-500/10' },
        'No Hire': { text: 'No Hire', icon: 'Star', color: 'text-red-500', bg: 'bg-red-500/10' }
    }[latestScorecard.recommendation] : null;

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onClick={onClick}
            className="relative overflow-hidden bg-white p-4 rounded-lg shadow-md cursor-grab hover:bg-cool-gray-50 transition-all duration-150 border border-cool-gray-200"
        >
            {offerConfig && (
                <div 
                    className={`absolute top-0 left-0 w-24 h-24`}
                    title={offerConfig.title}
                    aria-label={offerConfig.title}
                >
                    <div 
                        className={`absolute transform -rotate-45 ${offerConfig.ribbonColor} text-center text-white font-semibold py-1 left-[-13px] top-[11px] w-[110px] text-sm shadow-md`}
                    >
                        {offerConfig.text}
                    </div>
                </div>
            )}

            {interviewConfig && (
                <div 
                    className={`absolute top-0 left-0 w-24 h-24`}
                    title={interviewConfig.title}
                    aria-label={interviewConfig.title}
                >
                    <div 
                        className={`absolute transform -rotate-45 ${interviewConfig.ribbonColor} text-center text-white font-semibold py-1 left-[-13px] top-[11px] w-[110px] text-sm shadow-md`}
                    >
                        {interviewConfig.text}
                    </div>
                </div>
            )}

            <div className="flex items-start space-x-4">
                <img
                    src={candidate.avatarUrl}
                    alt={candidate.name}
                    className="w-12 h-12 rounded-full border-2 border-cool-gray-300"
                />
                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="font-bold text-cool-gray-900 text-md">{candidate.name}</h4>
                            {candidate.referredBy && (
                                <div title={`Referred by ${candidate.referredBy}`} className="flex items-center gap-1.5 mt-1 text-xs text-amber-500 font-semibold bg-amber-400/10 px-2 py-0.5 rounded-full w-fit">
                                    <Icon type="Gift" className="w-3 h-3" />
                                    <span>Referred</span>
                                </div>
                            )}
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-2">
                            {recommendationConfig && (
                                <div title={`Latest Feedback: ${recommendationConfig.text}`} className={`flex items-center gap-1.5 text-xs font-semibold ${recommendationConfig.color} ${recommendationConfig.bg} px-2 py-0.5 rounded-full`}>
                                    <Icon type={recommendationConfig.icon as 'Star'} className="w-3 h-3" />
                                    <span>{recommendationConfig.text}</span>
                                </div>
                            )}
                            {candidate.fitScore !== undefined && candidate.fitScore !== null && (
                                <div title="AI Job Fit Score" className={`flex items-center gap-1 text-sm font-bold ${fitScoreColor}`}>
                                    <Icon type="Sparkles" className="w-4 h-4" />
                                    <span>{candidate.fitScore}%</span>
                                </div>
                            )}
                        </div>
                    </div>
                    <p className="text-sm text-cool-gray-600 flex items-center gap-1.5 mt-1">
                      <Icon type="Briefcase" className="w-4 h-4 text-cool-gray-500" />
                      {candidate.role}
                    </p>
                </div>
            </div>
        </div>
    );
};