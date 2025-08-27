


import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { Candidate, Job, Offer, OfferStatus } from '../types';

interface OfferLetterModalProps {
    onClose: () => void;
    onSave: (offerData: Partial<Offer>, candidateId: string, status: OfferStatus) => void;
    candidate: Candidate;
    job: Job;
    existingOffer?: Offer | null;
}

export const OfferLetterModal: React.FC<OfferLetterModalProps> = ({ onClose, onSave, candidate, job, existingOffer }) => {
    const [salary, setSalary] = useState(existingOffer?.salary || '');
    const [equity, setEquity] = useState(existingOffer?.equity || '');
    const [bonus, setBonus] = useState(existingOffer?.bonus || '');
    const [startDate, setStartDate] = useState(existingOffer?.startDate ? new Date(existingOffer.startDate).toISOString().split('T')[0] : '');
    const [notes, setNotes] = useState(existingOffer?.notes || '');
    const [isSaving, setIsSaving] = useState(false);

    const handleSaveAndClose = (status: OfferStatus) => {
        setIsSaving(true);
        const offerData: Partial<Offer> = {
            id: existingOffer?.id,
            salary: Number(salary),
            equity: String(equity),
            bonus: Number(bonus) || undefined,
            startDate: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
            notes: notes,
        };
        
        onSave(offerData, candidate.id, status);

        setTimeout(() => { // Give time for state to update before closing
            setIsSaving(false);
            onClose();
        }, 500);
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSaveAndClose(OfferStatus.Sent);
    };
    
    const handleSaveDraft = () => {
        handleSaveAndClose(OfferStatus.Draft);
    }

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-cool-gray-900 rounded-xl shadow-2xl w-full max-w-lg border border-cool-gray-700 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-cool-gray-800 flex-shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-cool-gray-100">{existingOffer ? 'Edit Offer Draft' : 'Create Offer'} for {candidate.name}</h2>
                        <p className="text-sm text-cool-gray-400">For the role: {job.title}</p>
                    </div>
                    <button onClick={onClose} className="text-cool-gray-400 hover:text-white transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                <div className="overflow-y-auto">
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="salary" className="block text-sm font-medium text-cool-gray-300 mb-1">Annual Salary ($)</label>
                                <input
                                    type="number"
                                    id="salary"
                                    value={salary}
                                    onChange={(e) => setSalary(e.target.value)}
                                    required
                                    className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. 120000"
                                />
                            </div>
                            <div>
                                <label htmlFor="bonus" className="block text-sm font-medium text-cool-gray-300 mb-1">Signing Bonus ($)</label>
                                <input
                                    type="number"
                                    id="bonus"
                                    value={bonus}
                                    onChange={(e) => setBonus(e.target.value)}
                                    className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. 10000"
                                />
                            </div>
                        </div>
                        <div>
                            <label htmlFor="equity" className="block text-sm font-medium text-cool-gray-300 mb-1">Equity</label>
                            <input
                                type="text"
                                id="equity"
                                value={equity}
                                onChange={(e) => setEquity(e.target.value)}
                                required
                                className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g. 0.1% over 4 years"
                            />
                        </div>
                        <div>
                            <label htmlFor="startDate" className="block text-sm font-medium text-cool-gray-300 mb-1">Proposed Start Date</label>
                            <input
                                type="date"
                                id="startDate"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                                className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-cool-gray-300 mb-1">Notes / Contingencies</label>
                            <textarea
                                id="notes"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={4}
                                className="w-full bg-cool-gray-800 border border-cool-gray-700 rounded-md p-2 text-cool-gray-100 focus:ring-2 focus:ring-indigo-500"
                                placeholder="e.g. Offer is contingent upon successful background check."
                            />
                        </div>
                        <div className="flex justify-end items-center pt-4 space-x-3">
                            <button
                                type="button"
                                onClick={handleSaveDraft}
                                disabled={isSaving}
                                className="px-4 py-2 text-sm font-semibold text-cool-gray-200 rounded-md hover:bg-cool-gray-700"
                            >
                                {isSaving ? 'Saving...' : 'Save Draft'}
                            </button>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 disabled:bg-cool-gray-600"
                            >
                                <Icon type="Mail" className="w-4 h-4"/>
                                {isSaving ? 'Saving...' : 'Save & Send'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};