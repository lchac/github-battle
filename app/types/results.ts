import type { Profile } from '../schemas/github'
import type { Player } from '../utils/api'

export type IProfile = Profile
export type IPlayer = Player

export interface IProfileListProps {
    profile?: IProfile
}

export interface IResultsState {
    winner?: IPlayer
    loser?: IPlayer
    error: string | undefined | null
    loading: boolean
}

export enum EResultsActionType {
    success = 'success',
    error = 'error'
}

export type ResultsAction = {
    type: EResultsActionType.error
    message: string
    winner?: never
    loser?: never
} | {
    type: EResultsActionType.success
    winner: IPlayer
    loser: IPlayer
}