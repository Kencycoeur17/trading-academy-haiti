import type { Metadata } from 'next'
import {PublicAcademy} from '@/components/academy/public-catalog'
export const metadata:Metadata={title:'Akademi'}
export default function AcademyPage(){return <PublicAcademy/>}
