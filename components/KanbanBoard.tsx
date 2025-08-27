
import React from 'react';
import { KanbanColumn } from './KanbanColumn';
import { BoardData, Candidate, HiringStage } from '../types';

interface KanbanBoardProps {
    boardData: BoardData;
    onDragEnd: (candidateId: string, sourceColumnId: HiringStage, destinationColumnId: HiringStage) => void;
    onCandidateClick: (candidateId: string) => void;
    isManagerView?: boolean;
    jobTitle?: string;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ boardData, onDragEnd, onCandidateClick, isManagerView, jobTitle }) => {
    return (
        <div>
            {isManagerView && jobTitle && (
                <div className="mb-4">
                    <h2 className="text-2xl font-bold text-cool-gray-50">Pipeline for: <span className="text-indigo-400">{jobTitle}</span></h2>
                    <p className="text-sm text-cool-gray-400">As a Hiring Manager, you can view the pipeline and candidate details.</p>
                </div>
            )}
            <div className="flex overflow-x-auto space-x-4 p-1 pb-4">
                {boardData.columnOrder.map(columnId => {
                    const column = boardData.columns[columnId];
                    const candidates = column.candidateIds.map(candidateId => boardData.candidates[candidateId]).filter(Boolean);
                    return (
                        <KanbanColumn
                            key={column.id}
                            column={column}
                            candidates={candidates}
                            offers={boardData.offers}
                            onDragEnd={onDragEnd}
                            onCandidateClick={onCandidateClick}
                        />
                    );
                })}
            </div>
        </div>
    );
};
