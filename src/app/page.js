import HomeClient from "./HomeClient";
import { getHeroSources } from "@/lib/hero";

// Revalidated by the hero fetch itself (60s), so a dashboard upload appears
// without a rebuild.
export default async function Home() {
  return <HomeClient hero={await getHeroSources()} />;
}
