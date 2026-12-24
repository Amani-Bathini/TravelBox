import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  initializeStoreData,
  readStorage,
  resetAllStoreData,
  writeStorage,
} from '../utils/localStorage';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import {
  calculateCustomBoxTotals,
  calculateOrderTotals,
  sanitizePrice,
  sanitizeQuantity,
} from '../utils/pricing';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { currentUser, isAdmin } = useAuth();
  const { notify } = useToast();

  const [categories, setCategories] = useState(() => {
    initializeStoreData();
    return readStorage(STORAGE_KEYS.CATEGORIES, []);
  });

  const [products, setProducts] = useState(() => {
    initializeStoreData();
    return readStorage(STORAGE_KEYS.PRODUCTS, []);
  });

  const [kits, setKits] = useState(() => {
    initializeStoreData();
    return readStorage(STORAGE_KEYS.KITS, []);
  });

  const [orders, setOrders] = useState(() => {
    initializeStoreData();
    return readStorage(STORAGE_KEYS.ORDERS, []);
  });

  const [settings, setSettings] = useState(() => {
    initializeStoreData();
    return readStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  });

  const [allCarts, setAllCarts] = useState(() => readStorage(STORAGE_KEYS.CARTS, {}));
  const [allWishlists, setAllWishlists] = useState(() => readStorage(STORAGE_KEYS.WISHLISTS, {}));

  // Sync cart when Auth merges guest cart on login/register
  useEffect(() => {
    const syncHandler = () => {
      setAllCarts(readStorage(STORAGE_KEYS.CARTS, {}));
    };
    window.addEventListener('travelbox-cart-sync', syncHandler);
    return () => window.removeEventListener('travelbox-cart-sync', syncHandler);
  }, []);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.KITS, kits);
  }, [kits]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CARTS, allCarts);
  }, [allCarts]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WISHLISTS, allWishlists);
  }, [allWishlists]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  // Scoped cart key: strictly isolated per customer ID (guests get 'guest', admins don't shop)
  const cartOwnerKey = currentUser
    ? currentUser.role === 'customer'
      ? currentUser.id
      : null
    : 'guest';

  const rawCart = cartOwnerKey ? allCarts[cartOwnerKey] || [] : [];
  // Keep product prices and images synchronized with the live stored catalog
  const cart = rawCart.map((item) => {
    if (item.type === 'product') {
      const liveProd = products.find((p) => p.id === item.productId);
      if (!liveProd) return item;
      const livePrice = sanitizePrice(liveProd.sellingPrice ?? liveProd.price);
      return {
        ...item,
        name: liveProd.name,
        image: liveProd.image || item.image,
        price: livePrice,
        category: liveProd.category,
      };
    }
    if (item.type === 'custom-box' && Array.isArray(item.boxItems) && item.boxItems.length > 0) {
      const syncedBoxItems = item.boxItems.map((sub) => {
        const liveProd = products.find((p) => p.id === sub.productId);
        if (!liveProd) return sub;
        return {
          ...sub,
          name: liveProd.name,
          image: liveProd.image || sub.image,
          price: sanitizePrice(liveProd.sellingPrice ?? liveProd.price),
        };
      });
      const discountRate = item.boxMeta?.discountPercent ?? 0;
      const { total: syncedBoxTotal } = calculateCustomBoxTotals(syncedBoxItems, discountRate);
      return {
        ...item,
        image: syncedBoxItems[0]?.image || item.image,
        boxItems: syncedBoxItems,
        price: syncedBoxTotal,
      };
    }
    return item;
  });
  const wishlistIds =
    currentUser?.role === 'customer' ? allWishlists[currentUser.id] || [] : [];

  const setUserCart = useCallback(
    (updater) => {
      if (!cartOwnerKey) return;
      setAllCarts((prev) => {
        const currentList = prev[cartOwnerKey] || [];
        const nextList = typeof updater === 'function' ? updater(currentList) : updater;
        return { ...prev, [cartOwnerKey]: nextList };
      });
    },
    [cartOwnerKey]
  );

  // Cart Actions
  const addToCart = (product, quantity = 1) => {
    if (isAdmin) {
      notify('Super Admin accounts cannot place customer orders.', 'error');
      return false;
    }
    if (!product || product.stock <= 0) {
      notify('This item is currently out of stock.', 'error');
      return false;
    }
    const qtyToAdd = sanitizeQuantity(quantity, product.stock);
    const unitPrice = sanitizePrice(product.sellingPrice ?? product.price);
    setUserCart((prev) => {
      const idx = prev.findIndex((item) => item.id === product.id && item.type === 'product');
      if (idx >= 0) {
        const nextQty = sanitizeQuantity(prev[idx].quantity + qtyToAdd, product.stock);
        const copy = [...prev];
        copy[idx] = { ...copy[idx], price: unitPrice, quantity: nextQty };
        return copy;
      }
      return [
        ...prev,
        {
          id: product.id,
          type: 'product',
          productId: product.id,
          name: product.name,
          image: product.image,
          price: unitPrice,
          quantity: qtyToAdd,
          category: product.category,
        },
      ];
    });
    notify(`Added "${product.name}" to your cart.`);
    return true;
  };

  const addCustomBoxToCart = ({ name, meta, items, totalPrice }) => {
    if (isAdmin) {
      notify('Super Admin accounts cannot add items to a customer cart.', 'error');
      return false;
    }
    if (!items || items.length === 0) {
      notify('Add at least one item to your Travel Box first.', 'error');
      return false;
    }
    const boxId = `box-${Date.now()}`;
    setUserCart((prev) => [
      ...prev,
      {
        id: boxId,
        type: 'custom-box',
        name: name || `${meta.destination} Travel Box`,
        image: items[0]?.product?.image || '',
        price: sanitizePrice(totalPrice),
        quantity: 1,
        boxMeta: meta,
        boxItems: items.map((entry) => ({
          productId: entry.product.id,
          name: entry.product.name,
          price: sanitizePrice(entry.product.price),
          quantity: sanitizeQuantity(entry.quantity, entry.product.stock),
          image: entry.product.image,
        })),
      },
    ]);
    notify(`Added "${name}" to your cart!`);
    return true;
  };

  const addKitToCart = (kit) => {
    if (isAdmin) {
      notify('Super Admin accounts cannot add items to a customer cart.', 'error');
      return false;
    }
    const resolvedItems = (kit.items || [])
      .map((entry) => {
        const prod = products.find((p) => p.id === entry.productId);
        return prod ? { product: prod, quantity: entry.quantity } : null;
      })
      .filter(Boolean);

    if (resolvedItems.length === 0) {
      notify('This travel kit has no available items.', 'error');
      return false;
    }

    const { total: finalPrice, discountRate } = calculateCustomBoxTotals(
      resolvedItems,
      kit.discountPercent || 0
    );

    return addCustomBoxToCart({
      name: kit.name,
      meta: {
        destination: kit.destination,
        duration: kit.duration,
        travelType: kit.travelType,
        kitId: kit.id,
        discountPercent: discountRate,
      },
      items: resolvedItems,
      totalPrice: finalPrice,
    });
  };

  const updateCartQty = (cartItemId, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setUserCart((prev) =>
      prev.map((item) => {
        if (item.id !== cartItemId) return item;
        if (item.type === 'product') {
          const prod = products.find((p) => p.id === item.productId);
          const maxStock = prod ? prod.stock : 99;
          return { ...item, quantity: sanitizeQuantity(nextQty, maxStock) };
        }
        return { ...item, quantity: sanitizeQuantity(nextQty, 20) };
      })
    );
  };

  const removeFromCart = (cartItemId) => {
    setUserCart((prev) => prev.filter((item) => item.id !== cartItemId));
    notify('Item removed from cart.', 'success');
  };

  const clearCart = () => {
    setUserCart([]);
  };

  // Wishlist Actions (strictly per customer)
  const toggleWishlist = (productId) => {
    if (!currentUser) {
      notify('Please sign in as a customer to save items to your wishlist.', 'error');
      return { ok: false, requireAuth: true };
    }
    if (currentUser.role !== 'customer') {
      notify('Only customer accounts have wishlists.', 'error');
      return { ok: false };
    }
    const existing = allWishlists[currentUser.id] || [];
    const isPresent = existing.includes(productId);
    const nextList = isPresent
      ? existing.filter((id) => id !== productId)
      : [...existing, productId];

    setAllWishlists((prev) => ({
      ...prev,
      [currentUser.id]: nextList,
    }));
    notify(isPresent ? 'Removed from wishlist.' : 'Saved to your wishlist!');
    return { ok: true, added: !isPresent };
  };

  const moveWishlistToCart = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const added = addToCart(product, 1);
    if (added && currentUser?.role === 'customer') {
      setAllWishlists((prev) => ({
        ...prev,
        [currentUser.id]: (prev[currentUser.id] || []).filter((id) => id !== productId),
      }));
    }
  };

  // Orders
  const placeOrder = ({ shippingAddress, paymentMethod }) => {
    if (!currentUser || currentUser.role !== 'customer') {
      return { ok: false, error: 'Please sign in with a customer account to place an order.' };
    }
    if (cart.length === 0) {
      return { ok: false, error: 'Your cart is empty.' };
    }

    const totals = calculateOrderTotals(cart, settings);

    const orderId = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      userId: currentUser.id,
      customerName: shippingAddress.fullName || currentUser.name,
      customerEmail: currentUser.email,
      shippingAddress,
      paymentMethod,
      items: cart,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      taxAmount: totals.taxAmount,
      total: totals.total,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    // Deduct stock for purchased items
    setProducts((prevProducts) =>
      prevProducts.map((prod) => {
        let purchasedQty = 0;
        for (const item of cart) {
          if (item.type === 'product' && item.productId === prod.id) {
            purchasedQty += item.quantity;
          } else if (item.type === 'custom-box' && item.boxItems) {
            for (const sub of item.boxItems) {
              if (sub.productId === prod.id) {
                purchasedQty += sub.quantity * item.quantity;
              }
            }
          }
        }
        if (purchasedQty <= 0) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - purchasedQty),
          popularity: (prod.popularity || 50) + purchasedQty,
        };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return { ok: true, order: newOrder };
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    notify(`Order ${orderId} marked as ${newStatus}.`);
  };

  // Product CRUD (Admin)
  const addProduct = (productData) => {
    const cat = categories.find((c) => c.id === productData.categoryId);
    const sellingPrice = sanitizePrice(productData.sellingPrice ?? productData.price);
    const rawMrp = sanitizePrice(productData.mrp ?? productData.originalPrice);
    const mrp = rawMrp > sellingPrice ? rawMrp : sellingPrice;
    const cleanImage = productData.image.trim();
    const newProduct = {
      id: `prd-${Date.now()}`,
      name: productData.name.trim(),
      brand: (productData.brand || 'TravelBox').trim(),
      categoryId: productData.categoryId,
      category: cat ? cat.name : productData.category,
      price: sellingPrice,
      sellingPrice,
      originalPrice: mrp > sellingPrice ? mrp : null,
      mrp,
      priceVerified: true,
      priceVerifiedDate: new Date().toISOString().slice(0, 10),
      stock: Math.max(0, Math.floor(Number(productData.stock) || 0)),
      rating: Number(productData.rating) || 4.7,
      reviewCount: 0,
      popularity: 75,
      featured: Boolean(productData.featured),
      trending: Boolean(productData.trending),
      image: cleanImage,
      images: [cleanImage],
      description: productData.description.trim(),
      specifications: productData.specifications || {},
      reviews: [],
      tags: productData.tags || [],
    };
    setProducts((prev) => [newProduct, ...prev]);
    notify(`Product "${newProduct.name}" created.`);
    return newProduct;
  };

  const updateProduct = (id, updates) => {
    const cat = categories.find((c) => c.id === updates.categoryId);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const sellingPrice = sanitizePrice(updates.sellingPrice ?? updates.price ?? p.price);
        const hasExplicitMrp = updates.mrp !== undefined || updates.originalPrice !== undefined;
        const rawMrp = hasExplicitMrp
          ? sanitizePrice(updates.mrp ?? updates.originalPrice)
          : sanitizePrice(p.mrp ?? p.originalPrice);
        const mrp = rawMrp > sellingPrice ? rawMrp : sellingPrice;
        const nextImage = updates.image !== undefined ? updates.image.trim() : p.image;
        const nextImages =
          updates.image !== undefined && updates.image.trim() !== p.image
            ? [nextImage, ...(p.images || []).filter((u) => u !== p.image && u !== nextImage)]
            : p.images;
        return {
          ...p,
          ...updates,
          category: cat ? cat.name : updates.category || p.category,
          price: sellingPrice,
          sellingPrice,
          originalPrice: mrp > sellingPrice ? mrp : null,
          mrp,
          image: nextImage,
          images: nextImages,
          stock: Math.max(0, Math.floor(Number(updates.stock ?? p.stock) || 0)),
        };
      })
    );
    notify('Product updated.');
  };

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    notify('Product deleted.');
  };

  const addReview = (productId, { author, rating, comment }) => {
    const newRev = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      rating: Number(rating),
      date: new Date().toISOString().slice(0, 10),
      comment: comment.trim(),
    };
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextReviews = [newRev, ...(p.reviews || [])];
        const nextCount = (p.reviewCount || 0) + 1;
        const avg =
          nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length;
        return {
          ...p,
          reviews: nextReviews,
          reviewCount: nextCount,
          rating: Number(avg.toFixed(1)),
        };
      })
    );
    notify('Thank you for your review!');
  };

  // Category CRUD (Admin)
  const addCategory = (catData) => {
    const cleanName = catData.name.trim();
    const newCat = {
      id: `cat-${Date.now()}`,
      name: cleanName,
      slug: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: catData.description.trim(),
      image: catData.image.trim(),
    };
    setCategories((prev) => [...prev, newCat]);
    notify(`Category "${cleanName}" added.`);
  };

  const updateCategory = (id, updates) => {
    const cleanName = updates.name.trim();
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              name: cleanName,
              slug: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              description: updates.description.trim(),
              image: updates.image.trim(),
            }
          : c
      )
    );
    setProducts((prev) =>
      prev.map((p) => (p.categoryId === id ? { ...p, category: cleanName } : p))
    );
    notify(`Category "${cleanName}" updated.`);
  };

  const deleteCategory = (id) => {
    const inUse = products.some((p) => p.categoryId === id);
    if (inUse) {
      notify('Cannot delete a category that still contains products. Reassign or remove its products first.', 'error');
      return false;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
    notify('Category deleted.');
    return true;
  };

  // Travel Kits CRUD (Admin)
  const addKit = (kitData) => {
    const newKit = {
      id: `kit-${Date.now()}`,
      ...kitData,
      discountPercent: Number(kitData.discountPercent) || 0,
    };
    setKits((prev) => [newKit, ...prev]);
    notify(`Travel kit "${newKit.name}" created.`);
  };

  const updateKit = (id, updates) => {
    setKits((prev) =>
      prev.map((k) =>
        k.id === id
          ? {
              ...k,
              ...updates,
              discountPercent: Number(updates.discountPercent ?? k.discountPercent),
            }
          : k
      )
    );
    notify('Travel kit updated.');
  };

  const deleteKit = (id) => {
    setKits((prev) => prev.filter((k) => k.id !== id));
    notify('Travel kit deleted.');
  };

  const toggleKitFeatured = (id) => {
    setKits((prev) =>
      prev.map((k) => (k.id === id ? { ...k, featured: !k.featured } : k))
    );
  };

  const subscribeNewsletter = (email) => {
    const clean = (email || '').trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      notify('Please enter a valid email address.', 'error');
      return false;
    }
    const existing = readStorage(STORAGE_KEYS.NEWSLETTER, []);
    if (existing.includes(clean)) {
      notify('You are already subscribed to TravelBox updates!');
      return true;
    }
    writeStorage(STORAGE_KEYS.NEWSLETTER, [...existing, clean]);
    notify('Subscribed! Watch your inbox for packing guides and kit drops.');
    return true;
  };

  const updateSettings = (nextSettings) => {
    setSettings((prev) => ({ ...prev, ...nextSettings }));
    notify('Store settings saved.');
  };

  const resetDemoCatalog = () => {
    resetAllStoreData();
    setCategories(readStorage(STORAGE_KEYS.CATEGORIES, []));
    setProducts(readStorage(STORAGE_KEYS.PRODUCTS, []));
    setKits(readStorage(STORAGE_KEYS.KITS, []));
    setOrders(readStorage(STORAGE_KEYS.ORDERS, []));
    setAllCarts({});
    setAllWishlists({});
    setSettings(DEFAULT_SETTINGS);
    notify('Demo store data restored to initial defaults.');
  };

  // Computed metrics using single shared price calculator
  const cartCount = cart.reduce((sum, item) => sum + sanitizeQuantity(item.quantity), 0);
  const cartTotals = calculateOrderTotals(cart, settings);
  const cartSubtotal = cartTotals.subtotal;
  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const customerOrders =
    currentUser?.role === 'customer'
      ? orders.filter((o) => o.userId === currentUser.id)
      : [];

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        kits,
        allOrders: orders,
        customerOrders,
        cart,
        cartCount,
        cartSubtotal,
        cartTotals,
        wishlistIds,
        wishlistProducts,
        addToCart,
        addCustomBoxToCart,
        addKitToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        moveWishlistToCart,
        placeOrder,
        updateOrderStatus,
        addProduct,
        updateProduct,
        deleteProduct,
        addReview,
        addCategory,
        updateCategory,
        deleteCategory,
        addKit,
        updateKit,
        deleteKit,
        toggleKitFeatured,
        subscribeNewsletter,
        settings,
        updateSettings,
        resetDemoCatalog,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
