import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { Persona, UserRole } from '../types';

interface AddUserModalProps {
    onClose: () => void;
    onSaveUser: (userData: Omit<Persona, 'id'>) => void;
}

export const AddUserModal: React.FC<AddUserModalProps> = ({ onClose, onSaveUser }) => {
    const [name, setName] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.Recruiter);
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        // Set initial description when component mounts
        handleRoleChange({ target: { value: UserRole.Recruiter } } as React.ChangeEvent<HTMLSelectElement>);
    }, []);

    const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newRole = e.target.value as UserRole;
        setRole(newRole);
        // Auto-generate description based on role
        switch(newRole) {
            case UserRole.Recruiter:
                setDescription("You are a recruiter. You can manage all jobs and candidates.");
                break;
            case UserRole.HiringManager:
                setDescription("You are a hiring manager. You can view your assigned jobs.");
                break;
            case UserRole.Referrer:
                setDescription("You are an employee. You can refer candidates and track their status.");
                break;
            case UserRole.Agency:
                setDescription("You are an agency recruiter. Manage your candidate submissions.");
                break;
            default:
                setDescription("");
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Please enter a name for the user.');
            return;
        }
        if (!role) {
            setError('Please select a role for the user.');
            return;
        }
        
        onSaveUser({
            name,
            role,
            description: description || `Default description for ${role}`,
        });
        onClose();
    };
    
    const availableRoles = [
        UserRole.Recruiter,
        UserRole.HiringManager,
        UserRole.Referrer,
        UserRole.Agency
    ];

    return (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-cool-gray-200">
                <div className="flex justify-between items-center p-4 border-b border-cool-gray-200">
                    <h2 className="text-xl font-bold text-cool-gray-900">Add New User</h2>
                    <button onClick={onClose} className="text-cool-gray-500 hover:text-cool-gray-900 transition-colors">
                        <Icon type="Close" className="w-6 h-6" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-cool-gray-600 mb-1">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                            placeholder="e.g. Jane Doe"
                        />
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-cool-gray-600 mb-1">Role</label>
                        <select
                            id="role"
                            value={role}
                            onChange={handleRoleChange}
                            required
                            className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        >
                            {availableRoles.map(r => (
                                <option key={r} value={r} className="capitalize">{r.replace(/_/g, ' ')}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-cool-gray-600 mb-1">Description</label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full bg-cool-gray-100 border border-cool-gray-300 rounded-md p-2 text-cool-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                            placeholder="A brief description of this user's persona..."
                        />
                    </div>
                    {error && <p className="text-red-400 text-sm">{error}</p>}
                    <div className="flex justify-end pt-4">
                         <button
                            type="submit"
                            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                        >
                           <Icon type="Plus" className="w-5 h-5" />
                           Save User
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};