import { listActiveIndustries } from "@/services/industry.service";
import { IndustriesCarousel, type IndustryCard } from "./IndustriesCarousel";

/** Industries and their pictures are managed in the admin panel under Industries. */
export async function IndustriesServed() {
  const industries = await listActiveIndustries();
  const cards: IndustryCard[] = industries.map(item => ({
    id: item.slug || item._id.toString(),
    name: item.name,
    description: item.description,
    image: item.image?.url,
  }));
  return <IndustriesCarousel cards={cards} />;
}
