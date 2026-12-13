'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { NAV } from '@/lib/nav'
import { COURSES, GLOSSARY } from '@/lib/content'

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <>
      <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Chèche (Ctrl+K)">
        <Search className="size-5" />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Rechèch" description="Chèche yon modil, yon leson oswa yon mo">
        <CommandInput placeholder="Chèche leson, mo, zouti..." />
        <CommandList>
          <CommandEmpty>Pa gen rezilta.</CommandEmpty>
          <CommandGroup heading="Modil">
            {NAV.map((n) => (
              <CommandItem key={n.href} value={`modil ${n.label}`} onSelect={() => go(n.href)}>
                <n.icon className="size-4" />
                {n.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Leson">
            {COURSES.map((c) => (
              <CommandItem key={c.level} value={`leson ${c.level} ${c.title} ${c.fr} ${c.en}`} onSelect={() => go(`/app/academy/${c.level}`)}>
                Nivo {c.level} · {c.title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Diksyonè">
            {GLOSSARY.map((t) => (
              <CommandItem key={t.en} value={`mo ${t.en} ${t.fr} ${t.ht}`} onSelect={() => go(`/app/dictionary?q=${encodeURIComponent(t.en)}`)}>
                {t.en} <span className="text-muted-foreground">· {t.ht}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
