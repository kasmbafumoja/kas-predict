import type {Metadata} from "next";import "./globals.css";
export const metadata:Metadata={title:{default:'Kas Predict — Analyse football',template:'%s — Kas Predict'},description:'Probabilités football calculées par un modèle statistique, cotes et bilan public.',metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://kas-predict.vercel.app'),openGraph:{type:'website',title:'Kas Predict',description:'Analyse football sourcée par Kas Fumoja'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fr"><body>{children}</body></html>}
