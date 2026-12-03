import type { Metadata } from "next";
import { AtelierExperience } from "@/components/home2/AtelierExperience";

export const metadata: Metadata = {
  title: "خانه ۲ — آتلیهٔ نگاه",
  description: "تجربهٔ یک نگاه متفاوت؛ کشف جزئیات عینک، از نخستین خط فریم تا انتخاب شخصی شما در عینک ساهور.",
};

export default function HomeTwo() {
  return <AtelierExperience />;
}
