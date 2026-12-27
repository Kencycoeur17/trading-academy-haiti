import {it,expect} from 'vitest'
import {focusLevel,searchMentor} from '../lib/mentor'
it('matches questions and abbreviations in both languages',()=>{
 for(const q of ['Kisa Stop Loss ye?','SL','stoploss','Que signifie stop-loss ?'])expect(searchMentor(q,true,[])[0].title).toContain('Stop Loss')
 expect(searchMentor('zzzzzz',false,[])).toEqual([])
 expect(searchMentor('machelakay',false,[{title:'Machelakay',body:'test',href:'/app/kou-plus'}])[0].body).toBe('test')
})
it('prioritizes the weakest recent score and otherwise the first incomplete level',()=>{
 expect(focusLevel([],[])).toBe(0)
 expect(focusLevel([{level:2,attempts:2,last_percent:40},{level:3,attempts:1,last_percent:60}],[0])).toBe(2)
 expect(focusLevel([], [0,1])).toBe(2)
})
