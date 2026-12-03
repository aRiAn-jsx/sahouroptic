import localFont from "next/font/local";
import { ScrollExperience } from "@/components/home/ScrollExperience";

const estedad = localFont({
  src: "./fonts/Estedad.ttf",
  variable: "--font-estedad",
  weight: "100 900",
  display: "swap",
});

export default function Home() {
  return <ScrollExperience fontClass={estedad.variable} />;
}
