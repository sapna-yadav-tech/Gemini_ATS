import React from 'react';
import { Persona } from '../types';
import { Icon } from './Icon';

interface PersonaHeaderProps {
    activePersona: Persona;
    onPersonaChange: (personaId: string) => void;
    users: Persona[];
    onLogout: () => void;
}

export const PersonaHeader: React.FC<PersonaHeaderProps> = ({ activePersona, onPersonaChange, users, onLogout }) => {
    return (
        <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-30 border-b border-cool-gray-200">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-3">
                            <Icon type="Briefcase" className="w-8 h-8 text-indigo-500" />
                            <h1 className="text-2xl font-bold text-cool-gray-900">Gemini ATS</h1>
                        </div>
                         <div className="hidden sm:block">
                            <p className="text-sm text-cool-gray-600">
                                <span className="font-semibold text-cool-gray-800">{activePersona.name}</span> - {activePersona.description}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div>
                            <label htmlFor="persona-switcher" className="text-sm font-medium text-cool-gray-500 sr-only">Switch Persona</label>
                            <div className="relative">
                                 <select
                                    id="persona-switcher"
                                    value={activePersona.id}
                                    onChange={(e) => onPersonaChange(e.target.value)}
                                    className="appearance-none w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md py-2 pl-3 pr-10 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition"
                                    aria-label="Switch user persona"
                                >
                                    {users.map(persona => (
                                        <option key={persona.id} value={persona.id}>{persona.name} ({persona.role})</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-cool-gray-500">
                                    <Icon type="ChevronDown" className="w-4 h-4"/>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={onLogout}
                            className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-cool-gray-700 rounded-md hover:bg-cool-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                            title="Logout"
                            aria-label="Logout"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                            </svg>
                             <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};