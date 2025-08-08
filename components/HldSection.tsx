import React, { useRef } from 'react';
import type { HldSectionData } from '../types';
import SparklesIcon from './icons/SparklesIcon';
import SpinnerIcon from './icons/SpinnerIcon';
import ImageIcon from './icons/ImageIcon';
import PaperclipIcon from './icons/PaperclipIcon';
import TrashIcon from './icons/TrashIcon';

interface HldSectionProps {
    sectionInfo: { key: string; title: string; placeholder: string; };
    sectionData: HldSectionData;
    onContentChange: (value: string) => void;
    onGenerateClick: () => void;
    isLoading: boolean;
    isObjective: boolean;
    isObjectiveFilled: boolean;
    onAddImage: (file: File) => void;
    onRemoveImage: (imageId: string) => void;
    onUpdateImageCaption: (imageId: string, caption: string) => void;
    onAddFile: (file: File) => void;
    onRemoveFile: (fileId: string) => void;
}

const HldSection: React.FC<HldSectionProps> = ({
    sectionInfo,
    sectionData,
    onContentChange,
    onGenerateClick,
    isLoading,
    isObjective,
    isObjectiveFilled,
    onAddImage,
    onRemoveImage,
    onUpdateImageCaption,
    onAddFile,
    onRemoveFile,
}) => {
    const isGenerationDisabled = !isObjective && !isObjectiveFilled;
    const imageInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onAddImage(e.target.files[0]);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onAddFile(e.target.files[0]);
        }
    };

    return (
        <div className="bg-gray-800 p-5 rounded-lg shadow-md transition-all duration-300 ease-in-out">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold text-white">{sectionInfo.title}</h3>
                 <button
                    onClick={onGenerateClick}
                    disabled={isLoading || isGenerationDisabled}
                    className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 ${
                        isLoading 
                            ? 'bg-gray-600 text-gray-400 cursor-wait'
                            : isGenerationDisabled
                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-500 transform hover:scale-105'
                    }`}
                    title={isGenerationDisabled ? "Preencha o 'Objetivo da Tela' para habilitar a IA" : "Gerar com IA"}
                >
                    {isLoading ? (<><SpinnerIcon />Gerando...</>) : (<><SparklesIcon />Gerar com IA</>)}
                </button>
            </div>
            <textarea
                value={sectionData.content}
                onChange={(e) => onContentChange(e.target.value)}
                placeholder={sectionInfo.placeholder}
                rows={sectionData.content.split('\n').length < 5 ? 5 : sectionData.content.split('\n').length + 1}
                className="w-full bg-gray-700 border-gray-600 rounded-md text-gray-200 p-3 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 focus:shadow-outline-blue mb-4"
                style={{ minHeight: '120px' }}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {/* Image Attachments */}
                <div>
                    <h4 className="font-semibold text-gray-300 mb-2 flex items-center gap-2"><ImageIcon /> Imagens ({sectionData.images.length}/3)</h4>
                    <div className="space-y-3">
                        {sectionData.images.map(image => (
                            <div key={image.id} className="bg-gray-700 p-2 rounded-lg flex items-start gap-3">
                                <img src={image.dataUrl} alt={image.caption || 'Preview'} className="w-20 h-20 object-cover rounded-md" />
                                <div className="flex-grow">
                                    <input type="text" value={image.caption} onChange={(e) => onUpdateImageCaption(image.id, e.target.value)} placeholder="Adicionar legenda..." className="w-full bg-gray-600 border-gray-500 text-sm rounded-md p-1.5 mb-2"/>
                                    <button onClick={() => onRemoveImage(image.id)} className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1"><TrashIcon /> Remover</button>
                                </div>
                            </div>
                        ))}
                         {sectionData.images.length < 3 && (
                            <>
                                <input type="file" accept="image/*" ref={imageInputRef} onChange={handleImageUpload} className="hidden" />
                                <button onClick={() => imageInputRef.current?.click()} className="w-full border-2 border-dashed border-gray-600 text-gray-400 rounded-lg p-3 text-sm hover:bg-gray-700 hover:border-gray-500 transition-colors">
                                    + Adicionar Imagem
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* File Attachments */}
                <div>
                    <h4 className="font-semibold text-gray-300 mb-2 flex items-center gap-2"><PaperclipIcon /> Anexos ({sectionData.files.length}/3)</h4>
                    <div className="space-y-2">
                        {sectionData.files.map(file => (
                            <div key={file.id} className="bg-gray-700 p-2 rounded-md flex justify-between items-center text-sm">
                                <span className="text-gray-300 truncate" title={file.name}>{file.name}</span>
                                <button onClick={() => onRemoveFile(file.id)} className="text-red-400 hover:text-red-300"><TrashIcon /></button>
                            </div>
                        ))}
                        {sectionData.files.length < 3 && (
                             <>
                                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                                <button onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-gray-600 text-gray-400 rounded-lg p-3 text-sm hover:bg-gray-700 hover:border-gray-500 transition-colors">
                                    + Adicionar Arquivo
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HldSection;
