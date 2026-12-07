import { Hero } from "./_components/hero";
import { FeaturedCategories } from "./_components/featured-categories";
import { EditorialStories } from "./_components/editorial-stories";
import { FeaturedProducts } from "./_components/featured-products";
import { BrandValues } from "./_components/brand-values";
import { Newsletter } from "./_components/newsletter";
import { SiteFooter } from "./_components/site-footer";

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      <Hero />
      <FeaturedCategories />
      <EditorialStories />
      <FeaturedProducts />
      <BrandValues />
      <Newsletter />
      <SiteFooter />
    </div>
  );
}
