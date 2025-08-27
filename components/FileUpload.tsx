import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Icon } from './Icon';

interface FileUploadProps {
    onFileSelect: (file: File | null) => void;
    isParsing: boolean;
    label?: string;
}

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center space-x-2">
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
    </div>
);


export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isParsing, label = 'Upload Resume (AI-Powered Parsing)' }) => {
    const [fileName, setFileName] = useState<string | null>(null);
    
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles && acceptedFiles.length > 0) {
            const file = acceptedFiles[0];
            setFileName(file.name);
            onFileSelect(file);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'text/plain': ['.txt'],
            'application/msword': ['.doc'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
        },
        maxFiles: 1,
        disabled: isParsing
    });

    const removeFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFileName(null);
        onFileSelect(null);
    }

    return (
        <div>
            <label className="block text-sm font-medium text-cool-gray-600 mb-2">{label}</label>
            <div
                {...getRootProps()}
                className={`flex justify-center items-center w-full px-6 py-10 border-2 border-cool-gray-300 border-dashed rounded-lg cursor-pointer hover:border-indigo-500 transition-colors
                ${isDragActive ? 'border-indigo-500 bg-indigo-50' : ''}
                ${fileName && !isParsing ? 'border-solid border-green-500 bg-green-50' : ''}
                ${isParsing ? 'cursor-wait' : ''}`}
            >
                <input {...getInputProps()} />
                <div className="text-center">
                    {isParsing ? (
                         <>
                            <LoadingSpinner />
                            <p className="mt-2 text-sm text-cool-gray-500">Parsing your document...</p>
                         </>
                    ) : fileName ? (
                        <>
                            <Icon type="CheckCircle" className="w-10 h-10 text-green-500 mx-auto" />
                            <p className="mt-2 text-sm text-cool-gray-800 font-medium">{fileName}</p>
                             <button
                                type="button"
                                onClick={removeFile}
                                className="mt-1 text-xs text-indigo-600 hover:text-indigo-500 font-semibold"
                            >
                                Change file
                            </button>
                        </>
                    ) : (
                         <>
                            <Icon type="Upload" className="w-10 h-10 text-cool-gray-400 mx-auto" />
                            <p className="mt-2 text-sm text-cool-gray-500">
                                <span className="font-semibold text-indigo-600">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-cool-gray-400">PDF, DOCX, DOC, or TXT</p>
                         </>
                    )}
                </div>
            </div>
        </div>
    );
};