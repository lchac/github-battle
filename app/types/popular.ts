import type { Repo } from '../schemas/github'

export type LanguageKeys = 'All' | 'JavaScript' | 'Ruby' | 'Java' | 'CSS' | 'Python'
export const languages: LanguageKeys[] = ['All', 'JavaScript', 'Ruby', 'Java', 'CSS', 'Python']

export interface ILanguagesNavProps {
    selected: LanguageKeys,
    onUpdateLanguage: (language: LanguageKeys) => void
}

export type IRepo = Repo

export interface IReposGridProps {
    repos?: IRepo[]
}

export enum EPopularActionType {
    success = 'success',
    error = 'error'
}

export type PopularActionType = EPopularActionType.success | EPopularActionType.error
export interface IPopularAction {
    type: PopularActionType
    selectedLanguage: LanguageKeys
    repos?: IRepo[]
    error?: string
}

export type PopularAction = {
    type: EPopularActionType.success
    selectedLanguage: LanguageKeys
    repos?: IRepo[]
} | {
    type: EPopularActionType.error
    error: string
    selectedLanguage?: never
}

export type IPopularState = {
    error: string | undefined | null
} & Partial<Record<LanguageKeys, IRepo[]>>