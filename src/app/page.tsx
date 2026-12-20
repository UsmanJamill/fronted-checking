import { Hero } from '@/components/Hero/Hero';
import { CategoryIcons, Lookbook, Promises } from '@/components/Home/Sections';
import { TabCollection } from '@/components/Home/TabCollection';
import home from '@/data/home.json';
import { collectionProducts, getCollection } from '@/lib/catalog';

export default function Home() {
  const tabs = home.tabs.map(t => { const c = getCollection(t.collection); return { ...t, products: c ? collectionProducts(c).slice(0, 4) : [] }; });
  return <><Hero /><Promises /><CategoryIcons /><TabCollection tabs={tabs} /><Lookbook /></>;
}
