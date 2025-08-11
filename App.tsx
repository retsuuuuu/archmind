import React, { useState, useCallback } from 'react';
// Importações corrigidas para usar caminhos relativos
import { AppState, ProjectData, ScreenData, HldSectionKey, HldSectionData, ImageAttachment, FileAttachment } from './types';
import { HLD_SECTIONS } from './constants';
import ProjectSetup from './components/ProjectSetup';
import FieldSelection from './components/FieldSelection';
import HldEditor from './components/HldEditor';
import HldDocumentView from './components/HldDocumentView';
import { generateHldSectionContent, generateAllScreensContent } from './services/geminiService';
import SpinnerIcon from './components/icons/SpinnerIcon';

const initialProjectData: ProjectData = {
    name: '',
    objective: '',
    scope: '',
    globalBusinessRules: {
        content: '',
        images: [],
        files: [],
    }
};

const createEmptyScreen = (name: string): ScreenData => {
    const sections = HLD_SECTIONS.reduce((acc, section) => {
        acc[section.key] = { content: '', images: [], files: [], userStory: '' };
        return acc;
    }, {} as Record<HldSectionKey, HldSectionData>);

    return { id: crypto.randomUUID(), name, sections, isLoadingSection: null };
};

const allSectionKeys = HLD_SECTIONS.map(s => s.key);

