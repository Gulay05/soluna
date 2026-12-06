
/* ==========================================================
   SOLUNA - SAHİPLENDİRME MODÜLÜ
   Hayvan ilanları ve başvuru yönetimi
   ========================================================== */

const SolunaAdoption = (function () {

    function getStatusBadgeClass(status) {
        switch (status) {
            case "Yuva Arıyor":
                return "bg-success-subtle text-success";

            case "Başvuru İnceleniyor":
            case "Onay bekliyor":
                return "bg-warning-subtle text-dark";

            case "Onaylandı":
                return "bg-info-subtle text-info";

            case "Reddedildi":
                return "bg-danger-subtle text-danger";

            case "Sahiplendirildi":
                return "bg-secondary-subtle text-secondary";

            default:
                return "bg-light text-dark";
        }
    }

    // Yeni sahiplendirme başvurusu oluşturma

    function submitApplication({
        animalId,
        applicantName,
        phone,
        city,
        experience,
        notes
    }) {

        if (!SolunaAuth.requireCustomerAction(
            "Sahiplendirme başvurusu yapmak"
        )) {
            return {
                ok: false,
                message: "Başvuru için giriş yapmalısınız."
            };
        }

        const customer = SolunaAuth.getCustomerSession();

        const animal = SolunaDB.getAnimals().find(
            a => a.id === animalId
        );

        // Hayvan ilanının kontrol edilmesi

        if (!animal) {
            return {
                ok: false,
                message: "Hayvan ilanı bulunamadı."
            };
        }

        if (animal.status === "Sahiplendirildi") {
            return {
                ok: false,
                message: "Bu dostumuz zaten yeni yuvasına kavuşmuştur."
            };
        }

        // Zorunlu alanların kontrol edilmesi

        if (!applicantName || !phone || !city) {
            return {
                ok: false,
                message: "Lütfen tüm zorunlu başvuru alanlarını doldurunuz."
            };
        }

        const applications = SolunaDB.getAdoptions();

        // Tekrarlanan başvuruların engellenmesi

        const alreadyApplied = applications.some(app =>
            app.customerId === customer.id &&
            app.animalId === animalId &&
            app.status !== "Reddedildi"
        );

        if (alreadyApplied) {
            return {
                ok: false,
                message: "Bu dostumuz için zaten aktif bir başvurunuz bulunmaktadır."
            };
        }

        // Yeni başvuru bilgilerinin hazırlanması

        const newApp = {
            id: "BASV-" + Math.floor(
                100 + Math.random() * 899
            ),

            customerId: customer.id,

            animalId: animal.id,
            animalName: animal.name,
            animalSpecies: animal.species,

            applicantName: applicantName.trim(),
            phone: phone.trim(),
            city: city.trim(),

            experience: experience || "Belirtilmedi",
            notes: (notes || "").trim(),

            status: "Onay bekliyor",
            createdAt: new Date().toISOString()
        };

        applications.unshift(newApp);

        // Başvurunun kaydedilmesi

        if (!SolunaDB.saveAdoptions(applications)) {
            return {
                ok: false,
                message: "İşlem kaydedilemedi."
            };
        }

        return {
            ok: true,
            application: newApp
        };
    }

    // Müşterinin kendi başvurularını listelemesi

    function getCustomerApplications(customerId) {

        return SolunaDB.getAdoptions().filter(
            a => a.customerId === customerId
        );
    }

    return {
        getStatusBadgeClass,
        submitApplication,
        getCustomerApplications
    };

})();
