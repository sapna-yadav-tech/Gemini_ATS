
import { Persona, UserRole } from './types';

export const PERSONAS: { [key: string]: Persona } = {
    'super-admin': {
        id: 'super-admin',
        name: 'Super Admin',
        role: UserRole.Admin,
        description: "You are the system administrator. You can view all users.",
    },
    'david-chen': {
        id: 'david-chen',
        name: 'David Chen',
        role: UserRole.Recruiter,
        description: "You are a recruiter. You can manage all jobs and candidates.",
    },
    'priya-patel': {
        id: 'priya-patel',
        name: 'Priya Patel',
        role: UserRole.HiringManager,
        description: "You are a hiring manager. You can view your assigned jobs.",
    },
    'tom-evans': {
        id: 'tom-evans',
        name: 'Tom Evans',
        role: UserRole.Referrer,
        description: "You are an employee. You can refer candidates and track their status.",
    },
    'maria-garcia': {
        id: 'maria-garcia',
        name: 'Maria Garcia',
        role: UserRole.Agency,
        description: "You are an agency recruiter. Manage your candidate submissions.",
    },
    'sarah-kim': {
        id: 'sarah-kim',
        name: 'Sarah Kim',
        role: UserRole.Candidate,
        description: "You are a candidate. You can view open jobs and track your applications.",
    }
};