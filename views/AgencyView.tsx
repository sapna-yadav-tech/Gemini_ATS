
import React from 'react';
import { Icon } from '../components/Icon';

export const AgencyView: React.FC = () => {
    return (
        <div className="flex-grow flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-fade-in">
            <div className="text-center py-16 bg-cool-gray-900 rounded-lg border border-dashed border-cool-gray-700 max-w-2xl w-full">
                <Icon type="Briefcase" className="mx-auto w-12 h-12 text-cool-gray-600" />
                <h2 className="mt-4 text-2xl font-bold text-cool-gray-100">Agency Portal</h2>
                <p className="mt-2 text-lg text-cool-gray-400">Coming Soon</p>
                <p className="mt-4 text-sm text-cool-gray-500 max-w-md mx-auto">
                    This dedicated portal for our agency partners is currently under construction. Soon, you'll be able to manage job orders and submit candidates directly from here.
                </p>
            </div>
        </div>
    );
};
