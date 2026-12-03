import type { Metadata } from "next";
import { OpticShowcase } from "@/components/showcase/OpticShowcase";

export const metadata: Metadata = {
  title: "آتلیهٔ نگاه",
  description: "کشف جزئیات فریم عینک، آشنایی با گالری ساهور و رزرو وقت مشاوره و بینایی‌سنجی.",
};

export default function HomeTwo() {
  return <OpticShowcase variant="atelier" />;
}
