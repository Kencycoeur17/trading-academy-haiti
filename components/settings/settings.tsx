'use client'

import { useRef } from 'react'
import { Download, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { PageHeader } from '@/components/page-header'
import { NAV } from '@/lib/nav'
import { defaultState, parsePersisted, type Language } from '@/lib/store/state'
import { replaceState, update, useAppState } from '@/lib/store/store'
import { download } from '@/lib/export'
import { cn } from '@/lib/utils'

export function Settings() {
  const s = useAppState()
  const file = useRef<HTMLInputElement>(null)

  const importBackup = async (f: File) => {
    if (f.size > 5_000_000) return toast.error('Fichye a twò gwo.')
    try {
      const parsed = parsePersisted(JSON.parse(await f.text()))
      if (!parsed) return toast.error('Fichye sa a pa yon sovgad valab.')
      replaceState(parsed)
      toast.success('Sovgad la enpòte.')
    } catch {
      toast.error('Pa ka li fichye a.')
    }
  }

  const num = (k: 'feePct' | 'slippagePct' | 'passThresholdPct', min: number, max: number) => (v: string) => {
    const x = Number(v)
    if (!Number.isFinite(x) || x < min || x > max) return
    update((d) => {
      d.settings[k] = x
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Kont" title="Pwofil ak paramèt" description="Ou nan mòd envite: tout done ou rete sou aparèy sa a sèlman (IndexedDB)." />

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5" aria-labelledby="profile">
        <h2 id="profile" className="font-medium">
          Pwofil
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <Label htmlFor="name">Non oswa tinon (opsyonèl)</Label>
            <Input
              id="name"
              value={s.profile.name}
              maxLength={40}
              onChange={(e) =>
                update((d) => {
                  d.profile.name = e.target.value.slice(0, 40)
                })
              }
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="lang">Lang prefere</Label>
            <select
              id="lang"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              value={s.profile.language}
              onChange={(e) =>
                update((d) => {
                  d.profile.language = e.target.value as Language
                })
              }
            >
              <option value="ht">Kreyòl ayisyen</option>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
            <p className="text-xs text-muted-foreground">Kontni pedagojik la an kreyòl; vokabilè franse ak angle parèt nan chak leson.</p>
          </div>
        </div>
        <Button asChild variant="outline" className="w-fit">
          <a href="/app/onboarding">Refè tès nivo a</a>
        </Button>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5" aria-labelledby="sim">
        <h2 id="sim" className="font-medium">
          Similasyon ak evalyasyon
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <Label htmlFor="fee">Frè simile (%, 0–2)</Label>
            <Input id="fee" type="number" step="0.01" defaultValue={s.settings.feePct} onChange={(e) => num('feePct', 0, 2)(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="slip">Slippage simile (%, 0–2)</Label>
            <Input id="slip" type="number" step="0.01" defaultValue={s.settings.slippagePct} onChange={(e) => num('slippagePct', 0, 2)(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="pass">Nòt pou valide (%, 50–100)</Label>
            <Input id="pass" type="number" defaultValue={s.settings.passThresholdPct} onChange={(e) => num('passThresholdPct', 50, 100)(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="shortcuts">
        <h2 id="shortcuts" className="font-medium">
          Rakousi tablo bò a (chwazi jiska 6)
        </h2>
        <div className="flex flex-wrap gap-2">
          {NAV.filter((n) => n.href !== '/app').map((n) => {
            const on = s.shortcuts.includes(n.href)
            return (
              <button
                key={n.href}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  update((d) => {
                    if (on) d.shortcuts = d.shortcuts.filter((x) => x !== n.href)
                    else if (d.shortcuts.length < 6) d.shortcuts.push(n.href)
                  })
                }
                className={cn('min-h-9 rounded-full border px-3 text-sm', on ? 'border-primary bg-primary/15' : 'border-border text-muted-foreground')}
              >
                {n.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5" aria-labelledby="data">
        <h2 id="data" className="font-medium">
          Done ou yo
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Ekspòte yon sovgad pou transfere pwogrè ou sou yon lòt aparèy. Fichye a pa genyen okenn modpas.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => download(`trading-academy-sovgad-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(s, null, 2), 'application/json')}>
            <Download className="size-4" /> Ekspòte sovgad
          </Button>
          <Button variant="outline" onClick={() => file.current?.click()}>
            <Upload className="size-4" /> Enpòte sovgad
          </Button>
          <input ref={file} type="file" accept="application/json" className="sr-only" aria-label="Chwazi fichye sovgad" onChange={(e) => e.target.files?.[0] && importBackup(e.target.files[0])} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="size-4" /> Efase tout done
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Efase tout done sou aparèy sa a?</AlertDialogTitle>
                <AlertDialogDescription>Pwogrè, nòt, jounal ak pòtfèy fiktif la ap efase nèt. Aksyon sa a pa ka anile.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Anile</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    replaceState(defaultState())
                    toast.success('Tout done yo efase.')
                  }}
                >
                  Wi, efase
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        {s.migratedFromV1 && <p className="text-xs text-muted-foreground">Done V1 yo te migre: {s.migratedFromV1}</p>}
      </section>
    </div>
  )
}
