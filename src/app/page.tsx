import { PitFeed } from "@/components/PitFeed";
import { getPitData } from "@/lib/content";

export default function HomePage() {
  const data = getPitData();
  return <PitFeed data={data} />;
}
