import api from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import CategoryPill from '@/components/CategoryPill';
import { Suspense } from 'react';
import { Tag } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getSaleProducts(searchParams) {
  try {
    const params = new URLSearchParams(searchParams);
    params.set('sale', 'true');
    const res = await api.get(`/products?${params.toString()}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch sale products:', error);
    return { products: [], total: 0 };
  }
}

export default async function Sale({ searchParams }) {
  const { products, total } = await getSaleProducts(searchParams);
  const currentCategory = searchParams.category || 'All';
  const currentSort = searchParams.sort || 'newest';

  return (
    <div className="bg-vnv-white text-vnv-black min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-20 bg-vnv-light-gray border-b border-vnv-gray/20"></div>}>
        <CategoryPill basePath="/sale" allLabel="All Sale" />
      </Suspense>

      <div className="container mx-auto px-4 md:px-8 pt-4 pb-12 flex-grow">
        
        {/* Highlighted Sale Header Banner */}
        <header className="mb-10 bg-gradient-to-r from-red-700 via-red-600 to-black text-white p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between border-b-4 border-vnv-black shadow-md">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-3">
              <Tag size={12} strokeWidth={2.5} />
              <span>Limited Archive Markdowns</span>
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight uppercase mb-1">
              {currentCategory === 'All' ? 'ARCHIVE SALE' : `SALE · ${currentCategory.toUpperCase()}`}
            </h1>
            <p className="text-xs text-white/80 uppercase tracking-[0.2em] font-bold mt-1">
              {total} {total === 1 ? 'PIECE' : 'PIECES'} ON SALE
            </p>
          </div>
          <Link
            href="/shop"
            className="mt-4 md:mt-0 inline-flex items-center justify-center px-5 py-2.5 bg-white text-vnv-black text-[11px] font-display font-bold uppercase tracking-widest hover:bg-vnv-light-gray transition-colors self-start md:self-auto"
          >
            View All Apparel
          </Link>
        </header>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 space-y-6 lg:space-y-0">
          {/* Sort */}
          <div className="flex items-center space-x-4 text-xs font-display tracking-widest uppercase">
            <span className="text-vnv-gray">SORT BY:</span>
            <div className="flex gap-4">
              <Link 
                href={`/sale?${new URLSearchParams({...searchParams, sort: 'newest'}).toString()}`}
                className={`pb-1 border-b-2 ${currentSort === 'newest' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                NEW IN
              </Link>
              <Link 
                href={`/sale?${new URLSearchParams({...searchParams, sort: 'price-asc'}).toString()}`}
                className={`pb-1 border-b-2 ${currentSort === 'price-asc' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                PRICE LOW
              </Link>
              <Link 
                href={`/sale?${new URLSearchParams({...searchParams, sort: 'price-desc'}).toString()}`}
                className={`pb-1 border-b-2 ${currentSort === 'price-desc' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                PRICE HIGH
              </Link>
            </div>
          </div>
        </div>

        {/* Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-6 md:gap-y-16">
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-32 text-center bg-vnv-light-gray border border-vnv-gray/20 px-4">
            <h2 className="font-display text-3xl md:text-4xl uppercase font-bold tracking-tight mb-3">NO SALE ITEMS RIGHT NOW</h2>
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-vnv-gray mb-6">Check back soon or explore our full curated vintage collection.</p>
            <Link href="/shop" className="btn btn-primary inline-block">
              Browse All Apparel
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
