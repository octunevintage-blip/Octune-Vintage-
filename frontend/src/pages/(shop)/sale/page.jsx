import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import CategoryPill from '@/components/CategoryPill';
import { Tag } from 'lucide-react';

export default function Sale() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const currentCategory = searchParams.get('category') || 'All';
  const currentSize = searchParams.get('size') || 'All';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentPage = parseInt(searchParams.get('page')) || 1;

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    async function loadSaleProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams(searchParams);
        params.set('sale', 'true');
        const res = await api.get(`/products?${params.toString()}`);
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.pages || 1);
      } catch (error) {
        console.error('Failed to fetch sale products:', error);
      } finally {
        setLoading(false);
      }
    }
    loadSaleProducts();
  }, [searchParams]);

  const SIZES = ['All', 'S', 'M', 'L', 'XL', 'XXL'];

  const getSortLink = (sortVal) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sortVal);
    return `/sale?${params.toString()}`;
  };

  const getSizeLink = (szVal) => {
    const params = new URLSearchParams(searchParams);
    if (szVal === 'All') {
      params.delete('size');
    } else {
      params.set('size', szVal);
    }
    params.delete('page');
    return `/sale?${params.toString()}`;
  };

  return (
    <div className="bg-vnv-white text-vnv-black min-h-screen flex flex-col">
      <Suspense fallback={<div className="h-20 bg-vnv-light-gray border-b border-vnv-gray/20"></div>}>
        <CategoryPill basePath="/sale" allLabel="All Sale" />
      </Suspense>

      <div className="container mx-auto px-4 md:px-8 pt-4 pb-28 md:pb-12 flex-grow">
        
        {/* Highlighted Sale Header Banner */}
        <header className="mb-10 bg-gradient-to-r from-red-700 via-red-600 to-black text-white p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between border-b-4 border-vnv-black shadow-md">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-3">
              <Tag size={12} strokeWidth={2.5} />
              <span>Limited Archive Markdowns</span>
            </div>
            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight uppercase mb-1">
              {currentCategory === 'All' ? 'ARCHIVE SALE' : `SALE · ${currentCategory.toUpperCase()}`}
              {currentSize !== 'All' ? ` · SIZE ${currentSize}` : ''}
            </h1>
            <div className="flex flex-col md:flex-row md:items-center gap-2 mt-1">
              <p className="text-xs text-white/80 uppercase tracking-[0.2em] font-bold">
                {total} {total === 1 ? 'PIECE' : 'PIECES'} ON SALE
              </p>
              {currentSize !== 'All' && (
                <button
                  onClick={() => {
                    const params = new URLSearchParams(searchParams);
                    params.delete('size');
                    setSearchParams(params);
                  }}
                  className="text-xs text-white underline font-bold uppercase tracking-wider"
                >
                  (Clear Size)
                </button>
              )}
            </div>
          </div>
          <Link
            to="/shop"
            className="mt-4 md:mt-0 inline-flex items-center justify-center px-5 py-2.5 bg-white text-vnv-black text-[11px] font-display font-bold uppercase tracking-widest hover:bg-vnv-light-gray transition-colors self-start md:self-auto"
          >
            View All Apparel
          </Link>
        </header>

        {/* Sort & Size Filter Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4 flex-wrap">
          
          {/* Sort By (Left Side) */}
          <div className="flex items-center space-x-3 sm:space-x-4 text-xs font-display tracking-widest uppercase">
            <span className="text-vnv-gray">SORT BY:</span>
            <div className="flex gap-3 sm:gap-4">
              <Link 
                to={getSortLink('newest')}
                className={`pb-1 border-b-2 ${currentSort === 'newest' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                NEW IN
              </Link>
              <Link 
                to={getSortLink('price-asc')}
                className={`pb-1 border-b-2 ${currentSort === 'price-asc' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                PRICE LOW
              </Link>
              <Link 
                to={getSortLink('price-desc')}
                className={`pb-1 border-b-2 ${currentSort === 'price-desc' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-vnv-gray hover:text-vnv-black'}`}
              >
                PRICE HIGH
              </Link>
            </div>
          </div>

          {/* Size Filter (Right Side) */}
          <div className="flex items-center space-x-2 text-xs font-display tracking-widest uppercase">
            <span className="text-vnv-gray font-semibold mr-1">SIZE:</span>
            <div className="flex items-center gap-1">
              {SIZES.map(sz => (
                <Link
                  key={sz}
                  to={getSizeLink(sz)}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all ${
                    (sz === 'All' && currentSize === 'All') || currentSize === sz
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-vnv-gray hover:text-vnv-black hover:bg-black/5'
                  }`}
                >
                  {sz === 'All' ? 'ALL' : sz}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-40 text-center bg-vnv-light-gray border border-vnv-gray/20">
            <h2 className="font-display text-2xl uppercase tracking-widest animate-pulse">LOADING SALE ARCHIVES...</h2>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-6 md:gap-y-16">
              {products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-16 space-x-6">
                <button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="px-6 py-2 border border-vnv-black text-xs font-bold uppercase tracking-widest hover:bg-vnv-black hover:text-white transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-vnv-black disabled:cursor-not-allowed"
                >
                  Prev
                </button>
                <span className="font-mono text-sm uppercase tracking-widest">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="px-6 py-2 border border-vnv-black text-xs font-bold uppercase tracking-widest hover:bg-vnv-black hover:text-white transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-vnv-black disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-32 text-center bg-vnv-light-gray border border-vnv-gray/20 px-4">
            <h2 className="font-display text-3xl md:text-4xl uppercase font-bold tracking-tight mb-3">NO SALE ITEMS RIGHT NOW</h2>
            <p className="text-xs uppercase tracking-[0.2em] font-bold text-vnv-gray mb-6">Check back soon or explore our full curated vintage collection.</p>
            <Link to="/shop" className="btn btn-primary inline-block">
              Browse All Apparel
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
