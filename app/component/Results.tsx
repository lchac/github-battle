import React from 'react';
import { battle, getErrorMessage } from '../utils/api'
import { battleParamsSchema } from '../schemas/battle'
import { FaCompass, FaBriefcase, FaUsers, FaUserFriends, FaUser } from 'react-icons/fa'
import Card from './Card'
import Loading from './Loading'
import Tooltip from './Tooltip'
import { Link, useSearchParams } from 'react-router'
import type { Profile } from '../schemas/github'
import type { Player } from '../utils/api'

type ProfileListProps = {
    profile: Profile
}

type ResultsState =
    | { status: 'loading' }
    | { status: 'error'; error: string }
    | { status: 'success'; winner: Player; loser: Player }

type ResultsAction =
    | { type: 'success'; winner: Player; loser: Player }
    | { type: 'error'; error: string }

function ProfileList({ profile }: ProfileListProps) {
    return (
        <ul className='card-list'>
            <li>
                <FaUser color='rgb(239,115,115)' size={22} />
                {profile.name}
            </li>
            {profile.location && (
                <li>
                    <Tooltip text="User's location">
                        <FaCompass color='rgb(144,115,255)' size={22} />
                        {profile.location}
                    </Tooltip>
                </li>
            )}
            {profile.company && (
                <li>
                    <Tooltip text="User's company">
                        <FaBriefcase color='#795548' size={22} />
                        {profile.company}
                    </Tooltip>
                </li>
            )}
            <li>
                <FaUsers color='rgb(129,195,245)' size={22} />
                {profile.followers.toLocaleString()} followers
            </li>
            <li>
                <FaUserFriends color='rgb(64,183,95)' size={22} />
                {profile.following.toLocaleString()} following
            </li>
        </ul>
    )
}


function battleReducer(_state: ResultsState, action: ResultsAction): ResultsState {
    switch (action.type) {
        case 'success':
            return { status: 'success', winner: action.winner, loser: action.loser }
        case 'error':
            return { status: 'error', error: action.error }
    }
}

export default function Results() {
    const [state, dispatch] = React.useReducer(battleReducer, { status: 'loading' })
    const [searchParams] = useSearchParams()
    const params = battleParamsSchema.safeParse({
        playerOne: searchParams.get('playerOne'),
        playerTwo: searchParams.get('playerTwo'),
    })
    const playerOne = params.success ? params.data.playerOne : null
    const playerTwo = params.success ? params.data.playerTwo : null

    React.useEffect(() => {
        if (playerOne === null || playerTwo === null) {
            dispatch({ type: 'error', error: 'Pick two players to battle.' })
            return
        }

        let ignore = false

        battle(playerOne, playerTwo)
            .then(([winner, loser]) => {
                if (!ignore) dispatch({ type: 'success', winner, loser })
            })
            .catch((error: unknown) => {
                if (!ignore) dispatch({ type: 'error', error: getErrorMessage(error) })
            })

        return () => {
            ignore = true
        }
    }, [playerOne, playerTwo])

    if (state.status === 'loading') {
        return <Loading text='Battling' />
    }

    if (state.status === 'error') {
        return (
            <p className='center-text error'>{state.error}</p>
        )
    }

    const { winner, loser } = state
    const isTie = winner.score === loser.score

    return (
        <React.Fragment>
            <div className='grid space-around container-sm'>
                <Card
                    header={isTie ? 'Tie' : 'Winner'}
                    subheader={`Score: ${winner.score.toLocaleString()}`}
                    avatar={winner.profile.avatar_url}
                    href={winner.profile.html_url}
                    name={winner.profile.login}>
                    <ProfileList profile={winner.profile} />
                </Card>
                <Card
                    header={isTie ? 'Tie' : 'Loser'}
                    subheader={`Score: ${loser.score.toLocaleString()}`}
                    avatar={loser.profile.avatar_url}
                    href={loser.profile.html_url}
                    name={loser.profile.login}>
                    <ProfileList profile={loser.profile} />
                </Card>
            </div>
            <Link
                to='/battle'
                className='btn dark-btn btn-space'>
                Reset
            </Link>
        </React.Fragment>
    )
}
