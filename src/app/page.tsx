import {catalog} from "@/lib/database";
import { Landing } from "@/components/landing/Landing";
import { getShowroomProducts } from "@/components/landing/productsData";
import "./editorial-fonts.css";

export default function Home() {
  return <Landing products={getShowroomProducts(catalog().products)} />;
}
