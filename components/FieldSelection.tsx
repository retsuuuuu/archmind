import React, { useState } from 'react';
import { HLD_SECTIONS } from '../constants';
import type { HldSectionKey } from '../types';

interface FieldSelectionProps {
    initialSelectedKeys: HldSectionKey[];
    onSubmit: (selectedKeys: HldSectionKey[]) => void;
    onBack: () => void;
}

const FieldSelection: React.FC<FieldSelectionProps> = ({ initialSelectedKeys, onSubmit, onBack }) => {
    const [selectedKeys, setSelectedKeys] = useState<Set<HldSectionKey>>(new Set(initialSelectedKeys));

    const handleToggle = (key: HldSectionKey) => {
        setSelectedKeys(prev => {
            const newSet = new Set(prev);
            if (newSet.has(key)) {
                newSet.delete(key);
            } else {
                newSet.add(key);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => {
        if (selectedKeys.size === HLD_SECTIONS.length) {
            setSelectedKeys(new Set()); // Deselect all
        } else {
            setSelectedKeys(new Set(HLD_SECTIONS.map(s => s.key))); // Select all
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(Array.from(selectedKeys));
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-4xl bg-gray-800 rounded-2xl shadow-2xl p-8 space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-white">Selecione as Seções do HLD</h1>
                    <p className="mt-2 text-lg text-gray-400">Escolha quais seções você deseja documentar neste projeto.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="border-t border-b border-gray-700 py-4 mb-6">
                        <div className="flex justify-end mb-4">
                            <button
                                type="button"
                                onClick={handleSelectAll}
                                className="text-sm font-medium text-blue-400 hover:text-blue-300"
                            >
                                {selectedKeys.size === HLD_SECTIONS.length ? 'Desmarcar Todos' : 'Marcar Todos'}
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {HLD_SECTIONS.map(section => (
                                <label
                                    key={section.key}
                                    className="flex items-center space-x-3 p-3 bg-gray-700/60 rounded-lg cursor-pointer hover:bg-gray-700 transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedKeys.has(section.key)}
                                        onChange={() => handleToggle(section.key)}
                                        className="h-5 w-5 rounded bg-gray-600 border-gray-500 text-blue-500 focus:ring-blue-600 focus:ring-offset-gray-800"
                                    />
                                    <span className="text-gray-200 text-sm font-medium">{section.title}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
                         <button
                            type="button"
                            onClick={onBack}
                            className="w-full sm:w-auto flex justify-center py-3 px-6 border border-gray-600 text-base font-medium rounded-md text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition-colors"
                        >
                            &larr; Voltar
                        </button>
                        <button
                            type="submit"
                            className="w-full sm:w-auto flex justify-center py-3 px-6 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-800 transition-transform transform hover:scale-105"
                        >
                            Continuar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FieldSelection;
