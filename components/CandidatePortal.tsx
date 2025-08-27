import React, { useState, useMemo, useEffect } from 'react';
import { Candidate, HiringStage, ApplicationStatus, Job, RecommendedJob, ParsedResume, Offer, OfferStatus } from '../types';
import { Icon } from './Icon';
import { recommendJobsForCandidate, parseResumeWithGemini } from '../services/geminiService';
import { FileUpload } from './FileUpload';


interface CandidatePortalProps {
    allCandidates: Candidate[];
    jobs: Job[];
    offers: { [key: string]: Offer };
    loggedInEmail: string | null;
    setLoggedInEmail: (email: string | null) => void;
    onBackToCareers: () => void;
    onUpdateProfile: (candidateId: string, profileData: Partial<Pick<Candidate, 'name' | 'email' | 'notes'>>) => void;
    onUpdateOfferStatus: (offerId: string, newStatus: OfferStatus.Accepted | OfferStatus.Declined, actorName: string) => void;
}

const getApplicationStatus = (stage: HiringStage): ApplicationStatus => {
    switch (stage) {
        case HiringStage.Applied: return ApplicationStatus.Received;
        case HiringStage.Screening: return ApplicationStatus.InReview;
        case HiringStage.Interview: return ApplicationStatus.Interviewing;
        case HiringStage.Offer: return ApplicationStatus.OfferExtended;
        case HiringStage.Hired: return ApplicationStatus.Hired;
        default: return ApplicationStatus.InReview;
    }
};

const statusStyles: { [key in ApplicationStatus]: { icon: React.ReactNode, color: string } } = {
    [ApplicationStatus.Received]: { icon: <Icon type="Mail" className="w-5 h-5" />, color: "text-blue-500" },
    [ApplicationStatus.InReview]: { icon: <Icon type="User" className="w-5 h-5" />, color: "text-sky-500" },
    [ApplicationStatus.Interviewing]: { icon: <Icon type="Briefcase" className="w-5 h-5" />, color: "text-purple-500" },
    [ApplicationStatus.OfferExtended]: { icon: <Icon type="Sparkles" className="w-5 h-5" />, color: "text-amber-500" },
    [ApplicationStatus.Hired]: { icon: <Icon type="CheckCircle" className="w-5 h-5" />, color: "text-green-500" },
    [ApplicationStatus.NotSelected]: { icon: <Icon type="Close" className="w-5 h-5" />, color: "text-cool-gray-500" },
}

