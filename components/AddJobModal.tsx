import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { Job, Persona, UserRole } from '../types';
import { FileUpload } from './FileUpload';
import { parseJobDescriptionWithGemini } from '../services/geminiService';

interface AddJobModalProps {
    onClose: () => void;
    onSaveJob: (jobData: Partial<Job>) => void;
    jobToEdit?: Job | null;
    users: Persona[];
}

export const AddJobModal: React.FC<AddJobModalProps> = ({ onClose, onSaveJob, jobToEdit, users }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [hiringManagerId, setHiringManagerId] = useState<string | null>(null);
    const [isPublished, setIsPublished] = useState(true);
    const [isParsing, setIsParsing] = useState(false);
    const [parsingError, setParsingError] = useState('');

    useEffect(() => {
        if (jobToEdit) {
            setTitle(jobToEdit.title);
            setDescription(jobToEdit.description);
            setHiringManagerId(jobToEdit.hiringManagerId);
            setIsPublished(jobToEdit.isPublished);
        }
    }, [jobToEdit]);

    const handleFileSelect = async (file: File | null) => {
        if (!file) {
            setParsingError('');
            return;
        }
        setIsParsing(true);
        setParsingError('');
        try {
            const parsedData = await parseJobDescriptionWithGemini(file);
            setTitle(parsedData.title || '');
            setDescription(parsedData.description || 'Could not parse description from document.');
        } catch (e) {
            console.error(e);
            setParsingError('Failed to parse job description. Please fill in the details manually.');
        } finally {
            setIsParsing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title && description) {
            onSaveJob({
                id: jobToEdit?.id,
                title,
                description,
                hiringManagerId,
                isPublished,
            });
            onClose();
        }
    };
    
    const hiringManagers = users.filter(u => u.role === UserRole.HiringManager || u.role === UserRole.Recruiter);

    return (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-cool-gray-200 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b border-cool-gray-200 flex-shrink-0">
                    <h2 className="text-xl font-bold text-cool-gray-900">{jobToEdit ? 'Edit Job Posting' : 'Add New Job Posting'}</h2>
                    <button onClick={onClose} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                <div className="overflow-y-auto">
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <FileUpload 
                            onFileSelect={handleFileSelect} 
                            isParsing={isParsing} 
                            label="Upload Job Description (AI-Powered Parsing)"
                        />
                        {parsingError && <p className="text-red-400 text-sm -mt-2 mb-2">{parsingError}</p>}
                        
                        <fieldset disabled={isParsing} className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-cool-gray-600 mb-1">Job Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100"
                                    placeholder="e.g. Senior Frontend Engineer"
                                />
                            </div>
                            <div>
                                <label htmlFor="hiringManager" className="block text-sm font-medium text-cool-gray-600 mb-1">Hiring Manager</label>
                                <select
                                    id="hiringManager"
                                    value={hiringManagerId || ''}
                                    onChange={(e) => setHiringManagerId(e.target.value || null)}
                                    className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100"
                                >
                                    <option value="">-- Not assigned --</option>
                                    {hiringManagers.map(user => (
                                        <option key={user.id} value={user.id}>{user.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-cool-gray-600 mb-1">Job Description</label>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={8}
                                    required
                                    className="w-full bg-cool-gray-50 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-cool-gray-100"
                                    placeholder="A brief description of the role..."
                                />
                            </div>
                            <div className="flex items-center">
                                <input
                                    id="isPublished"
                                    type="checkbox"
                                    checked={isPublished}
                                    onChange={(e) => setIsPublished(e.target.checked)}
                                    className="h-4 w-4 rounded border-cool-gray-300 bg-cool-gray-100 text-indigo-600 focus:ring-indigo-500"
                                />
                                <label htmlFor="isPublished" className="ml-2 block text-sm text-cool-gray-700">
                                    Publish to Careers Page
                                </label>
                            </div>
                        </fieldset>
                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={isParsing}
                                className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150 disabled:bg-cool-gray-400 disabled:cursor-not-allowed"
                            >
                            {isParsing ? 'Parsing...' : <><Icon type="Plus" className="w-5 h-5" /> {jobToEdit ? 'Save Changes' : 'Add Job'}</>}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};