import Navbar from '../components/Navbar';
import TopBanner from '../components/layout/TopBanner';
import Hero from '../components/Hero';
import Categories from '../components/Categories';
import FeaturedProducts from '../components/FeaturedProducts';
import PromoBanner from '../components/PromoBanner';
import BrandSection from '../components/home/BrandSection';
import Testimonials from '../components/home/Testimonials';
import Newsletter from '../components/Newsletter';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <TopBanner />
      <Hero />
      <div className="space-y-24 pb-24">
        <Categories />
        <FeaturedProducts limit={4} queryParam="isTrending=true" title="Hot & Fresh Hits" subtitle="Trending Now" />
        <PromoBanner />
        <BrandSection />
        <Testimonials />
        <Newsletter />
      </div>
      <Footer />
    </>
  );
}
