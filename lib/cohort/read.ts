// Only for idempotent SELECTs. Never replay a mutation or a transaction.
export async function readOnceMore<T>(read:()=>PromiseLike<T>):Promise<T>{
 try{return await read()}catch(err){
 const code=String((err as {code?:string})?.code)
 if(!['57014','QUERY_TIMEOUT','ECONNRESET','CONNECTION_DESTROYED','CONNECTION_CLOSED','CONNECTION_ENDED','EPIPE','08006','CONNECT_TIMEOUT'].includes(code))throw err
 return await read()
 }
}
