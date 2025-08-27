import React, { useState } from 'react';
import { CandidateCard } from './CandidateCard';
import { Column, Candidate, HiringStage, Offer } from '../types';

interface KanbanColumnProps {
    column: Column;
    candidates: Candidate[];
    offers: { [key: string]: Offer };
    onDragEnd: (candidateId: string, sourceColumnId: HiringStage, destinationColumnId: HiringStage) => void;
    onCandidateClick: (candidateId: string) => void;
}

const stageColors: { [key in HiringStage]: string } = {
    [HiringStage.Applied]: 'bg-sky-500',
    [HiringStage.Screening]: 'bg-blue-500',
    [HiringStage.Interview]: 'bg-purple-500',
    [HiringStage.Offer]: 'bg-amber-500',
    [HiringStage.Hired]: 'bg-green-500',
};

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ column, candidates, offers, onDragEnd, onCandidateClick }) => {
    const [isDraggingOver, setIsDraggingOver] = useState(false);

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const candidateId = e.dataTransfer.getData('candidateId');
        const sourceColumnId = e.dataTransfer.getData('sourceColumnId') as HiringStage;
        onDragEnd(candidateId, sourceColumnId, column.id);
        setIsDraggingOver(false);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDraggingOver(true);
    };

    const handleDragLeave = () => {
        setIsDraggingOver(false);
    };

    return (
        <div
            className="flex-shrink-0 w-80"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
        >
            <div className={`flex flex-col h-full bg-cool-gray-200 rounded-lg shadow-lg transition-colors duration-300 ${isDraggingOver ? 'bg-cool-gray-300/80' : ''}`}>
                <div className={`p-3 font-semibold text-white flex justify-between items-center border-b-4 ${stageColors[column.id]} rounded-t-lg`}>
                    <span>{column.title}</span>
                    <span className="text-sm font-medium bg-black/20 text-white rounded-full px-2 py-0.5">
                        {candidates.length}
                    </span>
                </div>
                <div className="flex-grow p-2 space-y-3 overflow-y-auto min-h-[200px]">
                    {candidates.map(candidate => (
                        <CandidateCard
                            key={candidate.id}
                            candidate={candidate}
                            sourceColumnId={column.id}
                            onClick={() => onCandidateClick(candidate.id)}
                            offers={offers}
                        />
                    ))}
                     {candidates.length === 0 && !isDraggingOver && (
                        <div className="flex items-center justify-center h-full text-cool-gray-500 text-sm">
                            Drop candidates here
                        </div>
                    )}
                    {isDraggingOver && (
                        <div className="p-4 border-2 border-dashed border-cool-gray-400 rounded-lg text-center text-cool-gray-600">
                           Move candidate here
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};