export const CandidatePortal: React.FC<CandidatePortalProps> = ({ allCandidates, jobs, offers, loggedInEmail, setLoggedInEmail, onBackToCareers, onUpdateProfile, onUpdateOfferStatus }) => {
    const [emailInput, setEmailInput] = useState('');
    const [error, setError] = useState('');
    const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJob[]>([]);
    const [isLoadingRecs, setIsLoadingRecs] = useState(false);
    
    const jobsById = useMemo(() => Object.fromEntries(jobs.map(job => [job.id, job])), [jobs]);

    const userApplications = useMemo(() => {
        if (!loggedInEmail) return [];
        return allCandidates
            .filter(c => c.email.toLowerCase() === loggedInEmail.toLowerCase())
            .map(c => ({
                ...c,
                jobTitle: jobsById[c.jobId]?.title || 'Unknown Job',
                status: getApplicationStatus(c.stage)
            }));
    }, [loggedInEmail, allCandidates, jobsById]);

    const primaryCandidate = userApplications.length > 0 ? userApplications[0] : null;

    const myOffer = useMemo(() => {
        if (!primaryCandidate?.offerIds || primaryCandidate.offerIds.length === 0) return null;
        
        const candidateOffers = primaryCandidate.offerIds
            .map(id => offers[id])
            .filter((o): o is Offer => o && o.status !== OfferStatus.Draft); // Candidates can't see draft offers
        
        if (candidateOffers.length === 0) return null;
        
        // Return the most recent offer that they can see
        return candidateOffers.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
    }, [primaryCandidate, offers]);


    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState({ name: '', email: '', notes: '' });
    const [isParsing, setIsParsing] = useState(false);
    const [parsingError, setParsingError] = useState('');

    useEffect(() => {
        const fetchRecommendations = async () => {
            if (loggedInEmail && primaryCandidate) {
                const appliedJobIds = new Set(userApplications.map(app => app.jobId));
                const availableJobs = jobs.filter(job => !appliedJobIds.has(job.id));
                
                if (availableJobs.length > 0) {
                    setIsLoadingRecs(true);
                    const recs = await recommendJobsForCandidate(primaryCandidate, availableJobs);
                    setRecommendedJobs(recs);
                    setIsLoadingRecs(false);
                }
            }
        };
        fetchRecommendations();
    }, [loggedInEmail, primaryCandidate, userApplications, jobs]);
    
    useEffect(() => {
        if (primaryCandidate && !isEditing) {
            setProfileData({
                name: primaryCandidate.name,
                email: primaryCandidate.email,
                notes: primaryCandidate.notes,
            });
        }
    }, [primaryCandidate, isEditing]);

    const handleFileSelect = async (file: File | null) => {
        if (!file) {
            return;
        }
        setIsParsing(true);
        setParsingError('');
        try {
            const parsedData: ParsedResume = await parseResumeWithGemini(file);
            setProfileData({
                name: parsedData.name || profileData.name,
                email: parsedData.email || profileData.email,
                notes: parsedData.summary || 'Could not generate a summary from the resume.',
            });
        } catch (e) {
            console.error(e);
            setParsingError('Failed to parse resume. Please try again.');
        } finally {
            setIsParsing(false);
        }
    };

    const handleSave = () => {
        if (primaryCandidate) {
            onUpdateProfile(primaryCandidate.id, profileData);
            if(profileData.email !== loggedInEmail) {
                setLoggedInEmail(profileData.email);
            }
            setIsEditing(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!emailInput) {
            setError('Please enter your email address.');
            return;
        }
        setError('');
        setLoggedInEmail(emailInput);
    };

    const handleLogout = () => {
        setEmailInput('');
        setLoggedInEmail(null);
        setRecommendedJobs([]);
    }
    
    if (!loggedInEmail) {
        return (
            <div className="max-w-md mx-auto py-12 animate-fade-in">
                <button onClick={onBackToCareers} className="flex items-center gap-2 text-sm text-cool-gray-600 hover:text-cool-gray-900 mb-6">
                    <Icon type="ArrowLeft" className="w-4 h-4"/>
                    Back to all jobs
                </button>
                <div className="bg-white p-8 rounded-lg border border-cool-gray-200 text-center">
                    <Icon type="User" className="w-12 h-12 text-indigo-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-cool-gray-900">Track Your Application</h1>
                    <p className="text-cool-gray-600 mt-2">Enter the email address you used to apply to see your application status.</p>
                    <form onSubmit={handleLogin} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="sr-only">Email Address</label>
                            <input type="email" id="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} required className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-3 text-cool-gray-900 text-center focus:ring-2 focus:ring-indigo-500" placeholder="your.email@example.com" />
                        </div>
                        {error && <p className="text-sm text-red-400">{error}</p>}
                        <button type="submit" className="w-full flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500">
                           Check Status
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
         <div className="max-w-4xl mx-auto py-8 animate-fade-in">
             <div className="flex justify-between items-center mb-8">
                 <div>
                    <h1 className="text-3xl font-bold text-cool-gray-900">Candidate Portal</h1>
                    <p className="text-cool-gray-600 mt-1">Viewing as: <span className="font-semibold text-cool-gray-800">{loggedInEmail}</span></p>
                 </div>
                 <button onClick={handleLogout} className="text-sm text-cool-gray-600 hover:text-cool-gray-900">Check another email</button>
             </div>

             {myOffer && (
                <div className="bg-gradient-to-tr from-amber-100/40 via-white to-indigo-100/40 border border-amber-500/50 rounded-xl shadow-2xl p-6 mb-12">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-amber-600">You've Received an Offer!</h2>
                            <p className="text-cool-gray-700">For the role of <span className="font-semibold">{jobsById[myOffer.jobId]?.title}</span></p>
                        </div>
                        {myOffer.status === OfferStatus.Accepted && <div className="px-3 py-1 text-sm font-semibold rounded-full bg-green-500/10 text-green-500">Accepted</div>}
                        {myOffer.status === OfferStatus.Declined && <div className="px-3 py-1 text-sm font-semibold rounded-full bg-red-500/10 text-red-500">Declined</div>}
                        {myOffer.status === OfferStatus.Sent && <div className="px-3 py-1 text-sm font-semibold rounded-full bg-blue-500/10 text-blue-500">Awaiting Response</div>}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-cool-gray-200">
                        <div className="flex items-center gap-2"><Icon type="Dollar" className="w-5 h-5 text-green-500"/><span className="text-cool-gray-800">${myOffer.salary.toLocaleString()} <span className="text-cool-gray-600 text-xs">Salary</span></span></div>
                        {myOffer.bonus && <div className="flex items-center gap-2"><Icon type="Gift" className="w-5 h-5 text-pink-500"/><span className="text-cool-gray-800">${myOffer.bonus.toLocaleString()} <span className="text-cool-gray-600 text-xs">Bonus</span></span></div>}
                        <div className="flex items-center gap-2"><Icon type="Star" className="w-5 h-5 text-amber-500"/><span className="text-cool-gray-800">{myOffer.equity} <span className="text-cool-gray-600 text-xs">Equity</span></span></div>
                        <div className="flex items-center gap-2"><Icon type="CalendarDays" className="w-5 h-5 text-sky-500"/><span className="text-cool-gray-800">{new Date(myOffer.startDate).toLocaleDateString()} <span className="text-cool-gray-600 text-xs">Start Date</span></span></div>
                    </div>
                    {myOffer.notes && <p className="text-sm text-cool-gray-600 italic mt-4">Notes from the hiring team: "{myOffer.notes}"</p>}
                    
                    {myOffer.status === OfferStatus.Sent && (
                        <div className="flex justify-end gap-4 mt-6">
                            <button onClick={() => primaryCandidate && onUpdateOfferStatus(myOffer.id, OfferStatus.Declined, primaryCandidate.name)} className="px-6 py-2 text-sm font-semibold text-cool-gray-800 bg-cool-gray-200 rounded-md hover:bg-cool-gray-300">Decline Offer</button>
                            <button onClick={() => primaryCandidate && onUpdateOfferStatus(myOffer.id, OfferStatus.Accepted, primaryCandidate.name)} className="px-6 py-2 text-sm font-semibold text-white bg-green-600 rounded-md hover:bg-green-500">Accept Offer</button>
                        </div>
                    )}
                    {(myOffer.status === OfferStatus.Accepted || myOffer.status === OfferStatus.Declined) && myOffer.respondedAt && (
                         <p className="text-sm text-center text-cool-gray-600 mt-4">You responded on {new Date(myOffer.respondedAt).toLocaleDateString()}.</p>
                    )}
                </div>
             )}
             
             {primaryCandidate && (
                <div className="bg-white border border-cool-gray-200 rounded-lg shadow-xl p-6 mb-12">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold text-cool-gray-900">My Profile</h2>
                        {!isEditing ? (
                            <button onClick={() => setIsEditing(true)} className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-cool-gray-700 rounded-md hover:bg-cool-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150">
                                <Icon type="Edit" className="w-4 h-4"/> Edit Profile
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-semibold text-cool-gray-700 rounded-md hover:bg-cool-gray-200">Cancel</button>
                                <button onClick={handleSave} disabled={isParsing} className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-500 disabled:bg-cool-gray-400">Save Changes</button>
                            </div>
                        )}
                    </div>
                    {isEditing ? (
                        <div className="space-y-4 pt-4 border-t border-cool-gray-200">
                             <FileUpload onFileSelect={handleFileSelect} isParsing={isParsing} label="Upload new resume to auto-fill details"/>
                             {parsingError && <p className="text-red-400 text-sm">{parsingError}</p>}
                             <fieldset disabled={isParsing} className="space-y-4">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-cool-gray-600 mb-1">Full Name</label>
                                    <input id="name" name="name" type="text" value={profileData.name} onChange={handleChange} className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-cool-gray-600 mb-1">Email Address</label>
                                    <input id="email" name="email" type="email" value={profileData.email} onChange={handleChange} className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500" />
                                </div>
                                 <div>
                                    <label htmlFor="notes" className="block text-sm font-medium text-cool-gray-600 mb-1">Professional Summary</label>
                                    <textarea id="notes" name="notes" rows={5} value={profileData.notes} onChange={handleChange} className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500" />
                                </div>
                             </fieldset>
                        </div>
                    ) : (
                         <div className="space-y-4 pt-4 border-t border-cool-gray-200">
                            <div><p className="text-sm font-medium text-cool-gray-500">Full Name</p><p className="text-lg text-cool-gray-900">{profileData.name}</p></div>
                             <div><p className="text-sm font-medium text-cool-gray-500">Email Address</p><p className="text-lg text-cool-gray-900">{profileData.email}</p></div>
                             <div><p className="text-sm font-medium text-cool-gray-500">Professional Summary</p><p className="text-cool-gray-700 whitespace-pre-wrap">{profileData.notes}</p></div>
                        </div>
                    )}
                </div>
             )}

            <h2 className="text-2xl font-bold text-cool-gray-900 mb-4">My Applications</h2>
            {userApplications.length > 0 ? (
                 <div className="bg-white border border-cool-gray-200 rounded-lg shadow-xl">
                    <ul role="list" className="divide-y divide-cool-gray-200">
                        {userApplications.map((app) => (
                            <li key={app.id} className="p-6">
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="flex-1"><h2 className="text-xl font-bold text-cool-gray-900">{app.jobTitle}</h2><p className="mt-2 text-cool-gray-600 text-sm">Applied on: {new Date(app.applicationDate).toLocaleDateString()}</p></div>
                                    <div className={`flex-shrink-0 flex items-center gap-3 px-4 py-2 rounded-full bg-cool-gray-100 ${statusStyles[app.status].color}`}>{statusStyles[app.status].icon}<span className="font-semibold text-sm">{app.status}</span></div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : (
                <div className="text-center py-16 bg-cool-gray-100 rounded-lg border border-dashed border-cool-gray-300">
                    <Icon type="FileText" className="mx-auto w-12 h-12 text-cool-gray-400"/><h3 className="mt-2 text-lg font-medium text-cool-gray-800">No applications found</h3><p className="mt-1 text-sm text-cool-gray-500">We couldn't find any applications associated with this email address.</p>
                </div>
            )}

            { (isLoadingRecs || recommendedJobs.length > 0) &&
                <div className="mt-12">
                    <h2 className="text-2xl font-bold text-cool-gray-900 mb-4">Recommended For You</h2>
                    {isLoadingRecs ? <p className="text-cool-gray-600">Finding other jobs for you...</p> : (
                         <div className="space-y-4">
                            {recommendedJobs.map(rec => (
                                <div key={rec.jobId} className="bg-white border border-cool-gray-200 p-4 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-semibold text-cool-gray-900">{rec.jobTitle}</h3>
                                        <span className="text-green-600 font-bold text-sm">{rec.matchScore}% Match</span>
                                    </div>
                                    <p className="text-sm text-cool-gray-600 mt-1">{rec.justification}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            }

             <div className="text-center mt-8">
                <button onClick={onBackToCareers} className="flex items-center justify-center mx-auto gap-2 text-sm text-indigo-600 hover:text-indigo-500 font-semibold"><Icon type="ArrowLeft" className="w-4 h-4"/>Back to Career Listings</button>
            </div>
         </div>
    );
};