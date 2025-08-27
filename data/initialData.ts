

import { BoardData, HiringStage, ActivityType, OfferStatus } from '../types';

const today = new Date();
const daysAgo = (days: number) => new Date(today.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

export const INITIAL_BOARD_DATA: BoardData = {
    jobs: {
        'job-1': { 
            id: 'job-1', 
            title: 'Senior Frontend Engineer', 
            description: 'Build amazing user experiences with React and Next.js. We are looking for an expert in modern frontend technologies, design systems, and performance optimization.',
            hiringManagerId: 'priya-patel',
            createdAt: daysAgo(12),
            isPublished: true,
        },
        'job-2': { 
            id: 'job-2', 
            title: 'Product Manager, Growth', 
            description: 'Define the future of our product lineup and drive user acquisition. You will own the roadmap for our growth initiatives and work closely with engineering and marketing.',
            hiringManagerId: 'priya-patel',
            createdAt: daysAgo(30),
            isPublished: true,
        },
        'job-3': { 
            id: 'job-3', 
            title: 'UX/UI Designer', 
            description: 'Design beautiful and intuitive interfaces for our web and mobile applications. A strong portfolio and expertise in Figma are required.',
            hiringManagerId: 'david-chen', // A recruiter can also be a hiring manager
            createdAt: daysAgo(5),
            isPublished: true,
        },
        'job-4': { 
            id: 'job-4', 
            title: 'Backend Engineer (Internal Tooling)', 
            description: 'Develop and maintain the internal tools that power our business. This role is not visible to the public.',
            hiringManagerId: 'david-chen',
            createdAt: daysAgo(20),
            isPublished: false,
        },
    },
    candidates: {
        'candidate-1': {
            id: 'candidate-1',
            name: 'Elena Rodriguez',
            role: 'Senior Frontend Engineer',
            email: 'elena.r@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-1/100/100',
            stage: HiringStage.Applied,
            notes: 'Experienced React developer with 5 years at a major tech company. Proficient in TypeScript, Next.js, and GraphQL. Led a team to rebuild a high-traffic e-commerce checkout flow, resulting in a 15% conversion increase. Passionate about design systems and web performance.',
            jobId: 'job-1',
            applicationDate: daysAgo(10),
            activityLog: [
                { id: 'act-1-1', type: ActivityType.Applied, user: 'Elena Rodriguez', timestamp: daysAgo(10), comment: 'Applied for Senior Frontend Engineer.'}
            ],
            scorecards: [],
            interviews: [],
            offerIds: [],
        },
        'candidate-2': {
            id: 'candidate-2',
            name: 'Ben Carter',
            role: 'UX/UI Designer',
            email: 'ben.c@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-2/100/100',
            stage: HiringStage.Applied,
            notes: 'Creative UX/UI designer with a strong portfolio in mobile and web applications. Specializes in user-centered design methodologies, prototyping with Figma, and conducting user research. Won an award for a mobile banking app redesign. Eager to work on complex design challenges.',
            jobId: 'job-3',
            applicationDate: daysAgo(4),
            referredBy: 'Tom Evans',
            activityLog: [
                { id: 'act-2-1', type: ActivityType.Referred, user: 'Tom Evans', timestamp: daysAgo(4), comment: 'Referred by Tom Evans.'}
            ],
            scorecards: [],
            interviews: [],
            offerIds: [],
        },
        'candidate-3': {
            id: 'candidate-3',
            name: 'Aisha Khan',
            role: 'Product Manager, Growth',
            email: 'aisha.k@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-3/100/100',
            stage: HiringStage.Offer,
            notes: 'Data-driven Product Manager with a track record of launching successful B2B SaaS products. Skilled in agile methodologies, roadmap planning, and market analysis. Grew MRR for previous product by 40% year-over-year. Excellent communication and leadership skills.',
            jobId: 'job-2',
            applicationDate: daysAgo(25),
            fitScore: 88,
            jobMatchDetails: [
                { skill: 'Roadmap Planning', rating: 'Strong', justification: 'Candidate has extensive experience owning and developing product roadmaps.' },
                { skill: 'User Acquisition', rating: 'Strong', justification: 'Successfully executed strategies that drove significant user growth in previous roles.' },
                { skill: 'Data Analysis', rating: 'Partial', justification: 'Demonstrates ability to use data but lacks experience with advanced analytics tools.' },
                { skill: 'Stakeholder Management', rating: 'Strong', justification: 'Proven ability to work effectively with engineering, marketing, and leadership.' },
            ],
            activityLog: [
                { id: 'act-3-4', type: ActivityType.Feedback, user: 'Priya Patel', timestamp: daysAgo(2), comment: 'Submitted scorecard with recommendation: Hire.'},
                { id: 'act-3-3', type: ActivityType.StageChange, user: 'David Chen', timestamp: daysAgo(5), comment: 'Moved to Interview'},
                { id: 'act-3-2', type: ActivityType.StageChange, user: 'David Chen', timestamp: daysAgo(15), comment: 'Moved to Screening'},
                { id: 'act-3-1', type: ActivityType.Applied, user: 'Aisha Khan', timestamp: daysAgo(25), comment: 'Applied for Product Manager, Growth.'}
            ],
            scorecards: [
                {
                    id: 'sc-3-1',
                    interviewer: 'Priya Patel',
                    submittedAt: daysAgo(2),
                    recommendation: 'Hire',
                    competencies: [
                        { name: 'Product Vision', rating: 4 },
                        { name: 'Data-driven Decisions', rating: 3 },
                        { name: 'Leadership', rating: 4 },
                    ],
                    feedback: 'Aisha has a strong grasp of product strategy and a clear vision. Her data skills are solid, but could be more hands-on with our specific BI tools. Good leadership potential.'
                }
            ],
            interviews: [
                {
                    id: 'interview-3-1',
                    scheduledAt: new Date(new Date().setDate(today.getDate() - 3)).toISOString(),
                    interviewers: ['Priya Patel'],
                    meetingLink: 'https://meet.google.com/xyz-abc-def',
                    notes: 'First round technical screen with the hiring manager.'
                }
            ],
            hasNewFeedback: true,
            offerIds: ['offer-3'],
        },
        'candidate-4': {
            id: 'candidate-4',
            name: 'Marcus Holloway',
            role: 'Senior Frontend Engineer',
            email: 'marcus.h@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-4/100/100',
            stage: HiringStage.Interview,
            notes: 'Senior engineer with strong backend and infrastructure experience. Certified AWS Solutions Architect with expertise in CI/CD pipelines, Kubernetes, and Terraform. Automated infrastructure deployment, reducing provisioning time by 90%. Proactive in monitoring and ensuring system reliability and security. Looking for a role in a fast-paced environment.',
            jobId: 'job-1',
            applicationDate: daysAgo(8),
            activityLog: [
                 { id: 'act-4-1', type: ActivityType.Feedback, user: 'David Chen', timestamp: daysAgo(1), comment: 'Submitted scorecard with recommendation: No Hire.'},
            ],
            scorecards: [
                 {
                    id: 'sc-4-1',
                    interviewer: 'David Chen',
                    submittedAt: daysAgo(1),
                    recommendation: 'No Hire',
                    competencies: [
                        { name: 'Technical Skills', rating: 5 },
                        { name: 'Communication', rating: 2 },
                        { name: 'Teamwork', rating: 3 },
                    ],
                    feedback: 'Marcus has deep technical knowledge, particularly on the backend and infra side. However, communication during the interview was not at the level we expect for a senior role, and there are concerns about frontend-specific expertise.'
                }
            ],
            interviews: [
                 {
                    id: 'interview-4-1',
                    scheduledAt: new Date(new Date().setDate(today.getDate() - 2)).toISOString(),
                    interviewers: ['David Chen'],
                    meetingLink: 'https://meet.google.com/qwe-rty-uio',
                    notes: 'Culture fit interview with recruiter.'
                }
            ],
            hasNewFeedback: true,
            offerIds: [],
        },
        'candidate-5': {
            id: 'candidate-5',
            name: 'Samantha Chen',
            role: 'UX/UI Designer',
            email: 'samantha.c@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-5/100/100',
            stage: HiringStage.Offer,
            notes: 'Lead UX/UI designer with a stunning portfolio of consumer-facing applications. Expert in Figma, prototyping, and design systems. Led the redesign of a major e-commerce platform, improving user satisfaction by 30%. Strong analytical and problem-solving abilities.',
            jobId: 'job-3',
            fitScore: 92,
            jobMatchDetails: [
                { skill: 'Figma Expertise', rating: 'Strong', justification: 'Candidate is an expert-level Figma user with a portfolio to back it up.' },
                { skill: 'Portfolio Quality', rating: 'Strong', justification: 'Portfolio is exceptional and aligns perfectly with our brand aesthetics.' },
                { skill: 'User Research', rating: 'Strong', justification: 'Has led multiple user research initiatives with demonstrable impact.' },
                { skill: 'Collaboration', rating: 'Strong', justification: 'Experience indicates excellent cross-functional collaboration with PMs and engineers.' },
            ],
            applicationDate: daysAgo(15),
            activityLog: [
                { id: 'act-5-3', type: ActivityType.System, user: 'David Chen', timestamp: daysAgo(3), comment: 'Offer details saved as draft.' },
                { id: 'act-5-2', type: ActivityType.System, user: 'Samantha Chen', timestamp: daysAgo(6), comment: 'Offer Declined.' },
                { id: 'act-5-1', type: ActivityType.StageChange, user: 'David Chen', timestamp: daysAgo(8), comment: 'Moved to Offer'},
            ],
            scorecards: [
                {
                    id: 'sc-5-1',
                    interviewer: 'Priya Patel',
                    submittedAt: daysAgo(7),
                    recommendation: 'Strong Hire',
                    competencies: [
                        { name: 'Visual Design', rating: 5 },
                        { name: 'Interaction Design', rating: 5 },
                        { name: 'Communication', rating: 4 },
                    ],
                    feedback: 'Samantha is an exceptional design talent. Her portfolio is outstanding and she would be a tremendous asset to the team. Recommend extending an offer immediately.'
                }
            ],
            interviews: [],
            hasNewFeedback: false,
            offerIds: ['offer-2', 'offer-1'],
        },
         'candidate-6': {
            id: 'candidate-6',
            name: 'Leo Maxwell',
            role: 'Senior Frontend Engineer',
            email: 'leo.m@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-6/100/100',
            stage: HiringStage.Screening,
            notes: 'Solid full-stack engineer, but stronger on the frontend. Has experience with Vue.js and Angular, but is keen to work with React. Good communication skills during initial screen.',
            jobId: 'job-1',
            fitScore: 78,
            jobMatchDetails: [
                { skill: 'React Experience', rating: 'Partial', justification: 'Candidate has experience with other modern frameworks (Vue, Angular) and is willing to learn React, but lacks direct professional experience.' },
                { skill: 'Design Systems', rating: 'Strong', justification: 'Has contributed to and maintained design systems in previous roles.' },
                { skill: 'Performance Optimization', rating: 'Partial', justification: 'Understands the concepts but has not led major performance initiatives.' },
                { skill: 'TypeScript', rating: 'Strong', justification: 'Proficient in TypeScript.' },
            ],
            applicationDate: daysAgo(5),
            activityLog: [
                 { id: 'act-6-1', type: ActivityType.Applied, user: 'Leo Maxwell', timestamp: daysAgo(5), comment: 'Applied for Senior Frontend Engineer.'},
            ],
            scorecards: [],
            interviews: [],
            offerIds: [],
        },
        'candidate-7': {
            id: 'candidate-7',
            name: 'Isabel Garcia',
            role: 'Product Manager, Growth',
            email: 'isabel.g@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-7/100/100',
            stage: HiringStage.Applied,
            notes: 'Junior product manager, has 2 years of experience in a startup environment. Great potential, seems very organized and user-focused. Might be a good fit for a less senior role.',
            jobId: 'job-2',
            applicationDate: daysAgo(2),
            activityLog: [
                 { id: 'act-7-1', type: ActivityType.Applied, user: 'Isabel Garcia', timestamp: daysAgo(2), comment: 'Applied for Product Manager, Growth.'},
            ],
            scorecards: [],
            interviews: [],
            offerIds: [],
        },
        'candidate-8': {
            id: 'candidate-8',
            name: 'Kenji Tanaka',
            role: 'Senior Frontend Engineer',
            email: 'kenji.t@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-8/100/100',
            stage: HiringStage.Hired,
            notes: 'Exceptional frontend architect with deep expertise in React and performance optimization. Led the development of a company-wide design system at a large SaaS company. Strong advocate for TypeScript and testing best practices. Excellent communicator and mentor.',
            jobId: 'job-1',
            applicationDate: daysAgo(40),
            fitScore: 95,
            jobMatchDetails: [
                { skill: 'React & Next.js', rating: 'Strong', justification: 'Over 5 years of professional experience with both, evident from project history.' },
                { skill: 'Design Systems', rating: 'Strong', justification: 'Led the development of a company-wide design system.' },
                { skill: 'Performance Optimization', rating: 'Strong', justification: 'Quantified performance improvements in previous roles, such as reducing LCP.' },
                { skill: 'TypeScript', rating: 'Strong', justification: 'Expert-level proficiency demonstrated in technical assessments.' },
            ],
            activityLog: [
                { id: 'act-8-1', type: ActivityType.System, user: 'System', timestamp: daysAgo(1), comment: 'Moved from Offer to Hired' },
                { id: 'act-8-2', type: ActivityType.System, user: 'Kenji Tanaka', timestamp: daysAgo(1), comment: 'Offer Accepted.' },
                { id: 'act-8-3', type: ActivityType.StageChange, user: 'David Chen', timestamp: daysAgo(10), comment: 'Moved to Offer' },
                { id: 'act-8-4', type: ActivityType.Feedback, user: 'Priya Patel', timestamp: daysAgo(12), comment: 'Submitted scorecard with recommendation: Strong Hire.' },
                { id: 'act-8-5', type: ActivityType.StageChange, user: 'David Chen', timestamp: daysAgo(20), comment: 'Moved to Interview' },
            ],
            scorecards: [
                 {
                    id: 'sc-8-1',
                    interviewer: 'Priya Patel',
                    submittedAt: daysAgo(12),
                    recommendation: 'Strong Hire',
                    competencies: [
                        { name: 'Technical Skills', rating: 5 },
                        { name: 'Leadership', rating: 5 },
                        { name: 'Communication', rating: 4 },
                    ],
                    feedback: 'Kenji is one of the strongest frontend candidates we have seen. His technical depth and experience with large-scale applications are exceptional. He is a clear leader and would be a huge asset.'
                }
            ],
            interviews: [
                 {
                    id: 'interview-8-1',
                    scheduledAt: new Date(new Date().setDate(today.getDate() - 15)).toISOString(),
                    interviewers: ['Priya Patel'],
                    notes: 'Final technical round.'
                }
            ],
            offerIds: ['offer-4'],
        },
        'candidate-9': {
            id: 'candidate-9',
            name: 'Olivia Davis',
            role: 'Product Manager, Growth',
            email: 'olivia.d@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-9/100/100',
            stage: HiringStage.Screening,
            notes: 'Product manager with 4 years of experience focused on growth experiments and funnel optimization at a B2C company. Proficient with SQL and BI tools to drive product decisions. Great at A/B testing and user behavior analysis.',
            jobId: 'job-2',
            applicationDate: daysAgo(3),
            fitScore: 82,
            jobMatchDetails: [
                { skill: 'Roadmap Planning', rating: 'Strong', justification: 'Experience in creating and managing product roadmaps for growth features.' },
                { skill: 'User Acquisition', rating: 'Partial', justification: 'Has experience with A/B testing and funnel optimization, but less on paid acquisition channels.' },
                { skill: 'Data Analysis', rating: 'Strong', justification: 'Proficient with SQL and BI tools to drive product decisions.' },
            ],
            activityLog: [
                { id: 'act-9-1', type: ActivityType.Applied, user: 'Olivia Davis', timestamp: daysAgo(3), comment: 'Applied for Product Manager, Growth.'}
            ],
            scorecards: [],
            interviews: [],
            offerIds: [],
        },
        'candidate-10': {
            id: 'candidate-10',
            name: 'Chloe Nguyen',
            role: 'UX/UI Designer',
            email: 'chloe.n@example.com',
            avatarUrl: 'https://picsum.photos/seed/candidate-10/100/100',
            stage: HiringStage.Interview,
            notes: 'Promising designer with a clean aesthetic and experience in SaaS platforms. Portfolio showcases strong mobile and web design skills, with a focus on user-centric flows. Good understanding of design systems but hasn\'t led the creation of one. Communicates design decisions clearly.',
            jobId: 'job-3',
            applicationDate: daysAgo(9),
            activityLog: [
                { id: 'act-10-1', type: ActivityType.InterviewScheduled, user: 'David Chen', timestamp: daysAgo(2), comment: 'Scheduled interview with Priya Patel.' },
                { id: 'act-10-2', type: ActivityType.StageChange, user: 'David Chen', timestamp: daysAgo(5), comment: 'Moved to Interview' }
            ],
            scorecards: [],
            interviews: [
                {
                    id: 'interview-10-1',
                    scheduledAt: new Date(new Date().setDate(today.getDate() + 3)).toISOString(),
                    interviewers: ['Priya Patel'],
                    notes: 'Portfolio review and culture fit.'
                }
            ],
            offerIds: [],
        },
    },
    offers: {
        'offer-1': {
            id: 'offer-1',
            candidateId: 'candidate-5',
            jobId: 'job-3',
            salary: 135000,
            equity: '0.05% over 4 years',
            bonus: 15000,
            startDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
            status: OfferStatus.Draft,
            createdAt: daysAgo(3),
            notes: 'Second offer attempt. Increased salary slightly. Standard offer for a Lead Designer role. Contingent on background check.'
        },
        'offer-2': {
            id: 'offer-2',
            candidateId: 'candidate-5',
            jobId: 'job-3',
            salary: 130000,
            equity: '0.05% over 4 years',
            bonus: 10000,
            startDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
            status: OfferStatus.Declined,
            createdAt: daysAgo(8),
            sentAt: daysAgo(8),
            respondedAt: daysAgo(6),
            notes: 'Initial offer. Candidate declined, citing compensation.'
        },
        'offer-3': {
            id: 'offer-3',
            candidateId: 'candidate-3',
            jobId: 'job-2',
            salary: 150000,
            equity: '0.2% over 4 years',
            bonus: 20000,
            startDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
            status: OfferStatus.Sent,
            createdAt: daysAgo(1),
            sentAt: daysAgo(1),
            notes: 'Offer for Product Manager, Growth. Strong recommendation from HM.'
        },
         'offer-4': {
            id: 'offer-4',
            candidateId: 'candidate-8',
            jobId: 'job-1',
            salary: 160000,
            equity: '0.1% over 4 years',
            bonus: 25000,
            startDate: new Date(new Date().setDate(new Date().getDate() + 20)).toISOString(),
            status: OfferStatus.Accepted,
            createdAt: daysAgo(10),
            sentAt: daysAgo(9),
            respondedAt: daysAgo(1),
            notes: 'Excellent candidate, top of band offer.'
        },
    },
    columns: {
        [HiringStage.Applied]: {
            id: HiringStage.Applied,
            title: 'Applied',
            candidateIds: ['candidate-1', 'candidate-2', 'candidate-7'],
        },
        [HiringStage.Screening]: {
            id: HiringStage.Screening,
            title: 'Screening',
            candidateIds: ['candidate-6', 'candidate-9'],
        },
        [HiringStage.Interview]: {
            id: HiringStage.Interview,
            title: 'Interview',
            candidateIds: ['candidate-4', 'candidate-10'],
        },
        [HiringStage.Offer]: {
            id: HiringStage.Offer,
            title: 'Offer',
            candidateIds: ['candidate-5', 'candidate-3'],
        },
        [HiringStage.Hired]: {
            id: HiringStage.Hired,
            title: 'Hired',
            candidateIds: ['candidate-8'],
        },
    },
    columnOrder: [HiringStage.Applied, HiringStage.Screening, HiringStage.Interview, HiringStage.Offer, HiringStage.Hired],
};