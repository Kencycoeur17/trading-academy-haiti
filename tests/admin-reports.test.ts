import {describe,it,expect} from 'vitest'
import {csvCell,studentReport,studentMatches,validNotice} from '@/lib/cohort/admin-reports'
const student={id:'abc123',alias:'Mango',active:true,levels:[0,1],last_completed:null,created_at:'2026-01-01T00:00:00Z',attempts:3,best_average:85}
describe('admin reports',()=>{
 it('escapes quotes and spreadsheet formulas',()=>{expect(csvCell('a"b')).toBe('"a""b"');expect(csvCell('=1+1')).toBe('"\'=1+1"');expect(csvCell('  +1')).toBe('"\'  +1"')})
 it('exports only report fields',()=>{const out=studentReport([student]);expect(out).toContain('Mango');expect(out).not.toContain(student.id);expect(out).toContain('"85"')})
 it('matches alias and reference',()=>{expect(studentMatches(student,'mAn')).toBe(true);expect(studentMatches(student,'123')).toBe(true);expect(studentMatches(student,'other')).toBe(false)})
 it('validates announcement limits',()=>{expect(validNotice('Atelye','Samdi maten')).toBe(true);expect(validNotice('  ','test')).toBe(false);expect(validNotice('abc','a'.repeat(601))).toBe(false)})
})
