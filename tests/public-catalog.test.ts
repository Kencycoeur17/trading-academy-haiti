import {describe,it,expect} from 'vitest'
import {FALLBACK_CATALOG,makeCatalog} from '@/lib/cohort/public-catalog'
import {withDeadline} from '@/lib/cohort/deadline'
describe('Public educational catalog',()=>{
 it('includes every core level and extra practice in local fallback',()=>{expect(FALLBACK_CATALOG.courses).toHaveLength(8);expect(FALLBACK_CATALOG.bank.length).toBeGreaterThanOrEqual(142)})
 it('keeps core content when no published rows are available',()=>{expect(makeCatalog([]).courses).toHaveLength(8)})
 it('uses published valid content and ignores invalid content',()=>{const c=FALLBACK_CATALOG.courses[0];const row={id:'test',source_key:'level-0',version:2,content:{...c,title:'Updated public lesson',theory:c.theory.join('\n\n')}};expect(makeCatalog([row]).courses[0].title).toBe('Updated public lesson');expect(makeCatalog([{...row,content:{...row.content,title:''}}]).courses[0].title).toBe(c.title)})
 it('does not wait indefinitely for an unavailable data source',async()=>{await expect(withDeadline(new Promise(()=>{}),10)).rejects.toThrow('deadline');await expect(withDeadline(Promise.resolve('ok'),100)).resolves.toBe('ok')})
})
