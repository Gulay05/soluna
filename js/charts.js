
/* ==========================================================
   SOLUNA - DİNAMİK İSTATİSTİKLER VE GRAFİKLER
   ========================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const customers = SolunaDB.getCustomers();
    const products = SolunaDB.getProducts();
    const categories = SolunaDB.getCategories();
    const appointments = SolunaDB.getAppointments();
    const orders = SolunaDB.getOrders();
    const animals = SolunaDB.getAnimals();
    const adoptions = SolunaDB.getAdoptions();

    const adoptedAnimals = animals.filter(
        a => a.status === "Sahiplendirildi"
    );

    const activeProducts = products.filter(
        p => p.active !== false
    );

    const activeAppointments = appointments.filter(
        a => !["İptal edildi", "Reddedildi"].includes(a.status)
    );

    const activeOrders = orders.filter(
        o => o.status !== "İptal edildi"
    );

    // Özet istatistik kartları

    function setStat(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    setStat("statTotalCustomers", customers.length);
    setStat("statTotalProducts", activeProducts.length);
    setStat("statTotalAppointments", appointments.length);
    setStat("statTotalAdopted", adoptedAnimals.length);

    if (typeof Chart === "undefined") {
        console.error("Chart.js yüklenemedi.");
        return;
    }

    // Son altı ayın otomatik hesaplanması

    const now = new Date();

    const months = Array.from({ length: 6 }, (_, i) =>
        new Date(
            now.getFullYear(),
            now.getMonth() - 5 + i,
            1
        )
    );

    const labels = months.map(d =>
        d.toLocaleDateString("tr-TR", {
            month: "long",
            year: "numeric"
        })
    );

    function monthly(records, field) {

        return months.map(month =>
            records.filter(record => {

                if (!record[field]) return false;

                const date = new Date(record[field]);

                return date.getFullYear() === month.getFullYear() &&
                       date.getMonth() === month.getMonth();

            }).length
        );
    }

    function grooming(appointment) {
        return /kuaför|bakım/i.test(
            appointment.serviceName || ""
        );
    }

    const baseColors = {
        green: "#1e3d2b",
        greenSoft: "rgba(30, 61, 43, 0.78)",
        accent: "#c45532",
        accentSoft: "rgba(196, 85, 50, 0.78)",
        gold: "#d4a038",
        teal: "#3d7b74",
        slate: "#5c6f7e",
        sage: "#7fa083"
    };

    // 1. AYLIK VETERİNER RANDEVULARI

    const ctxAppointments = document.getElementById(
        "chartMonthlyAppointments"
    );

    if (ctxAppointments) {

        new Chart(ctxAppointments, {

            type: "line",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "Klinik Muayene & Aşı Randevuları",

                        data: monthly(
                            activeAppointments.filter(
                                a => !grooming(a)
                            ),
                            "date"
                        ),

                        borderColor: baseColors.green,
                        backgroundColor: "rgba(30, 61, 43, 0.12)",
                        fill: true,
                        tension: 0.35
                    },
                    {
                        label: "Bakım & Pet Kuaför",

                        data: monthly(
                            activeAppointments.filter(grooming),
                            "date"
                        ),

                        borderColor: baseColors.accent,
                        backgroundColor: "transparent",
                        borderDash: [5, 4],
                        tension: 0.35
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "top"
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }

    // 2. ÜRÜN KATEGORİLERİNİN DAĞILIMI

    const ctxProductCats = document.getElementById(
        "chartProductCategories"
    );

    if (ctxProductCats) {

        const catLabels = [];
        const catCounts = [];

        categories.forEach(category => {

            const count = activeProducts.filter(
                p => p.category === category.id
            ).length;

            if (count > 0) {
                catLabels.push(category.name);
                catCounts.push(count);
            }
        });

        new Chart(ctxProductCats, {

            type: "doughnut",

            data: {
                labels: catLabels,

                datasets: [{
                    data: catCounts,

                    backgroundColor: [
                        baseColors.green,
                        baseColors.accent,
                        baseColors.gold,
                        baseColors.teal,
                        baseColors.sage,
                        baseColors.slate,
                        "#9a7b56"
                    ],

                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom",

                        labels: {
                            boxWidth: 12,
                            padding: 12
                        }
                    }
                }
            }
        });
    }

    // 3. AYLIK SİPARİŞ SAYILARI

    const ctxOrders = document.getElementById(
        "chartMonthlyOrders"
    );

    if (ctxOrders) {

        new Chart(ctxOrders, {

            type: "bar",

            data: {
                labels: labels,

                datasets: [{
                    label: "Tamamlanan & Alınan Siparişler",

                    data: monthly(
                        activeOrders,
                        "createdAt"
                    ),

                    backgroundColor: baseColors.greenSoft,
                    borderColor: baseColors.green,
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }

    // 4. HAYVAN TÜRLERİNE GÖRE SAHİPLENDİRME

    const ctxSpecies = document.getElementById(
        "chartAdoptionSpecies"
    );

    if (ctxSpecies) {

        const speciesSource = adoptedAnimals.length ? adoptedAnimals : animals;
        const speciesNote = document.getElementById("adoptionChartNote");

        if (speciesNote && !adoptedAnimals.length) {
            speciesNote.textContent = "Henüz sahiplendirilmiş kayıt yok. Grafik, kayıtlı hayvanların tür dağılımını gösterir.";
        }

        const catCount = speciesSource.filter(
            a => a.species === "Kedi"
        ).length;

        const dogCount = speciesSource.filter(
            a => a.species === "Köpek"
        ).length;

        const birdCount = speciesSource.filter(
            a => a.species === "Kuş"
        ).length;

        const otherCount = speciesSource.filter(
            a => !["Kedi", "Köpek", "Kuş"].includes(a.species)
        ).length;

        new Chart(ctxSpecies, {

            type: "pie",

            data: {
                labels: [
                    "Kedi",
                    "Köpek",
                    "Kuş",
                    "Diğer"
                ],

                datasets: [{
                    data: [
                        catCount,
                        dogCount,
                        birdCount,
                        otherCount
                    ],

                    backgroundColor: [
                        baseColors.green,
                        baseColors.accent,
                        baseColors.gold,
                        baseColors.teal
                    ],

                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom",

                        labels: {
                            boxWidth: 12,
                            padding: 14
                        }
                    }
                }
            }
        });
    }

    // 5. HİZMETLERE GÖRE TALEP SAYILARI

    const ctxServices = document.getElementById(
        "chartServiceDemand"
    );

    if (ctxServices) {

        const clinicReq = activeAppointments.filter(
            a => !grooming(a)
        ).length;

        const petshopReq = activeOrders.length;

        const groomReq = activeAppointments.filter(
            a => /kuaför/i.test(a.serviceName || "")
        ).length;

        const careReq = activeAppointments.filter(
            a => /bakım/i.test(a.serviceName || "") &&
                 !/kuaför/i.test(a.serviceName || "")
        ).length;

        const adoptReq = adoptions.length;

        new Chart(ctxServices, {

            type: "bar",

            data: {
                labels: [
                    "Veteriner Kliniği",
                    "Petshop",
                    "Pet Kuaför",
                    "Hayvan Bakım Hizmetleri",
                    "Sahiplendirme"
                ],

                datasets: [{
                    label: "Talep Sayısı",

                    data: [
                        clinicReq,
                        petshopReq,
                        groomReq,
                        careReq,
                        adoptReq
                    ],

                    backgroundColor: [
                        baseColors.green,
                        baseColors.accent,
                        baseColors.teal,
                        baseColors.gold,
                        baseColors.sage
                    ],

                    borderRadius: 6
                }]
            },

            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }

    const ctxOrderStatus = document.getElementById("chartOrderStatus");

    if (ctxOrderStatus) {
        const statusLabels = [
            "Sipariş alındı",
            "Hazırlanıyor",
            "Kargoya verildi",
            "Teslim edildi",
            "İptal edildi"
        ];

        new Chart(ctxOrderStatus, {
            type: "doughnut",
            data: {
                labels: statusLabels,
                datasets: [{
                    data: statusLabels.map(function (status) {
                        return orders.filter(function (order) {
                            return order.status === status;
                        }).length;
                    }),
                    backgroundColor: [
                        baseColors.teal,
                        baseColors.gold,
                        baseColors.accent,
                        baseColors.green,
                        baseColors.slate
                    ],
                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } }
            }
        });
    }

    const ctxRevenue = document.getElementById("chartRevenue");

    if (ctxRevenue) {
        const revenue = months.map(function (month) {
            return activeOrders
                .filter(function (order) {
                    const date = new Date(order.createdAt);
                    return date.getFullYear() === month.getFullYear() &&
                        date.getMonth() === month.getMonth();
                })
                .reduce(function (sum, order) {
                    return sum + (Number(order.total) || 0);
                }, 0);
        });

        new Chart(ctxRevenue, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "Satış tutarı (₺)",
                    data: revenue,
                    backgroundColor: baseColors.gold,
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true } }
            }
        });
    }

});
