export async function withDeadline<T>(task:PromiseLike<T>,ms:number):Promise<T>{
 let timer:ReturnType<typeof setTimeout>|undefined
 try{return await Promise.race([Promise.resolve(task),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('catalog deadline')),ms)})])}
 finally{if(timer)clearTimeout(timer)}
}
