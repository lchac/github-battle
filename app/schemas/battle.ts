import { z } from 'zod'
import { githubUsernameSchema } from './github'

// Query string of /battle/results, e.g. ?playerOne=octocat&playerTwo=torvalds
export const battleParamsSchema = z.object({
    playerOne: githubUsernameSchema,
    playerTwo: githubUsernameSchema,
})

export type BattleParams = z.infer<typeof battleParamsSchema>
