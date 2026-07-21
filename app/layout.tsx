import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Reboard — Your first morning back, reconstructed",description:"AI-powered return-to-work context reconstruction."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

