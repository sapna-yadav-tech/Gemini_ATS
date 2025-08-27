import React, { useMemo } from 'react';
import { BoardData, Job, HiringStage, Persona, Candidate, Interview } from '../types';
import { Icon } from './Icon';

interface HiringManagerDashboardProps {
    boardData: BoardData;
    persona: Persona;
    onSelectJob: (jobId: string) => void;
}

const differenceInDays = (dateIsoString: string): number => {
    const jobDate = new Date(dateIsoString);
    const today = new Date();
    const differenceInTime = today.getTime() - jobDate.getTime();
    return Math.max(0, Math.floor(differenceInTime / (1000 * 3600 * 24)));
};

interface JobSummaryCardProps {
    job: Job;
    stats: {
        totalApplicants: number;
        daysOpen: number;
        pipeline: { stage: string, count: number }[];
    }
    onClick: () => void;
}

const JobSummaryCard: React.FC<JobSummaryCardProps> = ({ job, stats, onClick }) => (
    <div 
        onClick={onClick}
        className="bg-white rounded-lg shadow-lg border border-cool-gray-200 hover:border-indigo-500 hover:shadow-indigo-500/10 transition-all duration-200 cursor-pointer flex flex-col justify-between"
    >
        <div className="p-5">
            <h3 className="font-bold text-lg text-cool-gray-900 truncate">{job.title}</h3>
            <div className="flex items-center text-sm text-cool-gray-600 mt-2 space-x-4">
                 <div className="flex items-center gap-1.5" title="Total Applicants">
                    <Icon type="User" className="w-4 h-4" />
                    <span>{stats.totalApplicants} Applicants</span>
                </div>
                <div className="flex items-center gap-1.5" title="Days Open">
                    <Icon type="CalendarDays" className="w-4 h-4" />
                    <span>{stats.daysOpen} days open</span>
                </div>
            </div>
        </div>
        <div className="bg-cool-gray-100 p-4 mt-2 rounded-b-lg">
             <p className="text-xs font-semibold text-cool-gray-500 uppercase tracking-wider mb-2">Key Pipeline Stages</p>
             <div className="flex justify-between items-center text-center">
                {stats.pipeline.map(p => (
                    <div key={p.stage}>
                        <div className="text-xl font-bold text-cool-gray-900">{p.count}</div>
                        <div className="text-xs text-cool-gray-500">{p.stage}</div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export const HiringManagerDashboard: React.FC<HiringManagerDashboardProps> = ({ boardData, persona, onSelectJob }) => {
    
    const { id: hiringManagerId, name: hiringManagerName } = persona;

    const managerJobs = useMemo(() => {
        return Object.values(boardData.jobs)
            .filter(job => job.hiringManagerId === hiringManagerId)
            .map(job => {
                const candidatesForJob = Object.values(boardData.candidates).filter(c => c.jobId === job.id);
                const stats = {
                    totalApplicants: candidatesForJob.length,
                    daysOpen: differenceInDays(job.createdAt),
                    pipeline: [
                        { stage: 'Applied', count: candidatesForJob.filter(c => c.stage === HiringStage.Applied).length },
                        { stage: 'Interview', count: candidatesForJob.filter(c => c.stage === HiringStage.Interview).length },
                        { stage: 'Offer', count: candidatesForJob.filter(c => c.stage === HiringStage.Offer).length },
                    ]
                };
                return { job, stats };
            });
    }, [boardData, hiringManagerId]);
    
    const upcomingInterviews = useMemo(() => {
        const allInterviews: { interview: Interview; candidate: Candidate; job: Job }[] = [];
        const now = new Date();
        const today = new Date(now.setHours(0, 0, 0, 0));

        Object.values(boardData.candidates).forEach(candidate => {
            if (candidate.interviews) {
                candidate.interviews.forEach(interview => {
                    const scheduledDate = new Date(interview.scheduledAt);
                    if (interview.interviewers.includes(hiringManagerName) && scheduledDate >= today) {
                        const job = boardData.jobs[candidate.jobId];
                        if (job) {
                            allInterviews.push({ interview, candidate, job });
                        }
                    }
                });
            }
        });
        return allInterviews.sort((a, b) => new Date(a.interview.scheduledAt).getTime() - new Date(b.interview.scheduledAt).getTime());
    }, [boardData, hiringManagerName]);

    return (
        <div className="animate-fade-in p-4 sm:p-6 lg:p-8">
            <div className="mb-6">
                <h2 className="text-3xl font-bold text-cool-gray-900">My Open Roles</h2>
                <p className="mt-1 text-cool-gray-600">Here's a quick summary of the roles you are hiring for.</p>
            </div>

            {managerJobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {managerJobs.map(({ job, stats }) => (
                       <JobSummaryCard 
                            key={job.id}
                            job={job}
                            stats={stats}
                            onClick={() => onSelectJob(job.id)}
                       />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-cool-gray-100 rounded-lg border border-dashed border-cool-gray-300">
                    <Icon type="Briefcase" className="mx-auto w-12 h-12 text-cool-gray-400"/>
                    <h3 className="mt-2 text-lg font-medium text-cool-gray-800">No jobs assigned</h3>
                    <p className="mt-1 text-sm text-cool-gray-500">You are not currently listed as the hiring manager for any open roles.</p>
                </div>
            )}
            
            <div className="mt-12">
                <h2 className="text-3xl font-bold text-cool-gray-900 mb-6">My Upcoming Interviews</h2>
                {upcomingInterviews.length > 0 ? (
                    <div className="space-y-4">
                        {upcomingInterviews.map(({ interview, candidate, job }) => (
                            <div key={interview.id} className="bg-white rounded-lg shadow-lg border border-cool-gray-200 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all hover:border-indigo-500/50">
                                <div className="flex items-center gap-4 flex-1">
                                    <img src={candidate.avatarUrl} alt={candidate.name} className="w-12 h-12 rounded-full border-2 border-cool-gray-300" />
                                    <div>
                                        <p className="font-bold text-cool-gray-900">{candidate.name}</p>
                                        <p className="text-sm text-cool-gray-600">For: <span className="text-cool-gray-800 font-medium">{job.title}</span></p>
                                    </div>
                                </div>
                                <div className="flex-1 text-left sm:text-center">
                                    <p className="text-sm font-semibold text-indigo-600 flex items-center gap-2">
                                        <Icon type="CalendarDays" className="w-4 h-4" />
                                        {new Date(interview.scheduledAt).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}
                                    </p>
                                </div>
                                <div className="flex-shrink-0 w-full sm:w-auto">
                                    {interview.meetingLink ? (
                                        <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-2 w-full text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 transition-colors">
                                            <Icon type="VideoCamera" className="w-5 h-5" />
                                            Join Meeting
                                        </a>
                                    ) : (
                                         <div className="flex items-center justify-center gap-2 px-4 py-2 w-full text-sm font-semibold text-cool-gray-500 bg-cool-gray-200 rounded-md">
                                            <Icon type="VideoCamera" className="w-5 h-5" />
                                            No Link
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16 bg-cool-gray-100 rounded-lg border border-dashed border-cool-gray-300">
                        <Icon type="CalendarDays" className="mx-auto w-12 h-12 text-cool-gray-400" />
                        <h3 className="mt-2 text-lg font-medium text-cool-gray-800">No upcoming interviews</h3>
                        <p className="mt-1 text-sm text-cool-gray-500">Your schedule is clear for now.</p>
                    </div>
                )}
            </div>
        </div>
    );
};