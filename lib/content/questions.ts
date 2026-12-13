import type { Question } from './index'

const q = (id: string, topic: string, prompt: string, options: string[], answer: number, explanation: string): Question => ({ id, topic, prompt, options, answer, explanation })

export const EXTRA_QUESTIONS: Question[] = [
  q('FIN-1', 'finance', 'Revni 12 000 G, depans 9 500 G. Konbyen ki rete?', ['2 500 G', '3 500 G', '21 500 G'], 0, '12 000 − 9 500 = 2 500 G.'),
  q('FIN-2', 'finance', 'Ki wòl yon fon ijans?', ['Kouvri depans ki pa t prevwa', 'Achte kripto rapid', 'Peye siyal trading'], 0, 'Fon ijans pwoteje w kont evènman ki pa planifye.'),
  q('FIN-3', 'finance', 'Si enflasyon an se 10% pa ane, 1 000 G jodi a vo apeprè konbyen nan pouvwa acha apre 1 ane?', ['1 100 G', '909 G', '1 000 G'], 1, '1 000 / 1,10 ≈ 909 G nan pouvwa acha.'),
  q('FIN-4', 'finance', 'Enterè konpoze vle di...', ['Enterè kalkile sou kapital la plis enterè anvan yo', 'Enterè fiks sèlman sou kapital', 'Yon frè bank'], 0, 'Enterè yo vin pwodui enterè tou.'),
  q('FIN-5', 'finance', 'Ki diferans prensipal ant envestisman ak spekilasyon?', ['Spekilasyon chèche pwofi rapid ak plis risk', 'Pa gen okenn diferans', 'Envestisman garanti pwofi'], 0, 'Ni youn ni lòt pa garanti; spekilasyon anjeneral pi kout tèm epi pi riske.'),
  q('FIN-6', 'finance', 'Ki dèt ki pi danjere pou trading?', ['Lajan prete pou trade', 'Okenn dèt pa danjere', 'Dèt lekòl'], 0, 'Pa janm trade ak lajan prete: ou ka pèdi l epi toujou dwe l.'),
  q('CDL-1', 'candles', 'Yon chandèl kote Close > Open se...', ['Chandèl k ap monte (haussière)', 'Chandèl k ap desann', 'Yon Doji toujou'], 0, 'Fèmti pi wo pase ouvèti = chandèl monte.'),
  q('CDL-2', 'candles', 'Yon Doji montre sitou...', ['Ouvèti ak fèmti prèske egal', 'Yon gwo monte garanti', 'Pa gen volim'], 0, 'Doji = kò trè piti, endesizyon.'),
  q('CDL-3', 'candles', 'Yon Hammer gen...', ['Ti kò anwo ak long mèch anba', 'Long mèch anwo sèlman', 'Pa gen mèch'], 0, 'Mèch anba a omwen de fwa kò a.'),
  q('CDL-4', 'candles', 'Yon Shooting Star gen...', ['Ti kò anba ak long mèch anwo', 'Long mèch anba', 'Gwo kò san mèch'], 0, 'Se envès Hammer la.'),
  q('CDL-5', 'candles', 'Yon Marubozu se...', ['Chandèl ak gwo kò, prèske san mèch', 'Chandèl ak kò piti', 'De chandèl'], 0, 'Marubozu: ouvèti ak fèmti prèske nan ekstrèm yo.'),
  q('CDL-6', 'candles', 'Èske yon figi chandèl garanti direksyon pwochen pri a?', ['Wi, toujou', 'Non, li se yon endis sèlman', 'Wi sou timeframe 1 jou'], 1, 'Figi yo pa garanti anyen; kontèks ak risk konte.'),
  q('CDL-7', 'candles', 'Bullish Engulfing se...', ['Yon chandèl monte ki kouvri tout kò chandèl desann anvan an', 'Yon chandèl desann piti', 'Yon gap'], 0, 'Dezyèm kò a "vale" premye a.'),
  q('SEC-1', 'security', 'Yon "mentor" mande w seed phrase ou pou "ede w". Kisa pou fè?', ['Refize epi bloke li', 'Bay li si li gen anpil abòne', 'Bay li mwatye'], 0, 'Pèsonn pa dwe janm mande seed phrase ou.'),
  q('SEC-2', 'security', 'Yon sistèm pwomèt 5% pwofi chak jou san risk. Sa ka...', ['Yon Ponzi oswa yon arnaque', 'Yon bank ofisyèl', 'Yon bon envestisman sekirize'], 0, 'Pwomès pwofi garanti se yon gwo siy danje.'),
  q('SEC-3', 'security', 'Pump and dump se...', ['Gonfle pri yon byen pou vann li bay lòt moun pi chè', 'Yon kalite stop loss', 'Yon lòd limit'], 0, 'Moun ki achte an reta yo pèdi lè òganizatè yo vann.'),
  q('SEC-4', 'security', 'Ki pi bon pwoteksyon pou yon kont?', ['2FA ak modpas inik', 'Menm modpas tout kote', 'Pataje kòd SMS'], 0, '2FA + modpas inik redui risk vòl.'),
  q('SEC-5', 'security', 'Ou resevwa yon SMS: "Kont ou bloke, klike la a". Premye reflèks?', ['Pa klike; ale sou sit ofisyèl la dirèkteman', 'Klike rapid', 'Reponn ak kòd OTP'], 0, 'Se yon teknik phishing klasik.'),
  q('SEC-6', 'security', 'Yon gwoup Telegram vann "robot ki pa janm pèdi". Sa se...', ['Yon pwomès ki pa reyalis', 'Yon zouti garanti', 'Yon sèvis leta'], 0, 'Okenn robot pa ka garanti pwofi.'),
  q('SEC-7', 'security', 'Kiyès ki ka mande w kòd OTP ou?', ['Pèsonn', 'Sipò WhatsApp', 'Yon zanmi'], 0, 'OTP a se pou ou sèlman; sèvis serye pa mande l.'),
  q('MKT-1', 'markets', 'Forex se mache...', ['Lajan (devise)', 'Aksyon konpayi', 'Lò sèlman'], 0, 'Forex = Foreign exchange, echanj devise.'),
  q('MKT-2', 'markets', 'Yon ETF se...', ['Yon fon ki swiv yon panyen byen', 'Yon kalite wallet', 'Yon kripto'], 0, 'ETF = Exchange Traded Fund.'),
  q('MKT-3', 'markets', 'Yon obligasyon (bond) se...', ['Yon prè ou bay yon leta oswa konpayi', 'Yon pati nan yon konpayi', 'Yon chandèl'], 0, 'Moun ki prete a ka resevwa enterè, men gen risk.'),
  q('RSK-1', 'risk', 'Ratio R:R 1:2 ak 40% siksè. Èske sa ka kouvri pèt yo (san frè)?', ['Wi, li anwo 33% ki nesesè a', 'Non, fòk 50%', 'Pa gen fason pou konnen'], 0, 'Pou 1:2, pwen ekilib la se 1/(1+2) ≈ 33%.'),
  q('RSK-2', 'risk', 'Si ou pèdi 20%, konbyen pou fè pou retounen?', ['20%', '25%', '40%'], 1, '20 / 80 = 25%.'),
  q('RSK-3', 'risk', '10 pèt youn dèyè lòt a 2% risk chak fwa: kapital ki rete apeprè?', ['80%', '81,7%', '98%'], 1, '0,98^10 ≈ 0,817.'),
]
