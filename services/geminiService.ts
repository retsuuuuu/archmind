import { GoogleGenAI, Type } from "@google/genai";
import type { ProjectData, ScreenData, HldSectionKey, HldSectionData } from '../types';
import { HLD_SECTIONS } from "../constants";


if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const handleApiError = (error: unknown): string => {
    console.error("Erro ao chamar a API Gemini:", error);
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            return "Erro: A chave de API fornecida não é válida. Verifique a sua configuração.";
        }
        if (error.message.includes('deadline')) {
            return "Erro: A requisição demorou demais para responder (timeout). Tente novamente.";
        }
    }
    return "Ocorreu um erro ao gerar o conteúdo. Por favor, tente novamente.";
}

export const generateHldSectionContent = async (
    projectData: ProjectData,
    screen: ScreenData,
    sectionTitle: string
): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("A chave da API do Google não foi configurada.");
    }

    const screenObjective = screen.sections.objective.content;
    if (!screenObjective) {
        throw new Error("O 'Objetivo da Tela' deve ser preenchido antes de usar a IA para gerar outras seções.");
    }

    const prompt = `
        Você é um especialista em documentação funcional e de alto nível (HLD) para sistemas e aplicativos mobile e web.
        Sua tarefa é gerar o conteúdo para a seção "${sectionTitle}" de um documento HLD.

        **Contexto do Projeto:**
        - **Nome do Projeto:** ${projectData.name}
        - **Objetivo Geral:** ${projectData.objective}
        - **Escopo:** ${projectData.scope}

        **Contexto da Tela Atual:**
        - **Nome da Tela:** ${screen.name}
        - **Objetivo da Tela:** ${screenObjective}

        Gere uma descrição detalhada, técnica e clara para a seção **"${sectionTitle}"**.
        Siga as melhores práticas para documentação funcional. Por exemplo:
        - Para "Fluxo Principal", descreva a sequência de passos numerada.
        - Para "Campos", liste os campos com nome, tipo e se é obrigatório. Inclua o botão "Voltar".
        - Para "Fluxo de Exceção", inclua o cenário do usuário clicando no botão "Voltar".

        O resultado deve ser **apenas o texto para preencher esta seção**, sem incluir o título da seção ou qualquer formatação como Markdown. A resposta deve ser direta ao ponto e pronta para ser inserida no documento.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.5,
                topP: 0.95,
            }
        });
        return response.text;
    } catch (error) {
        throw new Error(handleApiError(error));
    }
};

const hldSectionSchema = {
    type: Type.OBJECT,
    properties: {
        content: { type: Type.STRING, description: 'O conteúdo textual detalhado para a seção do HLD.' }
    },
    required: ['content']
};


export const generateAllScreensContent = async (
    projectData: ProjectData,
    screenNames: string[],
    selectedSectionKeys: HldSectionKey[]
): Promise<Partial<ScreenData>[]> => {
     if (!process.env.API_KEY) {
        throw new Error("A chave da API do Google não foi configurada.");
    }
    
    const selectedSectionsSchema = selectedSectionKeys.reduce((acc, key) => {
        acc[key] = hldSectionSchema;
        return acc;
    }, {} as Record<string, unknown>);

    const dynamicFullHldSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: 'O nome da tela/funcionalidade.' },
                sections: {
                    type: Type.OBJECT,
                    properties: selectedSectionsSchema,
                    required: selectedSectionKeys
                }
            },
            required: ['name', 'sections']
        }
    };

    const selectedSectionTitles = HLD_SECTIONS
        .filter(s => selectedSectionKeys.includes(s.key))
        .map(s => s.title);

    const prompt = `
        Você é um arquiteto de sistemas e especialista em documentação funcional (HLD). Sua tarefa é gerar um HLD completo em formato JSON estruturado, com base nas regras de alto nível e no contexto do projeto fornecidos.

        **Contexto do Projeto:**
        - Nome: ${projectData.name}
        - Objetivo: ${projectData.objective}
        - Escopo: ${projectData.scope}

        **Telas a serem documentadas:**
        ${screenNames.join(', ')}

        **Regras de Negócio Globais e Contexto Visual:**
        ${projectData.globalBusinessRules.content}
        (As imagens anexadas fornecem contexto visual adicional para estas regras, como diagramas de fluxo, mockups ou wireframes. Use-as para entender melhor a lógica necessária.)

        **INSTRUÇÕES CRÍTICAS:**
        1.  Para CADA tela, gere o conteúdo APENAS para as seções a seguir: ${selectedSectionTitles.join(', ')}. NÃO inclua nenhuma outra seção.
        2.  **Botão Voltar:** Se as seções 'Campos' e 'Fluxo de Exceção' forem solicitadas, você DEVE documentar um "Botão Voltar" em CADA tela. Inclua-o na seção 'Campos' e descreva seu comportamento na seção 'Fluxo de Exceção' (Ex: "Usuário clica no Botão Voltar e retorna à tela anterior sem salvar nenhuma alteração.").
        3.  **Formato da Resposta:** Sua resposta DEVE ser um objeto JSON VÁLIDO que se conforme estritamente ao schema fornecido. A resposta deve ser APENAS o JSON, sem nenhum texto ou formatação markdown adicional.
        4.  Seja detalhado, técnico e claro em cada seção, como um documento de HLD profissional.
    `;

    const textPart = { text: prompt };
    const imageParts = projectData.globalBusinessRules.images.map(img => ({
        inlineData: {
            mimeType: img.file.type,
            data: img.dataUrl.split(',')[1],
        },
    }));

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [textPart, ...imageParts] },
            config: {
                responseMimeType: "application/json",
                responseSchema: dynamicFullHldSchema,
                temperature: 0.6,
                topP: 0.95,
            }
        });
        
        // Gemini may return a string that needs parsing, or a direct object.
        const resultText = response.text.trim();
        const parsedResult = JSON.parse(resultText);

        // Ensure the result is an array
        if (!Array.isArray(parsedResult)) {
            throw new Error("A resposta da IA não foi um array de telas válido.");
        }
        
        return parsedResult;

    } catch (error) {
       throw new Error(handleApiError(error));
    }
};
