
/* SOLUNA - SİPARİŞ VE ÖDEME YÖNETİMİ */

const SolunaOrders = (function () {

    const ORDER_STATUSES = [
        "Sipariş alındı",
        "Hazırlanıyor",
        "Kargoya verildi",
        "Teslim edildi",
        "İptal edildi"
    ];

    function getStatusBadgeClass(status) {

        switch (status) {

            case "Sipariş alındı":
                return "bg-primary-subtle text-primary";

            case "Hazırlanıyor":
                return "bg-info-subtle text-info";

            case "Kargoya verildi":
                return "bg-warning-subtle text-dark";

            case "Teslim edildi":
                return "bg-success-subtle text-success";

            case "İptal edildi":
                return "bg-danger-subtle text-danger";

            default:
                return "bg-secondary-subtle text-secondary";
        }
    }

    function createOrder(payload) {

        const customer = SolunaAuth.getCustomerSession();

        if (!customer) {
            return {
                ok: false,
                message: "Lütfen hesabınıza giriş yapınız."
            };
        }

        const {
            fullName,
            phone,
            address,
            note,
            paymentMethod
        } = payload;

        if (
            !String(fullName || "").trim() ||
            !String(phone || "").trim() ||
            !String(address || "").trim()
        ) {
            return {
                ok: false,
                message: "Teslimat bilgileri eksik."
            };
        }

        if (!["card", "cash"].includes(paymentMethod)) {
            return {
                ok: false,
                message: "Ödeme yöntemi geçersiz."
            };
        }

        const summary = SolunaCart.getDetailedCart();

        if (!summary.items.length) {
            return {
                ok: false,
                message: "Sepetiniz boş."
            };
        }

        if (summary.hasStockIssue) {
            return {
                ok: false,
                message: "Sepetinizde stok sorunu bulunan ürünler var."
            };
        }

        const originalProducts = SolunaDB.getProducts();

        const products = JSON.parse(
            JSON.stringify(originalProducts)
        );

        for (const entry of summary.items) {

            const product = products.find(
                p => p.id === entry.product.id
            );

            if (
                !product ||
                product.active === false ||
                !Number.isInteger(entry.quantity) ||
                entry.quantity <= 0 ||
                Number(product.stock) < entry.quantity
            ) {
                return {
                    ok: false,
                    message: entry.product.name + " için yeterli stok yok."
                };
            }

            product.stock =
                Number(product.stock) - entry.quantity;
        }

        const newOrder = {

            id: SolunaDB.generateId("SP"),

            customerId: customer.id,

            customerName: fullName.trim(),

            phone: phone.trim(),

            address: address.trim(),

            note: String(note || "").trim(),

            items: summary.items.map(entry => ({

                productId: entry.product.id,

                name: entry.product.name,

                unitPrice: entry.basePrice,

                finalPrice: entry.finalUnitPrice,

                quantity: entry.quantity

            })),

            subtotal: summary.subtotal,

            discount: summary.discount,

            shipping: 0,

            total: summary.total,

            paymentMethod: paymentMethod === "card"
                ? "Kartlı Test Ödeme"
                : "Kapıda Ödeme",

            paymentStatus: paymentMethod === "card"
                ? "Test işlemi başarılı"
                : "Ödeme bekleniyor",

            status: "Sipariş alındı",

            createdAt: new Date().toISOString()

        };

        if (!SolunaDB.saveProducts(products)) {

            return {
                ok: false,
                message: "Stok bilgileri kaydedilemedi."
            };

        }

        const orders = SolunaDB.getOrders();

        orders.unshift(newOrder);

        if (!SolunaDB.saveOrders(orders)) {

            SolunaDB.saveProducts(originalProducts);

            return {
                ok: false,
                message: "Sipariş kaydedilemedi."
            };

        }

        SolunaCart.clearCart();

        return {
            ok: true,
            order: newOrder
        };
    }

    // Eski sayfalarla uyumluluk

    function createDemoOrder(payload) {

        return createOrder({
            ...payload,
            paymentMethod: "card"
        });

    }

    function getCustomerOrders(customerId) {

        const customer = SolunaAuth.getCustomerSession();

        if (!customer || customer.id !== customerId) {
            return [];
        }

        return SolunaDB.getOrders()
            .filter(order => order.customerId === customerId);

    }

    return {
        ORDER_STATUSES,
        getStatusBadgeClass,
        createOrder,
        createDemoOrder,
        getCustomerOrders
    };

})();
