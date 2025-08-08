export enum AppState {
    SETUP,
    FIELD_SELECTION,
    EDITING,
    VIEWING,
    GENERATING, // For full-screen loading state
}

export type HldSectionKey =
    | 'objective'
    | 'fields'
    | 'processes'
    | 'integrations'
    | 'inputData'
    | 'outputData'
    | 'validation'
    | 'mainFlow'
    | 'alternativeFlow'
    | 'exceptionFlow'
    | 'generalRules'
    | 'businessRules'
    | 'standardMessages'
    | 'errorMessages'
    | 'assumptions';

export interface ImageAttachment {
    id: string;
    dataUrl: string; // base64
    caption: string;
    file: File;
    width: number;
    height: number;
}

export interface FileAttachment {
    id: string;
    name: string;
    type: string;
    file: File;
}

export interface HldSectionData {
    content: string;
    images: ImageAttachment[];
    files: FileAttachment[];
}

export interface ScreenData {
    id: string;
    name: string;
    sections: Record<HldSectionKey, HldSectionData>;
    isLoadingSection: HldSectionKey | null;
}

export interface ProjectData {
    name: string;
    objective: string;
    scope: string;
    globalBusinessRules: HldSectionData;
}
