import {it,expect} from 'vitest'
import {inviteCode,inviteXp,inviteLink} from '../lib/cohort/invite'
it('requires a random UUID and shares only the invite code',()=>{
 const code='ef2a61e6-022f-40ef-8384-690801409abc'
 expect(inviteCode(code)).toBe(code)
 for(const bad of ['1234','https://example.com',code+'&redirect=evil',null,[code]])expect(inviteCode(bad)).toBeNull()
 expect(new URL(inviteLink(code)).search).toBe('?ref='+code)
})
it('caps sponsor bonuses independently of welcome XP',()=>{
 expect(inviteXp(0,false)).toBe(0)
 expect(inviteXp(1,true)).toBe(50)
 expect(inviteXp(11,false)).toBe(250)
 expect(inviteXp(11,true)).toBe(275)
})
