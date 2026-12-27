import {it,expect,vi} from 'vitest'
import {readOnceMore} from '../lib/cohort/read'
it('recovers after a cancelled read',async()=>{
 const read=vi.fn().mockRejectedValueOnce({code:'57014'}).mockResolvedValueOnce(42)
 expect(await readOnceMore(read)).toBe(42)
 expect(read).toHaveBeenCalledTimes(2)
})
it('stops after one retry and does not retry permission failures',async()=>{
 for(const [code,calls] of [['QUERY_TIMEOUT',2],['CONNECTION_DESTROYED',2],['42501',1]] as const){
 const read=vi.fn().mockRejectedValue({code})
 await expect(readOnceMore(read)).rejects.toEqual({code})
 expect(read).toHaveBeenCalledTimes(calls)
 }
})
