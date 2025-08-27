import React from 'react';
import { Persona, UserRole } from '../types';
import { Icon } from '../components/Icon';
import { PERSONAS } from '../personas';

interface LoginViewProps {
    onLogin: (persona: Persona) => void;
    personas: { [key: string]: Persona };
}

const personaIcons: { [key in UserRole]?: React.ReactNode } = {
    [UserRole.Recruiter]: <Icon type="Briefcase" className="w-8 h-8" />,
    [UserRole.HiringManager]: <Icon type="User" className="w-8 h-8" />,
    [UserRole.Admin]: <Icon type="CommandLine" className="w-8 h-8" />,
    [UserRole.Candidate]: <Icon type="FileText" className="w-8 h-8" />,
};

const PersonaCard: React.FC<{ persona: Persona; onLogin: (persona: Persona) => void }> = ({ persona, onLogin }) => (
    <div className="bg-white rounded-xl shadow-lg border border-cool-gray-200/80 hover:border-indigo-500/50 hover:shadow-indigo-500/10 transition-all duration-300 transform hover:-translate-y-1 flex flex-col text-center p-6">
        <div className="text-indigo-500 mx-auto mb-4">
            {personaIcons[persona.role] || <Icon type="User" className="w-8 h-8" />}
        </div>
        <h3 className="text-xl font-bold text-cool-gray-900">{persona.name}</h3>
        <p className="text-sm text-cool-gray-500 capitalize mb-4">{persona.role.replace(/_/g, ' ')}</p>
        <p className="flex-grow text-cool-gray-600 text-sm mb-6">{persona.description}</p>
        <button
            onClick={() => onLogin(persona)}
            className="mt-auto w-full px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
        >
            Login as {persona.role === 'hiring_manager' ? 'Hiring Manager' : persona.name}
        </button>
    </div>
);

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, personas }) => {
    
    // Define the specific personas to show on the login screen
    const loginPersonas: Persona[] = [
        personas['david-chen'],    // Recruiter
        personas['priya-patel'],   // Hiring Manager
        personas['super-admin'],     // Admin
        personas['sarah-kim'],       // Candidate
    ].filter(Boolean); // Filter out any undefined personas

    return (
        <div className="min-h-screen bg-cool-gray-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 animate-fade-in">
            <div className="text-center mb-12">
                <Icon type="Briefcase" className="w-12 h-12 text-indigo-500 mx-auto" />
                <h1 className="text-4xl font-extrabold text-cool-gray-900 tracking-tight sm:text-5xl mt-4">Welcome to Gemini ATS</h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-cool-gray-600">
                    Select a persona to explore the agentic user interface.
                </p>
            </div>

            <div className="w-full max-w-5xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {loginPersonas.map(persona => (
                        <PersonaCard key={persona.id} persona={persona} onLogin={onLogin} />
                    ))}
                </div>
            </div>
        </div>
    );
};