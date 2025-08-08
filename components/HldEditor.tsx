import React from 'react';
import type { ProjectData, ScreenData, HldSectionKey, ImageAttachment, FileAttachment } from '../types';
import { HLD_SECTIONS } from '../constants';
import HldSection from './HldSection';

interface HldEditorProps {
    projectData: ProjectData;
    screens: ScreenData[];
    currentScreenIndex: number;
    selectedSectionKeys: HldSectionKey[];
    onScreenSelect: (index: number) => void;
    onUpdateSectionContent: (screenId: string, sectionKey: HldSectionKey, value: string) => void;
    onAddImage: (screenId: string, sectionKey: HldSectionKey, file: File) => void;
    onRemoveImage: (screenId: string, sectionKey: HldSectionKey, imageId: string) => void;
    onUpdateImageCaption: (screenId: string, sectionKey: HldSectionKey, imageId: string, caption: string) => void;
    onAddFile: (screenId: string, sectionKey: HldSectionKey, file: File) => void;
    onRemoveFile: (screenId: string, sectionKey: HldSectionKey, fileId: string) => void;
    onGenerateContent: (screenId: string, sectionKey: HldSectionKey) => Promise<void>;
    onViewDocument: () => void;
    onBackToSelectFields: () => void;
}

const HldEditor: React.FC<HldEditorProps> = ({
    projectData,
    screens,
    currentScreenIndex,
    selectedSectionKeys,
    onScreenSelect,
    onUpdateSectionContent,
    onAddImage,
    onRemoveImage,
    onUpdateImageCaption,
    onAddFile,
    onRemoveFile,
    onGenerateContent,
    onViewDocument,
    onBackToSelectFields,
}) => {
    const currentScreen = screens[currentScreenIndex];
    const visibleSections = HLD_SECTIONS.filter(section => selectedSectionKeys.includes(section.key));

    if (!currentScreen) {
        return (
            <div className="flex h-screen bg-gray-900 text-gray-100 items-center justify-center">
                <p>Nenhuma tela selecionada ou disponível.</p>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100">
            {/* Sidebar */}
            <aside className="w-1/4 max-w-xs bg-gray-800 p-4 flex flex-col overflow-y-auto">
                <h2 className="text-xl font-bold text-white mb-2">{projectData.name}</h2>
                <p className="text-sm text-gray-400 mb-6">Selecione uma tela para editar.</p>
                <nav className="flex-grow space-y-2">
                    {screens.map((screen, index) => (
                        <button
                            key={screen.id}
                            onClick={() => onScreenSelect(index)}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
                                index === currentScreenIndex
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                            }`}
                        >
                            {screen.name}
                        </button>
                    ))}
                </nav>
                <div className="mt-auto pt-4 space-y-2">
                     <button
                        onClick={onBackToSelectFields}
                        className="w-full flex justify-center py-2 px-4 border border-gray-600 text-sm font-medium rounded-md text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-900"
                    >
                        &larr; Voltar à Seleção
                    </button>
                     <button
                        onClick={onViewDocument}
                        className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-900"
                    >
                        Gerar Documento Final
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold text-white mb-4">{currentScreen.name}</h1>
                    <div className="space-y-6">
                        {visibleSections.map((sectionInfo) => (
                            <HldSection
                                key={sectionInfo.key}
                                sectionInfo={sectionInfo}
                                sectionData={currentScreen.sections[sectionInfo.key]}
                                onContentChange={(value) => onUpdateSectionContent(currentScreen.id, sectionInfo.key, value)}
                                onGenerateClick={() => onGenerateContent(currentScreen.id, sectionInfo.key)}
                                onAddImage={(file) => onAddImage(currentScreen.id, sectionInfo.key, file)}
                                onRemoveImage={(imageId) => onRemoveImage(currentScreen.id, sectionInfo.key, imageId)}
                                onUpdateImageCaption={(imageId, caption) => onUpdateImageCaption(currentScreen.id, sectionInfo.key, imageId, caption)}
                                onAddFile={(file) => onAddFile(currentScreen.id, sectionInfo.key, file)}
                                onRemoveFile={(fileId) => onRemoveFile(currentScreen.id, sectionInfo.key, fileId)}
                                isLoading={currentScreen.isLoadingSection === sectionInfo.key}
                                isObjective={sectionInfo.key === 'objective'}
                                isObjectiveFilled={!!currentScreen.sections.objective.content}
                            />
                        ))}
                         {visibleSections.length === 0 && (
                            <div className="bg-gray-800 p-8 rounded-lg text-center">
                                <h3 className="text-xl font-semibold text-white">Nenhuma seção selecionada</h3>
                                <p className="text-gray-400 mt-2">Volte para a tela de seleção para escolher as seções que deseja documentar.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default HldEditor;
