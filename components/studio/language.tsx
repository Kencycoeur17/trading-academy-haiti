'use client'
import { createContext, useContext, useEffect, useState } from 'react'
const Locale = createContext({ fr: false, t: (ht: string, fr: string) => ht, toggle: () => {} })
export function Language({ children }: { children: React.ReactNode }) {
  const [fr, set] = useState(false)
  useEffect(() => {
    try {
      set(localStorage.getItem('ta-language') === 'fr')
    } catch {}
  }, [])
  useEffect(() => {
    document.documentElement.lang = fr ? 'fr' : 'ht'
  }, [fr])
  function toggle() {
    set(!fr)
    try {
      localStorage.setItem('ta-language', fr ? 'ht' : 'fr')
    } catch {}
  }
  return <Locale.Provider value={{ fr, t: (h, f) => (fr ? f : h), toggle }}>{children}</Locale.Provider>
}
export const useLanguage = () => useContext(Locale)
export function Switch() {
  const { fr, toggle } = useLanguage()
  return (
    <button
      type="button"
      className="shrink-0 rounded-lg border px-2 py-2 text-xs font-bold hover:border-primary"
      aria-label={fr ? 'Pase an kreyòl' : 'Passer en français'}
      onClick={toggle}
    >
      {fr ? 'HT' : 'FR'}
    </button>
  )
}
export function Text({ ht, fr }: { ht: string; fr: string }) {
  return useLanguage().t(ht, fr)
}
export const labels: Record<string, string> = {
  'Nivo valide': 'Niveaux validés',
  Pwogrè: 'Progression',
  Zetwal: 'Étoiles',
  'Nivo kap vini': 'Prochain niveau',
  'Tout elèv': 'Élèves',
  'Kont anrejistre': 'Comptes inscrits',
  'Kont aktif': 'Comptes actifs',
  'Pa kantite moun sou entènèt': 'Indépendamment des connexions',
  'Pwogrè mwayèn': 'Progression moyenne',
  '8 nivo × elèv aktif': '8 niveaux × élèves actifs',
  'PIN an atant': 'PIN en attente',
  'Demann pou trete': 'Demandes en attente',
  'Nouvo enskripsyon': 'Inscriptions',
  '7 dènye jou · lè Ayiti': '7 derniers jours · heure haïtienne',
  'Sa ki bezwen atansyon': 'À traiter',
  'Dènye elèv': 'Dernières inscriptions',
  '5 kont ki pi resan': '5 derniers comptes',
  'Aktivite administrasyon': 'Activité administrative',
  '5 dènye aksyon anrejistre': '5 dernières actions',
  'Kesyon prive':'Questions privées',
  'Tablo bò': 'Tableau de bord',
  Lakay: 'Accueil',
  Akademi: 'Académie',
  Kou: 'Cours',
  'Bibliyotèk kou': 'Bibliothèque',
  'Kou konplemantè': 'Cours complémentaires',
  'Kalandriye aprantisaj': 'Calendrier',
  'Lekòl finans': 'Finances',
  'Laboratwa chandèl': 'Chandeliers',
  'Eksplore mache yo': 'Marchés',
  'Sant sekirite': 'Sécurité',
  'Pòtfèy fiktif': 'Portefeuille fictif',
  Jounal: 'Journal',
  Kesyonè: 'Quiz',
  'Kalkilatris risk': 'Calcul du risque',
  'Kalkilatris pratik': 'Calculatrice',
  Diksyonè: 'Dictionnaire',
  Resous: 'Ressources',
  'Sant aprantisaj & sètifika': 'Cours et certificats',
  'Espas elèv': 'Espace élève',
  'Pwofil ak paramèt': 'Profil et paramètres',
  Aprann: 'Apprendre',
  Pratike: 'Pratiquer',
  Zouti: 'Outils',
  Kont: 'Compte',
  'Defi pratik': 'Défis pratiques',
  Elèv: 'Élèves',
  'PIN & sipò': 'PIN et assistance',
  'Kou & quiz': 'Cours et quiz',
  'Editè kou & quiz': 'Éditeur de cours',
  Pwomosyon: 'Promotions',
  Kalandriye: 'Calendrier',
  'Egzamen & sètifika': 'Examens et certificats',
  Notifikasyon: 'Notifications',
  'Rapò & analiz': 'Rapports',
  Anons: 'Annonces',
  Paramèt: 'Paramètres',
  'Jounal aksyon': 'Historique',
}
export function Label({ value }: { value: string }) {
  return useLanguage().fr ? (labels[value] ?? value) : value
}
