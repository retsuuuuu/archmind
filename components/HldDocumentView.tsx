import React, { useState } from 'react';
import type { ProjectData, ScreenData } from '../types';
import { HLD_SECTIONS } from '../constants';
import DownloadIcon from './icons/DownloadIcon';
import SpinnerIcon from './icons/SpinnerIcon';
import { jsPDF } from 'jspdf';

interface HldDocumentViewProps {
    projectData: ProjectData;
    screens: ScreenData[];
    onBack: () => void;
}

const HldDocumentView: React.FC<HldDocumentViewProps> = ({ projectData, screens, onBack }) => {
    const [isExporting, setIsExporting] = useState(false);

    const handleExportToPdf = async () => {
        setIsExporting(true);
        
        const doc = new jsPDF({ orientation: 'l', unit: 'mm', format: 'a4' });
        const margin = 15;
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const contentW = pageW - margin * 2;
        let y = margin;
        
        const addFooter = () => {
            const pageCount = doc.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(`${projectData.name} - HLD`, margin, pageH - 8);
                doc.text(`Página ${i} de ${pageCount}`, pageW - margin, pageH - 8, { align: 'right' });
            }
        };

        const checkPageBreak = (height: number) => {
            if (y + height > pageH - margin) {
                doc.addPage();
                y = margin;
                return true;
            }
            return false;
        };

        // --- Capa ---
        doc.setFontSize(28);
        doc.setTextColor(40, 58, 80);
        doc.text(projectData.name, pageW / 2, pageH / 2 - 20, { align: 'center' });
        doc.setFontSize(16);
        doc.setTextColor(100);
        doc.text("Documento de Alto Nível (HLD)", pageW / 2, pageH / 2 - 10, { align: 'center' });
        doc.setFontSize(12);
        doc.text(new Date().toLocaleDateString('pt-BR'), pageW / 2, pageH / 2 + 5, { align: 'center' });
        
        // --- Sumário ---
        doc.addPage();
        y = margin;
        doc.setFontSize(22).setTextColor(40, 58, 80);
        doc.text("Sumário", margin, y);
        y += 15;

        doc.setFontSize(12).setTextColor(0);
        doc.text("1. Visão Geral do Projeto", margin, y); y += 7;
        doc.text("   1.1. Objetivo Geral", margin + 5, y); y += 7;
        doc.text("   1.2. Escopo do HLD", margin + 5, y); y += 10;
        doc.text("2. Funcionalidades Documentadas", margin, y); y += 7;
        screens.forEach((screen, index) => {
            if (y > pageH - margin - 10) { doc.addPage(); y = margin; }
            doc.text(`   2.${index + 1}. ${screen.name}`, margin + 5, y); y += 7;
        });
        
        // --- Conteúdo ---
        doc.addPage();
        y = margin;
        
        // Visão Geral
        doc.setFontSize(18).setTextColor(40, 58, 80); doc.text("1. Visão Geral do Projeto", margin, y); y += 10;
        doc.setFontSize(14).setTextColor(50); doc.text("1.1. Objetivo Geral", margin, y); y += 6;
        doc.setFontSize(11).setTextColor(0);
        const objectiveLines = doc.splitTextToSize(projectData.objective, contentW);
        checkPageBreak(objectiveLines.length * 5); doc.text(objectiveLines, margin, y); y += objectiveLines.length * 5 + 5;
        doc.setFontSize(14).setTextColor(50); doc.text("1.2. Escopo do HLD", margin, y); y += 6;
        doc.setFontSize(11).setTextColor(0);
        const scopeLines = doc.splitTextToSize(projectData.scope, contentW);
        checkPageBreak(scopeLines.length * 5); doc.text(scopeLines, margin, y); y += scopeLines.length * 5 + 5;
        
        // Funcionalidades
        for (const [index, screen] of screens.entries()) {
            if (!checkPageBreak(30)) { // Add page if not enough space for a new screen title
                 y = margin;
                 doc.addPage();
            }
            doc.setFontSize(18).setTextColor(40, 58, 80); doc.text(`Funcionalidade ${index + 1}: ${screen.name}`, margin, y); y += 10;

            for (const section of HLD_SECTIONS) {
                const sectionData = screen.sections[section.key];
                const hasText = sectionData.content && sectionData.content.trim() !== '';
                const hasImages = sectionData.images.length > 0;
                const hasFiles = sectionData.files.length > 0;

                if (hasText || hasImages || hasFiles) {
                    checkPageBreak(12);
                    doc.setFontSize(14).setTextColor(50); doc.text(section.title, margin, y); y += 8;
                    const sectionStartY = y;

                    // --- Layout com 2 colunas para texto e imagem ---
                    if (hasText && hasImages) {
                        const leftColW = contentW * 0.6;
                        const rightColW = contentW * 0.35;
                        const colGap = contentW * 0.05;
                        const rightColX = margin + leftColW + colGap;

                        // Calcular altura do texto
                        const textLines = doc.splitTextToSize(sectionData.content, leftColW);
                        const textHeight = textLines.length * 5;

                        // Calcular altura das imagens
                        let imagesHeight = 0;
                        sectionData.images.forEach(img => {
                            const aspectRatio = (img.width && img.height) ? img.height / img.width : 3 / 4;
                            const imgH = rightColW * aspectRatio;
                            imagesHeight += imgH + 2; // imagem + padding
                            if (img.caption) {
                                const captionLines = doc.splitTextToSize(`Legenda: ${img.caption}`, rightColW);
                                imagesHeight += captionLines.length * 3.5 + 2;
                            }
                            imagesHeight += 3; // Espaço entre imagens
                        });

                        const tallerHeight = Math.max(textHeight, imagesHeight);
                        checkPageBreak(tallerHeight);

                        // Renderizar texto
                        doc.setFontSize(11).setTextColor(0);
                        doc.text(textLines, margin, y);
                        
                        // Renderizar imagens
                        let imageY = y;
                        for (const img of sectionData.images) {
                            const aspectRatio = (img.width && img.height) ? img.height / img.width : 3 / 4;
                            const imgH = rightColW * aspectRatio;
                             try {
                                if (imageY + imgH > pageH - margin) {
                                    doc.addPage();
                                    y = margin;
                                    imageY = y;
                                }
                                doc.addImage(img.dataUrl, 'JPEG', rightColX, imageY, rightColW, imgH);
                                imageY += imgH + 2;
                                if (img.caption) {
                                    doc.setFontSize(9).setTextColor(120);
                                    const captionLines = doc.splitTextToSize(`Legenda: ${img.caption}`, rightColW);
                                    doc.text(captionLines, rightColX, imageY);
                                    imageY += captionLines.length * 3.5 + 2;
                                }
                            } catch (e) {
                                console.error(`Erro ao adicionar imagem ${img.file.name} ao PDF:`, e);
                                doc.setFontSize(9).setTextColor(255, 0, 0).text('[Erro ao carregar imagem]', rightColX, imageY);
                                imageY += 5;
                            }
                            imageY += 3;
                        }

                        y += tallerHeight + 10;

                    } else { // --- Layout de 1 coluna ---
                        if (hasText) {
                            doc.setFontSize(11).setTextColor(0);
                            const contentLines = doc.splitTextToSize(sectionData.content, contentW);
                            checkPageBreak(contentLines.length * 5);
                            doc.text(contentLines, margin, y);
                            y += contentLines.length * 5 + 5;
                        }
                        if (hasImages) {
                            for (const img of sectionData.images) {
                                const imgW = 120; // Aumentar a largura da imagem no modo paisagem
                                const aspectRatio = (img.width && img.height) ? img.height / img.width : 3 / 4;
                                const imgH = imgW * aspectRatio;
                                checkPageBreak(imgH + 10);
                                try {
                                    doc.addImage(img.dataUrl, 'JPEG', margin, y, imgW, imgH);
                                    y += imgH + 2;
                                    if (img.caption) {
                                        doc.setFontSize(9).setTextColor(120);
                                        const captionLines = doc.splitTextToSize(`Legenda: ${img.caption}`, contentW);
                                        checkPageBreak(captionLines.length * 4);
                                        doc.text(captionLines, margin, y);
                                        y += captionLines.length * 4 + 3;
                                    }
                                } catch (e) { console.error(`Erro ao adicionar imagem ${img.file.name} ao PDF:`, e); }
                                y += 5;
                            }
                        }
                    }

                    // --- Renderizar arquivos (sempre no final da seção) ---
                    if (hasFiles) {
                        checkPageBreak(10);
                        doc.setFontSize(11).setTextColor(0).setFont(undefined, 'bold');
                        doc.text("Arquivos Anexados:", margin, y); y+= 5;
                        doc.setFont(undefined, 'normal');
                        sectionData.files.forEach(file => {
                            checkPageBreak(5);
                            doc.text(`• ${file.name}`, margin + 5, y); y += 5;
                        });
                        y += 5;
                    }
                }
            }
        }

        addFooter();
        doc.save(`${projectData.name.replace(/\s/g, '_')}_HLD.pdf`);
        setIsExporting(false);
    };

    return (
        <div className="bg-gray-900 min-h-screen p-4 sm:p-8">
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-6 sticky top-0 py-4 bg-gray-900 z-10">
                    <button onClick={onBack} className="px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors">
                        &larr; Voltar ao Editor
                    </button>
                    <button onClick={handleExportToPdf} disabled={isExporting} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-500 transition-colors disabled:bg-gray-500 disabled:cursor-wait">
                        {isExporting ? <SpinnerIcon /> : <DownloadIcon />}
                        {isExporting ? 'Exportando...' : 'Exportar para PDF'}
                    </button>
                </div>
                <div className="bg-white text-gray-800 p-8 sm:p-12 rounded-lg shadow-2xl">
                    <header className="border-b-2 border-gray-300 pb-6 mb-8 text-center">
                        <h1 className="text-4xl font-extrabold text-gray-900">{projectData.name}</h1>
                        <p className="text-xl text-gray-600 mt-2">Documento de Alto Nível (HLD)</p>
                    </header>

                    <section className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-300 pb-2 mb-4">1. Visão Geral do Projeto</h2>
                        <div className="space-y-4 text-gray-700">
                            <div><h3 className="font-semibold text-lg">1.1. Objetivo Geral</h3><p className="whitespace-pre-wrap ml-4">{projectData.objective}</p></div>
                            <div><h3 className="font-semibold text-lg">1.2. Escopo do HLD</h3><p className="whitespace-pre-wrap ml-4">{projectData.scope}</p></div>
                        </div>
                    </section>
                    
                    <section className="mb-8"><h2 className="text-2xl font-bold text-gray-800 border-b border-gray-300 pb-2 mb-4">2. Sumário das Funcionalidades</h2><ul className="list-disc list-inside ml-4 space-y-1 text-gray-700">{screens.map(screen => <li key={screen.id}>{screen.name}</li>)}</ul></section>

                    {screens.map((screen, index) => (
                        <section key={screen.id} className="mb-10 page-break-before">
                            <h2 className="text-3xl font-bold text-gray-900 bg-gray-100 p-3 rounded-t-md border-b-4 border-blue-500">{`Funcionalidade ${index + 1}: ${screen.name}`}</h2>
                            <div className="space-y-6 pt-6 border border-t-0 border-gray-200 p-6 rounded-b-md">
                                {HLD_SECTIONS.map(section => {
                                    const sectionData = screen.sections[section.key];
                                    const hasText = sectionData.content && sectionData.content.trim() !== '';
                                    const hasImages = sectionData.images.length > 0;
                                    const hasFiles = sectionData.files.length > 0;
                                    const hasContent = hasText || hasImages || hasFiles;
                                    
                                    return hasContent && (
                                        <div key={section.key}>
                                            <h3 className="text-xl font-bold text-gray-800 mb-3">{section.title}</h3>
                                            <div className="bg-gray-50 p-4 rounded-md border border-gray-200 space-y-4">
                                                {hasText && hasImages ? (
                                                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                                                        <div className="md:col-span-3">
                                                            <p className="text-gray-700 whitespace-pre-wrap">{sectionData.content}</p>
                                                        </div>
                                                        <div className="md:col-span-2 space-y-4">
                                                            {sectionData.images.map(img => (
                                                                <figure key={img.id}>
                                                                    <img src={img.dataUrl} alt={img.caption || 'Imagem anexa'} className="w-full rounded-md border shadow-sm" />
                                                                    {img.caption && <figcaption className="text-sm text-gray-600 mt-1 italic text-center">{img.caption}</figcaption>}
                                                                </figure>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        {hasText && <p className="text-gray-700 whitespace-pre-wrap">{sectionData.content}</p>}
                                                        {hasImages && (
                                                            <div className="space-y-4">
                                                                {sectionData.images.map(img => (
                                                                    <figure key={img.id}>
                                                                        <img src={img.dataUrl} alt={img.caption || 'Imagem anexa'} className="max-w-full md:max-w-md rounded-md border shadow-sm" />
                                                                        {img.caption && <figcaption className="text-sm text-gray-600 mt-1 italic">{img.caption}</figcaption>}
                                                                    </figure>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </>
                                                )}

                                                {hasFiles && (
                                                     <div className="pt-4 border-t border-gray-200">
                                                         <h4 className="font-semibold text-gray-700">Arquivos Anexados:</h4>
                                                         <ul className="list-disc list-inside ml-4 text-gray-700 mt-1">
                                                            {sectionData.files.map(file => <li key={file.id}>{file.name}</li>)}
                                                         </ul>
                                                     </div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default HldDocumentView;