function App() {
    const [appState, setAppState] = useState<AppState>(AppState.SETUP);
    const [projectData, setProjectData] = useState<ProjectData>(initialProjectData);
    const [screens, setScreens] = useState<ScreenData[]>([]);
    const [screenNames, setScreenNames] = useState<string[]>([]);
    const [selectedSectionKeys, setSelectedSectionKeys] = useState<HldSectionKey[]>(allSectionKeys);
    const [currentScreenIndex, setCurrentScreenIndex] = useState<number>(0);
    const [notification, setNotification] = useState<string | null>(null);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 4000);
    };

    const handleProjectSetupSubmit = useCallback((data: ProjectData, names: string[]) => {
        setProjectData(data);
        setScreenNames(names);
        setScreens(names.map(name => createEmptyScreen(name)));
        setAppState(AppState.FIELD_SELECTION);
    }, []);

    const handleFieldSelectionSubmit = useCallback(async (selectedKeys: HldSectionKey[]) => {
        setSelectedSectionKeys(selectedKeys);
        const hasGlobalRules = projectData.globalBusinessRules.content.trim() !== '' || projectData.globalBusinessRules.images.length > 0;

        if (hasGlobalRules && process.env.API_KEY) {
            setAppState(AppState.GENERATING);
            try {
                const generatedData = await generateAllScreensContent(projectData, screenNames, selectedKeys);
                const fullScreens = generatedData.map((screen: any) => ({
                    ...createEmptyScreen(screen.name), 
                    sections: HLD_SECTIONS.reduce((acc, sectionInfo) => {
                        acc[sectionInfo.key] = {
                            content: screen.sections[sectionInfo.key]?.content || '',
                            images: [],
                            files: [],
                            userStory: ''
                        };
                        return acc;
                    }, {} as Record<HldSectionKey, HldSectionData>),
                }));

                setScreens(fullScreens);
                setCurrentScreenIndex(0);
                setAppState(AppState.EDITING);
                showNotification("HLD inicial gerado com sucesso pela IA!");

            } catch (error) {
                console.error(error);
                showNotification(error instanceof Error ? error.message : "Falha ao gerar HLD completo. Iniciando com telas em branco.");
                setScreens(screenNames.map(name => createEmptyScreen(name)));
                setCurrentScreenIndex(0);
                setAppState(AppState.EDITING);
            }
        } else {
            setScreens(screenNames.map(name => createEmptyScreen(name)));
            setCurrentScreenIndex(0);
            setAppState(AppState.EDITING);
        }
    }, [projectData, screenNames]);

    const updateScreenSection = (screenId: string, sectionKey: HldSectionKey, updatedSectionData: Partial<HldSectionData>) => {
        setScreens(prevScreens =>
            prevScreens.map(screen =>
                screen.id === screenId
                    ? { ...screen, sections: { ...screen.sections, [sectionKey]: { ...screen.sections[sectionKey], ...updatedSectionData } } }
                    : screen
            )
        );
    };

    const handleUpdateSectionContent = useCallback((screenId: string, sectionKey: HldSectionKey, content: string) => {
        updateScreenSection(screenId, sectionKey, { content });
    }, []);
    
    const handleUpdateUserStory = useCallback((screenId: string, sectionKey: HldSectionKey, userStory: string) => {
        updateScreenSection(screenId, sectionKey, { userStory });
    }, []);


    const handleAddAttachment = (file: File, type: 'image' | 'file', screenId: string, sectionKey: HldSectionKey) => {
         const reader = new FileReader();
         reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            if (!dataUrl) return;

             setScreens(prevScreens => prevScreens.map(screen => {
                if (screen.id !== screenId) return screen;
                
                const section = screen.sections[sectionKey];
                let updatedImages = section.images;
                let updatedFiles = section.files;

                if (type === 'image') {
                     const img = new Image();
                     img.onload = () => {
                         const newImage: ImageAttachment = { id: crypto.randomUUID(), dataUrl, caption: '', file, width: img.naturalWidth, height: img.naturalHeight };
                         updatedImages = [...section.images, newImage];
                         updateScreenSection(screenId, sectionKey, { images: updatedImages });
                     };
                     img.src = dataUrl;
                     return screen; 
                } else {
                    const newFile: FileAttachment = { id: crypto.randomUUID(), name: file.name, type: file.type, file };
                    updatedFiles = [...section.files, newFile];
                }
                
                return { ...screen, sections: { ...screen.sections, [sectionKey]: { ...section, images: updatedImages, files: updatedFiles } } };
            }));
        };
        reader.readAsDataURL(file);
    };

    const handleAddImage = useCallback((screenId: string, sectionKey: HldSectionKey, file: File) => {
       handleAddAttachment(file, 'image', screenId, sectionKey);
    }, []);

    const handleAddFile = useCallback((screenId: string, sectionKey: HldSectionKey, file: File) => {
        handleAddAttachment(file, 'file', screenId, sectionKey);
    }, []);


    const handleRemoveImage = useCallback((screenId: string, sectionKey: HldSectionKey, imageId: string) => {
        setScreens(prev => prev.map(s => s.id === screenId ? { ...s, sections: { ...s.sections, [sectionKey]: { ...s.sections[sectionKey], images: s.sections[sectionKey].images.filter(img => img.id !== imageId) } } } : s));
    }, []);

    const handleUpdateImageCaption = useCallback((screenId: string, sectionKey: HldSectionKey, imageId: string, caption: string) => {
        setScreens(prev => prev.map(s => s.id === screenId ? { ...s, sections: { ...s.sections, [sectionKey]: { ...s.sections[sectionKey], images: s.sections[sectionKey].images.map(img => img.id === imageId ? { ...img, caption } : img) } } } : s));
    }, []);

    const handleRemoveFile = useCallback((screenId: string, sectionKey: HldSectionKey, fileId: string) => {
        setScreens(prev => prev.map(s => s.id === screenId ? { ...s, sections: { ...s.sections, [sectionKey]: { ...s.sections[sectionKey], files: s.sections[sectionKey].files.filter(f => f.id !== fileId) } } } : s));
    }, []);

    const handleGenerateContent = useCallback(async (screenId: string, sectionKey: HldSectionKey) => {
        const currentScreen = screens.find(s => s.id === screenId);
        if (!currentScreen) return;

        if (!process.env.API_KEY) {
            showNotification("Funcionalidade de IA desabilitada. A API_KEY não foi configurada.");
            return;
        }

        if (sectionKey !== 'objective' && !currentScreen.sections.objective.content) {
            showNotification("Por favor, preencha o 'Objetivo da Tela' primeiro.");
            return;
        }

        setScreens(prev => prev.map(s => s.id === screenId ? { ...s, isLoadingSection: sectionKey } : s));

        try {
            const sectionInfo = HLD_SECTIONS.find(s => s.key === sectionKey);
            if (!sectionInfo) return;

            const content = await generateHldSectionContent(projectData, currentScreen, sectionInfo.title);
            handleUpdateSectionContent(screenId, sectionKey, content);
            showNotification(`Conteúdo para "${sectionInfo.title}" gerado com sucesso!`);
        } catch (error) {
            console.error(error);
            showNotification(error instanceof Error ? error.message : "Falha ao gerar conteúdo.");
        } finally {
            setScreens(prev => prev.map(s => s.id === screenId ? { ...s, isLoadingSection: null } : s));
        }
    }, [projectData, screens, handleUpdateSectionContent]);

    const renderContent = () => {
        switch (appState) {
            case AppState.SETUP:
                return <ProjectSetup initialData={projectData} onSubmit={handleProjectSetupSubmit} />;
            case AppState.FIELD_SELECTION:
                return <FieldSelection
                            initialSelectedKeys={selectedSectionKeys}
                            onSubmit={handleFieldSelectionSubmit}
                            onBack={() => setAppState(AppState.SETUP)}
                        />;
            case AppState.GENERATING:
                return (
                    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
                        <SpinnerIcon />
                        <h2 className="text-2xl font-bold mt-4">A IA está construindo sua documentação...</h2>
                        <p className="text-gray-400 mt-2">Isso pode levar um momento. Por favor, aguarde.</p>
                    </div>
                );
            case AppState.EDITING:
                return (
                    <HldEditor
                        projectData={projectData}
                        screens={screens}
                        currentScreenIndex={currentScreenIndex}
                        selectedSectionKeys={selectedSectionKeys}
                        onScreenSelect={setCurrentScreenIndex}
                        onUpdateSectionContent={handleUpdateSectionContent}
                        onUpdateUserStory={handleUpdateUserStory}
                        onAddImage={handleAddImage}
                        onRemoveImage={handleRemoveImage}
                        onUpdateImageCaption={handleUpdateImageCaption}
                        onAddFile={handleAddFile}
                        onRemoveFile={handleRemoveFile}
                        onGenerateContent={handleGenerateContent}
                        onViewDocument={() => setAppState(AppState.VIEWING)}
                        onBackToSelectFields={() => setAppState(AppState.FIELD_SELECTION)}
                    />
                );
            case AppState.VIEWING:
                return <HldDocumentView projectData={projectData} screens={screens} onBack={() => setAppState(AppState.EDITING)} />;
            default:
                return <div>Estado inválido</div>;
        }
    };

    return (
        <div className="min-h-screen">
            {notification && (
                <div className="fixed top-5 right-5 bg-blue-600 text-white py-2 px-4 rounded-lg shadow-lg z-50 animate-fade-in-out">
                    {notification}
                </div>
            )}
            {renderContent()}
        </div>
    );
}

export default App;
