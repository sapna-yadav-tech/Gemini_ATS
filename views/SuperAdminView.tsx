import React, { useState } from 'react';
import { Persona, UserRole, BoardData } from '../types';
import { Icon } from '../components/Icon';
import { AddUserModal } from '../components/AddUserModal';
import { EvalsRunner } from '../components/EvalsRunner';

interface SuperAdminViewProps {
    users: Persona[];
    onAddNewUser: (userData: Omit<Persona, 'id'>) => void;
    boardData: BoardData;
}

export const SuperAdminView: React.FC<SuperAdminViewProps> = ({ users, onAddNewUser, boardData }) => {
    const [isAddUserModalOpen, setAddUserModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'users' | 'evals'>('users');

    return (
        <>
            <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-6 flex justify-between items-center">
                        <div>
                            <h2 className="text-3xl font-bold text-cool-gray-900 flex items-center gap-3">
                                System Administration
                            </h2>
                            <p className="mt-1 text-cool-gray-600">Manage users and run system diagnostics.</p>
                        </div>
                        {activeTab === 'users' && (
                            <button
                                onClick={() => setAddUserModalOpen(true)}
                                className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-white transition-all duration-150"
                            >
                                <Icon type="Plus" className="w-5 h-5"/>
                                Add User
                            </button>
                        )}
                    </div>
                    
                    <div className="border-b border-cool-gray-200 mb-6">
                        <nav className="-mb-px flex space-x-6">
                            <button onClick={() => setActiveTab('users')} className={`flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'users' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-800'}`}>
                                <Icon type="Users" className="w-5 h-5" /> User Management
                            </button>
                            <button onClick={() => setActiveTab('evals')} className={`flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'evals' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-cool-gray-500 hover:text-cool-gray-800'}`}>
                                <Icon type="CommandLine" className="w-5 h-5" /> System Evals
                            </button>
                        </nav>
                    </div>

                    {activeTab === 'users' ? (
                        <div className="bg-white border border-cool-gray-200 rounded-lg shadow-xl overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-cool-gray-200">
                                    <thead className="bg-cool-gray-100">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-cool-gray-600 uppercase tracking-wider">Name</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-cool-gray-600 uppercase tracking-wider">Role</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-cool-gray-600 uppercase tracking-wider">Description</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-cool-gray-200">
                                        {users.map((user) => (
                                            <tr key={user.id} className="hover:bg-cool-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-cool-gray-900">{user.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${user.role === UserRole.Admin ? 'bg-red-100 text-red-800' : 'bg-indigo-100 text-indigo-800'}`}>
                                                        {user.role.replace(/_/g, ' ')}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-cool-gray-600">{user.description}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <EvalsRunner boardData={boardData} />
                    )}

                </div>
            </div>
            {isAddUserModalOpen && (
                <AddUserModal
                    onClose={() => setAddUserModalOpen(false)}
                    onSaveUser={onAddNewUser}
                />
            )}
        </>
    );
};