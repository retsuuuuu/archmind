import React, { useState } from 'react';
import type { ProjectData, HldSectionData, ImageAttachment } from '../types';
import ImageIcon from './icons/ImageIcon';
import TrashIcon from './icons/TrashIcon';

interface ProjectSetupProps {
    initialData: ProjectData;
    onSubmit: (projectData: ProjectData, screenNames: string[]) => void;
}

const ProjectSetup: React.FC<ProjectSetupProps> = ({ initialData, onSubmit }) => {
    const [projectData, setProjectData] = useState<ProjectData>({
        ...initialData,
        name: 'App de Vendas Mobile',
        objective: 'Criar um aplicativo para a força de vendas registrar pedidos em campo.',
        scope: 'O escopo deste HLD cobre as funcionalidades de Login, Catálogo de Produtos e Criação de Pedido.',
    });
    const [screenNames, setScreenNames] = useState<string[]>(['Tela de Login', 'Tela de Catálogo de Produtos', 'Tela de Criação de Pedido']);
    const [newScreenName, setNewScreenName] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProjectData(prev => ({ ...prev, [name]: value }));
    };

    const handleGlobalRulesContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const { value } = e.target;
        setProjectData(prev => ({ ...prev, globalBusinessRules: { ...prev.globalBusinessRules, content: value }}));
    };

    const handleAddGlobalRuleImage = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target?.result as string;
            if (!dataUrl) return;

            const img = new Image();
            img.onload = () => {
                const newImage: ImageAttachment = {
                    id: crypto.randomUUID(), dataUrl, caption: file.name, file,
                    width: img.naturalWidth, height: img.naturalHeight,
                };
                setProjectData(prev => ({ ...prev, globalBusinessRules: { ...prev.globalBusinessRules, images: [...prev.globalBusinessRules.images, newImage] }}));
            };
            img.src = dataUrl;
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveGlobalRuleImage = (imageId: string) => {
        setProjectData(prev => ({ ...prev, globalBusinessRules: { ...prev.globalBusinessRules, images: prev.globalBusinessRules.images.filter(img => img.id !== imageId) }}));
    };

    const handleAddScreen = () => {
        if (newScreenName.trim() && !screenNames.includes(newScreenName.trim())) {
            setScreenNames(prev => [...prev, newScreenName.trim()]);
            setNewScreenName('');
        }
    };

    const handleRemoveScreen = (index: number) => {
        setScreenNames(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (projectData.name && projectData.objective && screenNames.length > 0) {
            onSubmit(projectData, screenNames);
        } else {
            alert('Por favor, preencha todos os campos do projeto e adicione ao menos uma tela.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-4xl bg-gray-800 rounded-2xl shadow-2xl p-8 space-y-8">
                <div className="text-center">
                    <h1 className="text-4xl font-extrabold text-white">Gerador de HLD com IA</h1>
                    <p className="mt-2 text-lg text-gray-400">Preencha os dados do seu projeto para começar.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Project Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                             <label htmlFor="name" className="block text-sm font-medium text-gray-300">Nome do Projeto</label>
                            <input type="text" name="name" id="name" value={projectData.name} onChange={handleInputChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3" placeholder="Ex: Sistema de Gestão de Clientes" required />
                        </div>
                        <div>
                             <label htmlFor="objective" className="block text-sm font-medium text-gray-300">Objetivo Geral</label>
                            <textarea name="objective" id="objective" value={projectData.objective} onChange={handleInputChange} rows={3} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3" placeholder="Ex: Centralizar as informações dos clientes..." required />
                        </div>
                        <div>
                            <label htmlFor="scope" className="block text-sm font-medium text-gray-300">Escopo do HLD</label>
                            <textarea name="scope" id="scope" value={projectData.scope} onChange={handleInputChange} rows={3} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3" placeholder="Ex: Funcionalidades de cadastro, consulta..." required />
                        </div>
                    </div>

                    {/* Global Business Rules */}
                    <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                        <h3 className="text-lg font-medium text-white">Regras de Negócio Globais (Opcional)</h3>
                        <p className="text-sm text-gray-400 mb-4">Preencha para que a IA gere um rascunho completo do HLD. Anexe mockups ou diagramas se ajudar.</p>
                        <textarea
                            name="globalBusinessRules"
                            value={projectData.globalBusinessRules.content}
                            onChange={handleGlobalRulesContentChange}
                            rows={4}
                            className="w-full bg-gray-700 border-gray-600 rounded-md text-gray-200 p-3 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Descreva as principais regras, fluxos ou lógicas que se aplicam a todo o projeto."
                        />
                         <div className="mt-2">
                            <h4 className="font-semibold text-gray-300 mb-2 flex items-center gap-2 text-sm"><ImageIcon /> Imagens de Apoio ({projectData.globalBusinessRules.images.length}/3)</h4>
                             <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {projectData.globalBusinessRules.images.map(image => (
                                    <div key={image.id} className="relative group">
                                        <img src={image.dataUrl} alt={image.caption} className="w-full h-24 object-cover rounded-md"/>
                                        <button type="button" onClick={() => handleRemoveGlobalRuleImage(image.id)} className="absolute top-1 right-1 bg-black/50 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                ))}
                                {projectData.globalBusinessRules.images.length < 3 && (
                                    <>
                                        <input type="file" accept="image/*" id="global-image-upload" onChange={(e) => e.target.files && handleAddGlobalRuleImage(e.target.files[0])} className="hidden" />
                                        <label htmlFor="global-image-upload" className="flex items-center justify-center w-full h-24 border-2 border-dashed border-gray-600 text-gray-400 rounded-lg text-sm hover:bg-gray-700 hover:border-gray-500 transition-colors cursor-pointer">
                                            + Add Imagem
                                        </label>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Screens */}
                    <div className="space-y-4">
                         <h3 className="text-lg font-medium text-white">Telas / Funcionalidades a Documentar</h3>
                        <div className="space-y-2">
                           {screenNames.map((name, index) => (
                               <div key={index} className="flex items-center justify-between bg-gray-700 p-2 rounded-md">
                                   <span className="text-gray-200">{name}</span>
                                   <button type="button" onClick={() => handleRemoveScreen(index)} className="text-red-400 hover:text-red-300 font-bold">&times;</button>
                               </div>
                           ))}
                        </div>
                        <div className="flex gap-2">
                             <input type="text" value={newScreenName} onChange={(e) => setNewScreenName(e.target.value)} onKeyDown={(e) => {if(e.key === 'Enter'){e.preventDefault(); handleAddScreen()}}} className="flex-grow bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-3" placeholder="Adicionar nova tela/funcionalidade" />
                             <button type="button" onClick={handleAddScreen} className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800">Adicionar</button>
                        </div>
                    </div>

                    <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-800 transition-transform transform hover:scale-105">
                        Iniciar Geração do HLD
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ProjectSetup;
