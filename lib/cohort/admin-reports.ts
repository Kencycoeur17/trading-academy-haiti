export type AdminStudent = {id:string;alias:string;fullname?:string|null;active:boolean;levels:number[];last_completed:string|null;created_at:string;attempts:number;best_average:number|null}
export function studentMatches(s:AdminStudent,query:string) {
  const q=query.trim().toLocaleLowerCase()
  return !!s.fullname?.toLocaleLowerCase().includes(q)||s.alias.toLocaleLowerCase().includes(q)||s.id.toLowerCase().includes(q)
}
export function csvCell(value:string|number|null) {
  let s=String(value??'')
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s)) s="'"+s
  return '"'+s.replace(/"/g,'""')+'"'
}
export function studentReport(students:AdminStudent[]) {
  return [['Psedonim','Estati','Nivo valide','Tantativ','Mwayen pi bon not','Dat enskripsyon'],...students.map(s=>[s.alias,s.active?'Aktif':'Femen',s.levels.length,s.attempts,s.best_average,s.created_at.slice(0,10)])].map(row=>row.map(csvCell).join(',')).join('\r\n')
}
export function validNotice(title:string,body:string) {
  return title.trim().length>=3&&title.trim().length<=100&&body.trim().length>=3&&body.trim().length<=600
}
