export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  discountPrice: number;
  images: string[];
  category: {
    _id: string;
    name: string;
    slug?: string;
  } | string;
  sizes: string[];
  colors: string[];
  stock: number;
  brand: string;
  ratings: number;
  reviewsCount?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
}
