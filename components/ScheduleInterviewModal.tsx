import React, { useState } from 'react';
import { Icon } from './Icon';
import { Persona, UserRole } from '../types';

interface ScheduleInterviewModalProps {
    onClose: () => void;
    onSchedule: (interviewData: { scheduledAt: string; interviewers: string[]; meetingLink: string; notes: string }) => void;
    users: Persona[];
}

export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({ onClose, onSchedule, users }) => {
    const today = new Date();
    const defaultTime = `${String(today.getHours()).padStart(2, '0')}:${String(today.getMinutes()).padStart(2, '0')}`;
    
    const [date, setDate] = useState(today.toISOString().split('T')[0]);
    const [time, setTime] = useState(defaultTime);
    const [selectedInterviewers, setSelectedInterviewers] = useState<string[]>([]);
    const [meetingLink, setMeetingLink] = useState('');
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');

    const potentialInterviewers = users.filter(u => u.role === UserRole.Recruiter || u.role === UserRole.HiringManager);

    const handleInterviewerToggle = (id: string) => {
        setSelectedInterviewers(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (selectedInterviewers.length === 0) {
            setError('Please select at least one interviewer.');
            return;
        }

        const scheduledAt = new Date(`${date}T${time}`).toISOString();
        const interviewerNames = selectedInterviewers.map(id => users.find(u => u.id === id)?.name || '').filter(Boolean);

        onSchedule({
            scheduledAt,
            interviewers: interviewerNames,
            meetingLink,
            notes,
        });
        onClose();
    };
    
    return (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-cool-gray-200 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-cool-gray-200 flex-shrink-0">
                    <h2 className="text-xl font-bold text-cool-gray-900">Schedule Interview</h2>
                    <button onClick={onClose} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                <div className="overflow-y-auto">
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="date" className="block text-sm font-medium text-cool-gray-600 mb-1">Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    value={date}
                                    min={today.toISOString().split('T')[0]}
                                    onChange={(e) => setDate(e.target.value)}
                                    required
                                    className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div>
                                <label htmlFor="time" className="block text-sm font-medium text-cool-gray-600 mb-1">Time</label>
                                <input
                                    type="time"
                                    id="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    required
                                    className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-cool-gray-600 mb-2">Interviewers</label>
                            <div className="bg-cool-gray-100 p-3 rounded-md border border-cool-gray-200">
                                <div className="flex flex-wrap gap-2">
                                    {potentialInterviewers.map(user => (
                                        <button
                                            type="button"
                                            key={user.id}
                                            onClick={() => handleInterviewerToggle(user.id)}
                                            className={`px-3 py-1 text-sm rounded-full transition-colors ${selectedInterviewers.includes(user.id) ? 'bg-indigo-600 text-white font-semibold' : 'bg-cool-gray-200 hover:bg-cool-gray-300 text-cool-gray-700'}`}
                                        >
                                            {user.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="meetingLink" className="block text-sm font-medium text-cool-gray-600 mb-1">Meeting Link</label>
                            <input
                                type="url"
                                id="meetingLink"
                                value={meetingLink}
                                onChange={(e) => setMeetingLink(e.target.value)}
                                className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500"
                                placeholder="https://meet.google.com/..."
                            />
                        </div>
                        <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-cool-gray-600 mb-1">Notes</label>
                            <textarea
                                id="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={3}
                                className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g., Technical interview covering React and system design."
                            />
                        </div>
                        {error && <p className="text-red-400 text-sm">{error}</p>}
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500"
                            >
                                <Icon type="Plus" className="w-5 h-5" />
                                Schedule Interview
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};