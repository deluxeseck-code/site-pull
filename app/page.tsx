import { Shop } from "@/components/Shop";
import { PRODUCTS } from "@/data/products";

export default function Home() {
  return <Shop products={PRODUCTS} />;
}
