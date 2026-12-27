'use client'
import {Text} from '@/components/studio/language'
export default function PortalError(){
 return <main className="mx-auto max-w-md space-y-5 p-6 pt-24">
  <h1 className="text-xl font-bold">Trading Academy · Admin</h1>
  <p role="alert"><Text ht="Nou pa ka chaje pòtal la kounye a. Tcheke koneksyon w. Si w sot anrejistre yon chanjman, verifye l anvan w eseye ankò." fr="Portail temporairement indisponible. Vérifie ta connexion et l’état des changements avant de les soumettre à nouveau."/></p>
  <button className="rounded-xl bg-primary p-3 text-primary-foreground" onClick={()=>location.replace(location.href)}><Text ht="Rechaje paj la" fr="Recharger la page"/></button>
 </main>
}
