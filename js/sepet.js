/* ==========================================================
   SOLUNA - SEPET VE FAVORİ YÖNETİMİ
   Her müşterinin sepeti ve favorileri kendi hesabına izole edilir.
   ========================================================== */

const SolunaCart = (function () {
    function getActiveCustomerId() {
        const customer = SolunaAuth.getCustomerSession();
        return customer ? customer.id : null;
    }

    function getCartItems() {
        const customerId = getActiveCustomerId();
        if (!customerId) return [];
        const allCarts = SolunaDB.getAllCarts();
        return allCarts[customerId] || [];
    }

    function saveCartItems(items) {
        const customerId = getActiveCustomerId();
        if (!customerId) return;
        const allCarts = SolunaDB.getAllCarts();
        allCarts[customerId] = items;
        SolunaDB.saveAllCarts(allCarts);
        SolunaUI.updateCartBadge();
    }

    function addToCart(productId, qty) {
        if (!SolunaAuth.requireCustomerAction("Sepete ürün eklemek")) return false;

        const quantity = Math.max(1, Number(qty) || 1);
        const product = SolunaDB.getProducts().find(p => p.id === productId && p.active !== false);
        if (!product) {
            SolunaUI.showToast("Ürün bulunamadı veya satışa kapalı.", "error");
            return false;
        }

        if (product.stock <= 0) {
            SolunaUI.showToast("Bu ürün şu anda stokta bulunmamaktadır.", "warning");
            return false;
        }

        const cart = getCartItems();
        const existing = cart.find(item => item.productId === productId);
        const newTotalQty = (existing ? existing.quantity : 0) + quantity;

        if (newTotalQty > product.stock) {
            SolunaUI.showToast(`Stok yetersiz. Maksimum ${product.stock} adet ekleyebilirsiniz.`, "warning");
            return false;
        }

        if (existing) {
            existing.quantity = newTotalQty;
        } else {
            cart.push({ productId, quantity });
        }

        saveCartItems(cart);
        SolunaUI.showToast(`"${product.name}" sepetinize eklendi.`);
        return true;
    }

    function updateQuantity(productId, delta) {
        const product = SolunaDB.getProducts().find(p => p.id === productId);
        const cart = getCartItems();
        const item = cart.find(i => i.productId === productId);
        if (!item) return;

        const targetQty = item.quantity + delta;
        if (targetQty <= 0) {
            removeFromCart(productId);
            return;
        }

        if (product && targetQty > product.stock) {
            SolunaUI.showToast(`Bu üründen stokta en fazla ${product.stock} adet bulunmaktadır.`, "warning");
            return;
        }

        item.quantity = targetQty;
        saveCartItems(cart);
    }

    function removeFromCart(productId) {
        const cart = getCartItems().filter(i => i.productId !== productId);
        saveCartItems(cart);
    }

    function clearCart() {
        saveCartItems([]);
    }

    // Sepetteki ürünleri güncel ürün fiyatları ve stoklarıyla birleştirir
    function getDetailedCart() {
        const products = SolunaDB.getProducts();
        const cart = getCartItems();

        let subtotal = 0;
        let discount = 0;
        let total = 0;
        let hasStockIssue = false;

        const detailedItems = cart.map(entry => {
            const product = products.find(p => p.id === entry.productId);
            if (!product || product.active === false) return null;

            const basePrice = Number(product.price) || 0;
            const hasDiscount = product.discountPrice !== null && product.discountPrice !== undefined && Number(product.discountPrice) > 0 && Number(product.discountPrice) < basePrice;
            const finalUnitPrice = hasDiscount ? Number(product.discountPrice) : basePrice;

            const validQty = Math.min(entry.quantity, Math.max(0, product.stock));
            if (entry.quantity > product.stock || product.stock <= 0) {
                hasStockIssue = true;
            }

            const lineBase = basePrice * entry.quantity;
            const lineFinal = finalUnitPrice * entry.quantity;

            subtotal += lineBase;
            discount += (lineBase - lineFinal);
            total += lineFinal;

            return {
                product,
                quantity: entry.quantity,
                validQty,
                basePrice,
                finalUnitPrice,
                hasDiscount,
                lineTotal: lineFinal
            };
        }).filter(Boolean);

        return {
            items: detailedItems,
            subtotal,
            discount,
            total,
            hasStockIssue
        };
    }

    // Favori işlemleri
    function getFavorites() {
        const customerId = getActiveCustomerId();
        if (!customerId) return [];
        const allFavs = SolunaDB.getAllFavorites();
        return allFavs[customerId] || [];
    }

    function isFavorite(productId) {
        return getFavorites().includes(productId);
    }

    function toggleFavorite(productId) {
        if (!SolunaAuth.requireCustomerAction("Ürünleri favorilerinize eklemek")) return false;
        const customerId = getActiveCustomerId();
        const allFavs = SolunaDB.getAllFavorites();
        const list = allFavs[customerId] || [];

        const idx = list.indexOf(productId);
        let added = false;
        if (idx >= 0) {
            list.splice(idx, 1);
            SolunaUI.showToast("Ürün favorilerden çıkarıldı.");
        } else {
            list.push(productId);
            added = true;
            SolunaUI.showToast("Ürün favorilerinize eklendi.");
        }
        allFavs[customerId] = list;
        SolunaDB.saveAllFavorites(allFavs);
        return added;
    }

    return {
        getCartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getDetailedCart,
        getFavorites,
        isFavorite,
        toggleFavorite
    };
})();
