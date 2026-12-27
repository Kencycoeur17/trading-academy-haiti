import {LayoutDashboard,ClipboardList,Users,KeyRound,BookOpen,FilePenLine,Layers,CalendarDays,Award,Bell,BarChart3,Megaphone,Settings,History} from 'lucide-react'

export const tabs=[
 {id:'overview',label:'Tablo bò',icon:LayoutDashboard},
 {id:'help',label:'Kesyon prive',icon:ClipboardList},
 {id:'students',label:'Elèv',icon:Users},
 {id:'recovery',label:'PIN & sipò',icon:KeyRound},
 {id:'learning',label:'Kou & quiz',icon:BookOpen},
 {id:'editor',label:'Editè kou & quiz',icon:FilePenLine},
 {id:'groups',label:'Pwomosyon',icon:Layers},
 {id:'calendar',label:'Kalandriye',icon:CalendarDays},
 {id:'exams',label:'Egzamen & sètifika',icon:Award},
 {id:'notifications',label:'Notifikasyon',icon:Bell},
 {id:'reports',label:'Rapò & analiz',icon:BarChart3},
 {id:'announcements',label:'Anons',icon:Megaphone},
 {id:'settings',label:'Paramèt',icon:Settings},
 {id:'audit',label:'Jounal aksyon',icon:History},
] as const
