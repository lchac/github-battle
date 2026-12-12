import { z } from 'zod'

const username = z.string().trim().min(1)

// Query string of /battle/results, e.g. ?playerOne=octocat&playerTwo=torvalds
export const battleParamsSchema = z.object({
    playerOne: username,
    playerTwo: username,
})

export type BattleParams = z.infer<typeof battleParamsSchema>
