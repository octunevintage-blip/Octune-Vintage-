'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { Upload, Plus, Trash2, Save, Tag } from 'lucide-react';

function ProductPicker({ products = [], selectedProducts = [], onSelectProduct, title = "product" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedIds = selectedProducts.map(p => p._id || p);
  const availableProducts = products.filter(p => !selectedIds.includes(p._id));
  
  const filteredProducts = availableProducts.filter(p => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (p.name && p.name.toLowerCase().includes(term)) ||
      (p.brand && p.brand.toLowerCase().includes(term)) ||
      (p.category && p.category.toLowerCase().includes(term)) ||
      (p.size && p.size.toLowerCase().includes(term))
    );
  });

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-3 border border-paper-dark bg-paper focus:outline-none focus:border-brick font-mono text-sm flex items-center justify-between shadow-sm hover:bg-white transition-colors"
      >
        <span className="text-ink/70 font-sans">
          Select a product to feature ({availableProducts.length} available)...
        </span>
        <span className="text-xs text-ink/50 font-mono">▼</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-paper-dark shadow-2xl z-[100] p-3">
          <input
            type="text"
            placeholder="Search product by name, brand, size, price..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-2.5 mb-3 border border-paper-dark bg-paper text-xs uppercase font-mono focus:outline-none focus:border-brick"
            autoFocus
          />

          <div className="max-h-72 overflow-y-auto divide-y divide-paper-dark/30">
            {filteredProducts.length === 0 ? (
              <div className="p-4 text-center text-xs text-ink/50 uppercase font-mono">
                No matching products found.
              </div>
            ) : (
              filteredProducts.map(product => (
                <button
                  key={product._id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className="w-full flex items-center p-2 hover:bg-paper text-left transition-colors group"
                >
                  {product.images && product.images[0] ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      className="w-10 h-12 object-cover border border-paper-dark mr-3 shrink-0 rounded-sm"
                    />
                  ) : (
                    <div className="w-10 h-12 bg-paper-dark border border-paper-dark mr-3 shrink-0 rounded-sm flex items-center justify-center text-[10px] text-ink/40">
                      No Img
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-xs uppercase tracking-wider text-ink group-hover:text-brick truncate">
                      {product.name}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-ink/60 font-mono mt-0.5">
                      <span>Size: {product.size || 'N/A'}</span>
                      {product.brand && <span>• {product.brand}</span>}
                      <span className="font-bold text-brick">• ₹{product.price}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brick ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    + Add
                  </span>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full mt-3 py-1.5 bg-paper-dark text-ink/70 text-[10px] uppercase font-bold tracking-widest text-center hover:bg-paper"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export default function AdminContentPage() {
  const [content, setContent] = useState(null);
  const [products, setProducts] = useState([]);
  const [upcomingProducts, setUpcomingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resContent, resProducts, resUpcoming] = await Promise.all([
        api.get('/content'),
        api.get('/products?limit=all&includeUpcoming=true'), // fetch ALL products
        api.get('/products?status=upcoming&limit=all') // fetch upcoming products
      ]);
      const contentData = resContent.data || {};
      if (!contentData.about) {
        contentData.about = {
          title: 'About Us',
          quote: '',
          description: '',
          image: ''
        };
      }
      if (!contentData.upcomingBanner) {
        contentData.upcomingBanner = {
          product: null,
          title: 'UPCOMING EXCLUSIVE DROP',
          subtitle: 'Stay tuned! Dropping soon.',
          bannerImage: ''
        };
      }
      if (!contentData.sectionHeadings) {
        contentData.sectionHeadings = {
          trendingTitle: "WHAT'S TRENDING",
          trendingSubtitle: "Handpicked archives currently on fire.",
          newArrivalsTitle: "NEW ARRIVALS",
          newArrivalsSubtitle: "Freshly dropped 1-of-1 vintage grails.",
          vintageClassicsTitle: "VINTAGE CLASSICS",
          vintageClassicsSubtitle: "Timeless heritage pieces that never fade.",
          archivePicksTitle: "ARCHIVE PICKS",
          archivePicksSubtitle: "Rare curated selections from the vault."
        };
      }
      if (!contentData.faqs) {
        contentData.faqs = [];
      }
      if (!contentData.saleSection) {
        contentData.saleSection = {
          showInNavbar: true,
          navLabel: 'Sale',
          badgeText: 'Limited Archive Markdowns',
          title: 'ARCHIVE SALE',
          subtitle: ''
        };
      }
      setContent(contentData);
      setProducts(resProducts.data.products || []);
      setUpcomingProducts(resUpcoming.data.products || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e, callback) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    try {
      const toastId = toast.loading('Uploading image...');
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Uploaded successfully', { id: toastId });
      callback(data.url);
    } catch (error) {
      toast.error('Failed to upload image');
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        hero: content.hero,
        heroBanners: content.heroBanners || [],
        splitBanners: content.splitBanners,
        customBanners: content.customBanners || [],
        upcomingBanner: {
          product: content.upcomingBanner?.product?._id || content.upcomingBanner?.product || null,
          title: content.upcomingBanner?.title || '',
          subtitle: content.upcomingBanner?.subtitle || '',
          bannerImage: content.upcomingBanner?.bannerImage || ''
        },
        trendingProducts: (content.trendingProducts || []).map(p => p._id || p),
        newArrivals: (content.newArrivals || []).map(p => p._id || p),
        vintageClassics: (content.vintageClassics || []).map(p => p._id || p),
        archivePicks: (content.archivePicks || []).map(p => p._id || p),
        sectionHeadings: content.sectionHeadings || {},
        saleSection: content.saleSection || {
          showInNavbar: true,
          navLabel: 'Sale',
          badgeText: 'Limited Archive Markdowns',
          title: 'ARCHIVE SALE',
          subtitle: ''
        },
        about: content.about,
        terms: content.terms,
        faqs: content.faqs || []
      };

      await api.put('/content', payload);
      toast.success('Homepage Content Saved!');
      fetchData(); // refresh to get populated data back
    } catch (error) {
      toast.error('Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSaleProduct = async (product, nextIsSale) => {
    if (!product?._id) return;
    try {
      const toastId = toast.loading(nextIsSale ? 'Adding to Sale...' : 'Removing from Sale...');
      await api.put(`/products/${product._id}`, { isSale: nextIsSale });
      setProducts(prev => prev.map(p => (p._id === product._id ? { ...p, isSale: nextIsSale } : p)));
      toast.success(nextIsSale ? 'Product added to Sale!' : 'Product removed from Sale', { id: toastId });
    } catch (error) {
      toast.error('Failed to update product sale status');
    }
  };

  if (loading || !content) return <div>Loading...</div>;

  const sections = [
    {
      key: 'trendingProducts',
      titleKey: 'trendingTitle',
      subtitleKey: 'trendingSubtitle',
      defaultTitle: "WHAT'S TRENDING",
      defaultSubtitle: 'Handpicked archives currently on fire.'
    },
    {
      key: 'newArrivals',
      titleKey: 'newArrivalsTitle',
      subtitleKey: 'newArrivalsSubtitle',
      defaultTitle: 'NEW ARRIVALS',
      defaultSubtitle: 'Freshly dropped 1-of-1 vintage grails.'
    },
    {
      key: 'vintageClassics',
      titleKey: 'vintageClassicsTitle',
      subtitleKey: 'vintageClassicsSubtitle',
      defaultTitle: 'VINTAGE CLASSICS',
      defaultSubtitle: 'Timeless heritage pieces that never fade.'
    },
    {
      key: 'archivePicks',
      titleKey: 'archivePicksTitle',
      subtitleKey: 'archivePicksSubtitle',
      defaultTitle: 'ARCHIVE PICKS',
      defaultSubtitle: 'Rare curated selections from the vault.'
    }
  ];

  const saleProducts = products.filter(p => p.isSale);

  return (
    <div className="space-y-12 pb-20">
      <div className="flex justify-between items-center border-b border-paper-dark pb-4">
        <h1 className="font-serif text-3xl tracking-wider text-brick">Homepage Content Management</h1>
        <button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-brick text-cream px-6 py-2 uppercase tracking-widest text-sm font-bold flex items-center gap-2 hover:bg-brick-dark"
        >
          <Save size={16} />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* SALE SECTION & NAVBAR CONTROL */}
      <section className="bg-white p-6 border-2 border-red-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-paper-dark">
          <div>
            <h2 className="font-serif text-2xl tracking-widest flex items-center gap-2 text-ink">
              <Tag size={20} className="text-red-600" />
              Archive Sale &amp; Navbar Control
            </h2>
            <p className="text-xs text-ink/60 mt-1">
              Edit the Sale page heading, show or hide the Sale link in the Navbar, and add or remove cloths from the Sale section.
            </p>
          </div>
          <label className="inline-flex items-center gap-3 cursor-pointer select-none px-4 py-2.5 border border-paper-dark bg-paper">
            <input
              type="checkbox"
              checked={content.saleSection?.showInNavbar !== false}
              onChange={(e) => {
                setContent({
                  ...content,
                  saleSection: {
                    ...content.saleSection,
                    showInNavbar: e.target.checked
                  }
                });
              }}
              className="h-4 w-4 accent-red-600 cursor-pointer"
            />
            <span className="text-xs font-bold uppercase tracking-widest text-ink">
              Show in Navbar
            </span>
            <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full ${
              content.saleSection?.showInNavbar !== false ? 'bg-red-600 text-white' : 'bg-ink/20 text-ink/70'
            }`}>
              {content.saleSection?.showInNavbar !== false ? 'VISIBLE' : 'HIDDEN'}
            </span>
          </label>
        </div>

        {/* Editable Sale Headings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-paper/50 p-4 border border-paper-dark">
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
              Navbar Link Label
            </label>
            <input
              type="text"
              className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
              value={content.saleSection?.navLabel ?? 'Sale'}
              onChange={(e) => {
                setContent({
                  ...content,
                  saleSection: { ...content.saleSection, navLabel: e.target.value }
                });
              }}
              placeholder="Sale"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
              Sale Badge Text
            </label>
            <input
              type="text"
              className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
              value={content.saleSection?.badgeText ?? 'Limited Archive Markdowns'}
              onChange={(e) => {
                setContent({
                  ...content,
                  saleSection: { ...content.saleSection, badgeText: e.target.value }
                });
              }}
              placeholder="Limited Archive Markdowns"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
              Sale Page Heading / Title
            </label>
            <input
              type="text"
              className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm uppercase"
              value={content.saleSection?.title ?? 'ARCHIVE SALE'}
              onChange={(e) => {
                setContent({
                  ...content,
                  saleSection: { ...content.saleSection, title: e.target.value }
                });
              }}
              placeholder="ARCHIVE SALE"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
              Sale Page Subtitle (Optional)
            </label>
            <input
              type="text"
              className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
              value={content.saleSection?.subtitle ?? ''}
              onChange={(e) => {
                setContent({
                  ...content,
                  saleSection: { ...content.saleSection, subtitle: e.target.value }
                });
              }}
              placeholder="e.g., Grab curated 1-of-1 vintage pieces at special markdown prices."
            />
          </div>
        </div>

        {/* Add Cloths to Sale Section */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
              Add Products to Sale ({saleProducts.length} currently in Sale — also visible in Shop)
            </label>
            <ProductPicker
              products={products}
              selectedProducts={saleProducts}
              title="Archive Sale"
              onSelectProduct={(selectedProduct) => {
                if (selectedProduct && !selectedProduct.isSale) {
                  handleToggleSaleProduct(selectedProduct, true);
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            {saleProducts.length === 0 && (
              <p className="text-sm text-ink/50 uppercase tracking-widest col-span-4 py-4">
                No products in Sale right now. Use the picker above or Inventory to add cloths to Sale.
              </p>
            )}
            {saleProducts.map((prodData) => (
              <div key={prodData._id} className="border border-paper-dark bg-paper p-3 flex flex-col gap-3 relative group">
                <div className="relative w-full aspect-[4/5] bg-white">
                  {prodData.images && prodData.images[0] && (
                    <Image src={prodData.images[0].url} fill className="object-cover" alt={prodData.name} />
                  )}
                  <span className="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-bold uppercase tracking-widest px-2 py-0.5">
                    ON SALE
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleSaleProduct(prodData, false)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remove from Sale"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-widest truncate" title={prodData.name}>{prodData.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-ink/60 font-mono mt-1">
                    <span className="font-bold text-ink">₹{prodData.price}</span>
                    {prodData.mrp > prodData.price && (
                      <span className="line-through text-ink/40">₹{prodData.mrp}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HERO SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-2xl tracking-widest">1. Hero Banners</h2>
          {(!content.heroBanners || content.heroBanners.length < 4) && (
            <button 
              onClick={() => {
                setContent({
                  ...content, 
                  heroBanners: [...(content.heroBanners || []), { title: '', subtitle: '', linkText: '', linkUrl: '', image: '' }]
                });
              }}
              className="text-brick border border-brick px-3 py-1 flex items-center gap-1 text-xs uppercase tracking-widest hover:bg-brick hover:text-cream"
            >
              <Plus size={14} /> Add Hero Banner
            </button>
          )}
        </div>

        <div className="space-y-8">
          {(content.heroBanners || []).length === 0 && (
            <p className="text-sm text-ink/50 uppercase tracking-widest">No hero banners added.</p>
          )}

          {(content.heroBanners || []).map((banner, bannerIndex) => (
            <div key={bannerIndex} className="border border-paper-dark bg-paper p-6 relative">
              <div className="flex justify-between items-start mb-6">
                <h3 className="font-bold uppercase tracking-widest text-lg">Hero Banner #{bannerIndex + 1}</h3>
                <button 
                  onClick={() => {
                    const newBanners = [...content.heroBanners];
                    newBanners.splice(bannerIndex, 1);
                    setContent({...content, heroBanners: newBanners});
                  }}
                  className="text-red-500 hover:text-red-700 p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Title</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                      value={banner.title || ''}
                      onChange={(e) => {
                        const newBanners = [...content.heroBanners];
                        newBanners[bannerIndex].title = e.target.value;
                        setContent({...content, heroBanners: newBanners});
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Subtitle</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                      value={banner.subtitle || ''}
                      onChange={(e) => {
                        const newBanners = [...content.heroBanners];
                        newBanners[bannerIndex].subtitle = e.target.value;
                        setContent({...content, heroBanners: newBanners});
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Link Text</label>
                      <input 
                        type="text" 
                        className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                        value={banner.linkText || ''}
                        onChange={(e) => {
                          const newBanners = [...content.heroBanners];
                          newBanners[bannerIndex].linkText = e.target.value;
                          setContent({...content, heroBanners: newBanners});
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Link URL</label>
                      <input 
                        type="text" 
                        className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                        value={banner.linkUrl || ''}
                        onChange={(e) => {
                          const newBanners = [...content.heroBanners];
                          newBanners[bannerIndex].linkUrl = e.target.value;
                          setContent({...content, heroBanners: newBanners});
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Image</label>
                  {banner.image && (
                    <div className="relative w-full aspect-[21/9] bg-white mb-2 border border-paper-dark">
                      <Image src={banner.image} fill className="object-cover" alt="Banner" />
                    </div>
                  )}
                  <label className="bg-white border border-paper-dark px-3 py-2 cursor-pointer hover:bg-paper-dark flex items-center justify-center gap-2 text-xs uppercase tracking-widest w-full">
                    <Upload size={14} /> {banner.image ? 'Replace Image' : 'Upload Image'}
                    <input type="file" className="hidden" onChange={(e) => handleUpload(e, url => {
                      const newBanners = [...content.heroBanners];
                      newBanners[bannerIndex].image = url;
                      setContent({...content, heroBanners: newBanners});
                    })} />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UPCOMING PRODUCT ADVERTISEMENT BANNER SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm">
        <h2 className="font-serif text-2xl tracking-widest mb-6">2. Upcoming Product Advertisement Banner</h2>
        <p className="text-sm text-ink/70 mb-6">Customize the advertisement banner for an upcoming product that will be displayed below the hero section on the homepage.</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Select Upcoming Product</label>
              <select 
                className="w-full p-3 border border-paper-dark bg-paper focus:outline-none focus:border-brick font-mono text-sm"
                value={content.upcomingBanner?.product?._id || content.upcomingBanner?.product || ''}
                onChange={(e) => {
                  setContent({
                    ...content,
                    upcomingBanner: {
                      ...content.upcomingBanner,
                      product: e.target.value || null
                    }
                  });
                }}
              >
                <option value="">-- No Banner Featured --</option>
                {upcomingProducts.map(p => (
                  <option key={p._id} value={p._id}>{p.name} - {p.size}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Title</label>
              <input 
                type="text" 
                className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                value={content.upcomingBanner?.title || ''}
                onChange={(e) => {
                  setContent({
                    ...content,
                    upcomingBanner: {
                      ...content.upcomingBanner,
                      title: e.target.value
                    }
                  });
                }}
                placeholder="UPCOMING EXCLUSIVE DROP"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Subtitle / Description</label>
              <input 
                type="text" 
                className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                value={content.upcomingBanner?.subtitle || ''}
                onChange={(e) => {
                  setContent({
                    ...content,
                    upcomingBanner: {
                      ...content.upcomingBanner,
                      subtitle: e.target.value
                    }
                  });
                }}
                placeholder="Stay tuned! Dropping soon."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Custom Image (Optional)</label>
            <p className="text-[11px] text-ink/50 mb-2">If left blank, it will automatically use the first image of the selected upcoming product.</p>
            
            {content.upcomingBanner?.bannerImage ? (
              <div className="relative w-full aspect-[21/9] bg-white mb-2 border border-paper-dark">
                <Image src={content.upcomingBanner.bannerImage} fill className="object-cover" alt="Banner Image" />
              </div>
            ) : (
              content.upcomingBanner?.product && (
                <div className="relative w-full aspect-[21/9] bg-white mb-2 border border-paper-dark flex flex-col items-center justify-center text-ink/40">
                  <p className="text-xs uppercase tracking-widest">Will fall back to product image</p>
                </div>
              )
            )}
            
            <div className="flex gap-2">
              <label className="bg-white border border-paper-dark px-3 py-2 cursor-pointer hover:bg-paper-dark flex items-center justify-center gap-2 text-xs uppercase tracking-widest flex-1">
                <Upload size={14} /> Upload Custom Image
                <input type="file" className="hidden" onChange={(e) => handleUpload(e, url => {
                  setContent({
                    ...content,
                    upcomingBanner: {
                      ...content.upcomingBanner,
                      bannerImage: url
                    }
                  });
                })} />
              </label>
              
              {content.upcomingBanner?.bannerImage && (
                <button 
                  type="button"
                  onClick={() => {
                    setContent({
                      ...content,
                      upcomingBanner: {
                        ...content.upcomingBanner,
                        bannerImage: ''
                      }
                    });
                  }}
                  className="border border-red-200 text-red-500 hover:bg-red-50 px-3 uppercase tracking-widest text-xs"
                >
                  Clear Image
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT CAROUSEL SECTIONS */}
      {sections.map((sec, secIdx) => {
        const secProducts = content[sec.key] || [];
        const currentTitle = content.sectionHeadings?.[sec.titleKey] ?? sec.defaultTitle;
        const currentSubtitle = content.sectionHeadings?.[sec.subtitleKey] ?? sec.defaultSubtitle;

        return (
          <section key={sec.key} className="bg-white p-6 border border-paper-dark shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-paper-dark pb-4 gap-2">
              <div>
                <h2 className="font-serif text-2xl tracking-widest">{secIdx + 3}. "{currentTitle}" Carousel</h2>
                <p className="text-xs text-ink/60 uppercase tracking-wider mt-1">
                  Customize the heading, paragraph description, and featured products for this homepage section.
                </p>
              </div>
            </div>

            {/* Editable Heading Title and Subtitle / Paragraph */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-paper p-4 border border-paper-dark">
              <div>
                <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
                  Section Heading / Title
                </label>
                <input
                  type="text"
                  className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm uppercase"
                  value={currentTitle}
                  onChange={(e) => {
                    setContent({
                      ...content,
                      sectionHeadings: {
                        ...content.sectionHeadings,
                        [sec.titleKey]: e.target.value
                      }
                    });
                  }}
                  placeholder={sec.defaultTitle}
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
                  Section Paragraph / Subtitle
                </label>
                <input
                  type="text"
                  className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                  value={currentSubtitle}
                  onChange={(e) => {
                    setContent({
                      ...content,
                      sectionHeadings: {
                        ...content.sectionHeadings,
                        [sec.subtitleKey]: e.target.value
                      }
                    });
                  }}
                  placeholder={sec.defaultSubtitle}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70 font-bold">
                  Add Product to {currentTitle} (With Image Preview)
                </label>
                <ProductPicker
                  products={products}
                  selectedProducts={secProducts}
                  title={currentTitle}
                  onSelectProduct={(selectedProduct) => {
                    if (selectedProduct && !secProducts.some(p => (p._id || p) === selectedProduct._id)) {
                      setContent({
                        ...content,
                        [sec.key]: [...secProducts, selectedProduct]
                      });
                    }
                  }}
                />
              </div>

              {/* List of currently selected products */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                {secProducts.length === 0 && (
                  <p className="text-sm text-ink/50 uppercase tracking-widest col-span-4 py-4">No products selected. The section will be empty on the homepage.</p>
                )}
                {secProducts.map((product, index) => {
                  const prodData = product._id ? product : products.find(p => p._id === product);
                  if (!prodData) return null;

                  return (
                    <div key={prodData._id} className="border border-paper-dark bg-paper p-3 flex flex-col gap-3 relative group">
                      <div className="relative w-full aspect-[4/5] bg-white">
                        {prodData.images && prodData.images[0] && (
                          <Image src={prodData.images[0].url} fill className="object-cover" alt={prodData.name} />
                        )}
                        <button 
                          onClick={() => {
                            const newSecProducts = [...secProducts];
                            newSecProducts.splice(index, 1);
                            setContent({...content, [sec.key]: newSecProducts});
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                          title={`Remove from ${sec.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm uppercase tracking-widest truncate" title={prodData.name}>{prodData.name}</h4>
                        <p className="text-xs text-ink/60 font-mono mt-1">₹{prodData.price}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}

      {/* SPLIT BANNERS SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm">
        <h2 className="font-serif text-2xl tracking-widest mb-6">7. Split Banners</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {content.splitBanners.map((banner, index) => (
            <div key={index} className="border border-paper-dark p-4 bg-paper/50">
              <h3 className="font-bold uppercase tracking-widest mb-4">Banner {index + 1}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Title</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                    value={banner.title}
                    onChange={(e) => {
                      const newBanners = [...content.splitBanners];
                      newBanners[index].title = e.target.value;
                      setContent({...content, splitBanners: newBanners});
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Link Category (e.g., Jackets)</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                    value={banner.linkCategory}
                    onChange={(e) => {
                      const newBanners = [...content.splitBanners];
                      newBanners[index].linkCategory = e.target.value;
                      setContent({...content, splitBanners: newBanners});
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Image</label>
                  <div className="flex gap-4 items-end">
                    {banner.image && (
                      <div className="relative w-20 h-20 bg-white">
                        <Image src={banner.image} fill className="object-cover" alt="Banner" />
                      </div>
                    )}
                    <label className="bg-white border border-paper-dark px-3 py-2 cursor-pointer hover:bg-paper-dark flex items-center gap-2 text-xs uppercase tracking-widest">
                      <Upload size={14} /> Upload
                      <input type="file" className="hidden" onChange={(e) => handleUpload(e, url => {
                        const newBanners = [...content.splitBanners];
                        newBanners[index].image = url;
                        setContent({...content, splitBanners: newBanners});
                      })} />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CUSTOM BANNERS SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-2xl tracking-widest">8. Custom Banners</h2>
          <button 
            onClick={() => {
              setContent({
                ...content, 
                customBanners: [...(content.customBanners || []), { title: '', subtitle: '', linkText: '', linkUrl: '', image: '' }]
              });
            }}
            className="text-brick border border-brick px-3 py-1 flex items-center gap-1 text-xs uppercase tracking-widest hover:bg-brick hover:text-cream"
          >
            <Plus size={14} /> Add Custom Banner
          </button>
        </div>

        <div className="space-y-8">
          {(content.customBanners || []).length === 0 && (
            <p className="text-sm text-ink/50 uppercase tracking-widest">No custom banners added.</p>
          )}
          
          {(content.customBanners || []).map((banner, bannerIndex) => (
            <div key={bannerIndex} className="border border-paper-dark bg-paper p-6">
              <div className="flex justify-between items-start mb-6">
                <h3 className="font-bold uppercase tracking-widest text-lg">Custom Banner #{bannerIndex + 1}</h3>
                <button 
                  onClick={() => {
                    const newBanners = [...content.customBanners];
                    newBanners.splice(bannerIndex, 1);
                    setContent({...content, customBanners: newBanners});
                  }}
                  className="text-red-500 hover:text-red-700 p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Title (Optional)</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                      value={banner.title}
                      onChange={(e) => {
                        const newBanners = [...content.customBanners];
                        newBanners[bannerIndex].title = e.target.value;
                        setContent({...content, customBanners: newBanners});
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Subtitle / Description (Optional)</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                      value={banner.subtitle}
                      onChange={(e) => {
                        const newBanners = [...content.customBanners];
                        newBanners[bannerIndex].subtitle = e.target.value;
                        setContent({...content, customBanners: newBanners});
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Link Text (e.g., SHOP NOW)</label>
                      <input 
                        type="text" 
                        className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                        value={banner.linkText}
                        onChange={(e) => {
                          const newBanners = [...content.customBanners];
                          newBanners[bannerIndex].linkText = e.target.value;
                          setContent({...content, customBanners: newBanners});
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Link URL (e.g., /shop)</label>
                      <input 
                        type="text" 
                        className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                        value={banner.linkUrl}
                        onChange={(e) => {
                          const newBanners = [...content.customBanners];
                          newBanners[bannerIndex].linkUrl = e.target.value;
                          setContent({...content, customBanners: newBanners});
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Banner Image</label>
                  {banner.image && (
                    <div className="relative w-full aspect-[21/9] bg-white mb-2 border border-paper-dark">
                      <Image src={banner.image} fill className="object-cover" alt="Banner" />
                    </div>
                  )}
                  <label className="bg-white border border-paper-dark px-3 py-2 cursor-pointer hover:bg-paper-dark flex items-center justify-center gap-2 text-xs uppercase tracking-widest w-full">
                    <Upload size={14} /> {banner.image ? 'Replace Image' : 'Upload Image'}
                    <input type="file" className="hidden" onChange={(e) => handleUpload(e, url => {
                      const newBanners = [...content.customBanners];
                      newBanners[bannerIndex].image = url;
                      setContent({...content, customBanners: newBanners});
                    })} />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT US SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm mt-8">
        <h2 className="font-serif text-2xl tracking-widest mb-6">9. About Us Content</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Page Title</label>
              <input 
                type="text" 
                className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                value={content.about?.title || ''}
                onChange={(e) => {
                  setContent({
                    ...content,
                    about: { ...content.about, title: e.target.value }
                  });
                }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Italic Quote</label>
              <textarea 
                rows={2}
                className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                value={content.about?.quote || ''}
                onChange={(e) => {
                  setContent({
                    ...content,
                    about: { ...content.about, quote: e.target.value }
                  });
                }}
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Story Description (Markdown / Line breaks allowed)</label>
              <textarea 
                rows={8}
                className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                value={content.about?.description || ''}
                onChange={(e) => {
                  setContent({
                    ...content,
                    about: { ...content.about, description: e.target.value }
                  });
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">About Us Photo</label>
            {content.about?.image && (
              <div className="relative w-full max-w-[300px] aspect-[3/4] bg-white mb-2 border border-paper-dark">
                <Image src={content.about.image} fill className="object-cover" alt="About Us" />
              </div>
            )}
            <label className="bg-white border border-paper-dark px-3 py-2 cursor-pointer hover:bg-paper-dark flex items-center justify-center gap-2 text-xs uppercase tracking-widest w-full max-w-[300px]">
              <Upload size={14} /> {content.about?.image ? 'Replace Image' : 'Upload Image'}
              <input type="file" className="hidden" onChange={(e) => handleUpload(e, url => {
                setContent({
                  ...content,
                  about: { ...content.about, image: url }
                });
              })} />
            </label>
          </div>
        </div>
      </section>

      {/* TERMS & CONDITIONS SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm mt-8">
        <h2 className="font-serif text-2xl tracking-widest mb-6">10. Terms & Conditions</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1 text-ink/70">Content (HTML Supported)</label>
            <p className="text-[11px] text-ink/50 mb-2">You can use basic HTML tags like &lt;p&gt;, &lt;br/&gt;, &lt;strong&gt;, &lt;h2&gt;, etc. to format your text.</p>
            <textarea 
              rows={20}
              className="w-full p-4 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm leading-relaxed"
              value={content.terms || ''}
              onChange={(e) => {
                setContent({
                  ...content,
                  terms: e.target.value
                });
              }}
              placeholder="<section><p>Enter terms and conditions here...</p></section>"
            />
          </div>
        </div>
      </section>

      {/* HELP CENTRE FAQ SECTION */}
      <section className="bg-white p-6 border border-paper-dark shadow-sm mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-2xl tracking-widest">11. Help Centre FAQs</h2>
          <button 
            onClick={() => {
              setContent({
                ...content, 
                faqs: [...(content.faqs || []), { q: '', a: '' }]
              });
            }}
            className="text-brick border border-brick px-3 py-1 flex items-center gap-1 text-xs uppercase tracking-widest hover:bg-brick hover:text-cream"
          >
            <Plus size={14} /> Add FAQ
          </button>
        </div>

        <div className="space-y-6">
          {(content.faqs || []).length === 0 && (
            <p className="text-sm text-ink/50 uppercase tracking-widest py-4">No FAQs added yet. Custom FAQs will fall back to defaults on the customer site.</p>
          )}

          {(content.faqs || []).map((faq, index) => (
            <div key={index} className="border border-paper-dark bg-paper p-4 relative">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold uppercase tracking-widest text-xs text-ink/75">FAQ #{index + 1}</h3>
                <button 
                  onClick={() => {
                    const newFaqs = [...content.faqs];
                    newFaqs.splice(index, 1);
                    setContent({...content, faqs: newFaqs});
                  }}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest mb-1 text-ink/60">Question</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                    value={faq.q || ''}
                    onChange={(e) => {
                      const newFaqs = [...content.faqs];
                      newFaqs[index].q = e.target.value;
                      setContent({...content, faqs: newFaqs});
                    }}
                    placeholder="e.g., What is your refund policy?"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest mb-1 text-ink/60">Answer</label>
                  <textarea 
                    rows={3}
                    className="w-full p-2 border border-paper-dark bg-white focus:outline-none focus:border-brick font-mono text-sm"
                    value={faq.a || ''}
                    onChange={(e) => {
                      const newFaqs = [...content.faqs];
                      newFaqs[index].a = e.target.value;
                      setContent({...content, faqs: newFaqs});
                    }}
                    placeholder="e.g., Since our products are thrifted, we do not accept returns..."
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
