import { Hero } from '@/components/Hero/Hero';
import { CategoryIcons, Lookbook, Promises } from '@/components/Home/Sections';
import { TabCollection } from '@/components/Home/TabCollection';
import home from '@/data/home.json';
import { getProduct, newest } from '@/lib/catalog';

export default function Home() {
  const tabs = home.tabs.map(t => ({ title: t.title, products: t.newest ? newest(4) : t.products.flatMap(h => getProduct(h as string) ?? []) }));
  return <><Hero /><Promises /><CategoryIcons /><TabCollection tabs={tabs} /><Lookbook /></>;
}
