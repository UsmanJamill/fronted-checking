import { Hero } from '@/components/Hero/Hero';
import { Categories, ProductSection } from '@/components/Home/Sections';
import home from '@/data/home.json';
import { getProduct, newest } from '@/lib/catalog';

export default function Home() {
  return <><Hero /><Categories />{home.sections.map(s => <ProductSection key={s.title} title={s.title} products={s.newest ? newest(8) : s.products.flatMap(h => getProduct(h as string) ?? [])} />)}</>;
}
