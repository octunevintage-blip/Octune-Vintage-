import api from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import CategoryPill from '@/components/CategoryPill';
import { Suspense } from 'react';
import { Tag } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getSaleData(searchParams) {
  try {
    const params = new URLSearchParams(searchParams);
    params.set('sale', 'true');
    const [prodRes, contentRes] = await Promise.allSettled([
      api.get(`/products?${params.toString()}`),
      api.get('/content'),
    ]);
    const prodData = prodRes.status === 'fulfilled' ? prodRes.value.data : { products: [], total: 0 };
    const saleSection = contentRes.status === 'fulfilled' ? contentRes.value.data?.saleSection : null;
    return {
      products: prodData.products || [],
      total: prodData.total || 0,
      saleSection: saleSection || {},
    };
  } catch (error) {
    console.error('Failed to fetch sale products:', error);
    return { products: [], total: 0, saleSection: {} };
  }
}

export default async function Sale({ searchParams }) {
  const { products, total, saleSection } = await getSaleData(searchParams);
  const currentCategory = searchParams.category || 'All';
  const currentSort = searchParams.sort || 'newest';

  const pageTitle = saleSection?.title || 'ARCHIVE SALE';
  const badgeText = saleSection?.badgeText ?? 'Limited Archive Markdowns';
  const subtitle = saleSection?.subtitle || '';

  return (
    <div className="bg-vnv-white text-vnv-black min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-20 bg-vnv-light-gray border-b border-vnv-gray/20"></div>}>
        <CategoryPill basePath="/sale" allLabel="All Sale" />
      </Suspense>

      <div className="container mx-auto px-4 md:px-8 pt-4 pb-12 flex-grow">
        
        {/* Website Theme Matched Sale Header */}
        <header className="mb-10 text-center md:text-left border-b-4 border-vnv-black pb-6">
          <div>
            {badgeText && (
              <div className="inline-flex items-center gap-1.5 bg-red-600 text-white text-[10px] font-extrabold uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-3">
                <Tag size={11} strokeWidth={2.5} />
                <span>{badgeText}</span>
              </div>
            )}
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight uppercase mb-2">
              {currentCategory === 'All' ? pageTitle : `${pageTitle} · ${currentCategory.toUpperCase()}`}
            </h1>
            {subtitle && (
              <p className="text-xs md:text-sm text-vnv-dark-gray uppercase tracking-wider mb-2 max-w-2xl">
                {subtitle}
              </p>
            )}
            <p className="text-xs text-vnv-gray uppercase tracking-[0.2em] font-bold mt-1">
              {total} {total === 1 ? 'ITEM' : 'ITEMS'} FOUND
            </p>
          </div>
        </header>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-10 space-y-6 lg:space-y-0">
          {/* Sort */}
          <div className="flex items-center space-x-4 text-xs font-display tracking-widest uppercase">
            <span className="text-vnv-gray">SORT BY:</span>
            <div className="flex gap-4">
              <Link 
                href={`/sale?${new URLSearchParams({...searchParams, sort: 'newest'}).toString()}`}
                className={`pb-1 border-b-2 ${currentSort === 'newest' ? 'border-vnv-black text-vnv-black font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                NEW IN
              </Link>
              <Link 
                href={`/sale?${new URLSearchParams({...searchParams, sort: 'price-asc'}).toString()}`}
                className={`pb-1 border-b-2 ${currentSort === 'price-asc' ? 'border-vnv-black text-vnv-black font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                PRICE LOW
              </Link>
              <Link 
                href={`/sale?${new URLSearchParams({...searchParams, sort: 'price-desc'}).toString()}`}
                className={`pb-1 border-b-2 ${currentSort === 'price-desc' ? 'border-vnv-black text-vnv-black font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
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
          <div className="py-40 text-center bg-vnv-light-gray border border-vnv-gray/20 px-4">
            <h2 className="font-display text-4xl uppercase font-bold tracking-tight mb-2">NO SALE ITEMS RIGHT NOW</h2>
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-vnv-gray">Check back soon for new markdowns.</p>
          </div>
        )}

      </div>
    </div>
  );
}
