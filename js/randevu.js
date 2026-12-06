
/* ==========================================================
   SOLUNA - VETERİNER VE BAKIM RANDEVU YÖNETİMİ
   ========================================================== */

const SolunaAppointments = (function () {

    const STATUS_LIST = [
        "Onay bekliyor",
        "Onaylandı",
        "Reddedildi",
        "Tamamlandı",
        "İptal edildi"
    ];

    function getStaffForService(serviceName) {
        const staff = SolunaDB.getStaff().filter(function (person) {
            return person.active !== false;
        });
        const unit = SolunaDB.getUnits().find(function (item) {
            return item.name === serviceName;
        });

        let matched = staff;

        if (unit) {
            matched = staff.filter(function (person) {
                return Array.isArray(person.unitIds) && person.unitIds.indexOf(unit.id) !== -1;
            });
        } else if (/muayene|aşı|asi|klinik|sağlık|saglik/i.test(serviceName || "")) {
            matched = staff.filter(function (person) {
                return (person.unitIds || []).indexOf("veteriner-klinigi") !== -1;
            });
        }

        return matched.length ? matched : staff;
    }

    function getStatusBadgeClass(status) {
        switch (status) {
            case "Onay bekliyor":
                return "bg-warning-subtle text-dark";

            case "Onaylandı":
                return "bg-success-subtle text-success";

            case "Reddedildi":
                return "bg-danger-subtle text-danger";

            case "Tamamlandı":
                return "bg-primary-subtle text-primary";

            case "İptal edildi":
                return "bg-secondary-subtle text-secondary";

            default:
                return "bg-light text-dark";
        }
    }

    // Geçmiş tarih ve saat kontrolü

    function isPastDate(dateStr, timeStr) {

        if (!dateStr) return true;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const chosen = new Date(dateStr + "T00:00:00");

        if (chosen < today) return true;

        if (chosen.getTime() === today.getTime() && timeStr) {

            const [hh, mm] = timeStr.split(":").map(Number);
            const now = new Date();

            if (
                hh < now.getHours() ||
                (hh === now.getHours() && mm <= now.getMinutes())
            ) {
                return true;
            }
        }

        return false;
    }

    // Yeni randevu oluşturma

    function createAppointment(payload) {

        if (!SolunaAuth.requireCustomerAction("Randevu almak")) {
            return {
                ok: false,
                message: "Randevu almak için giriş yapmalısınız."
            };
        }

        const customer = SolunaAuth.getCustomerSession();

        const {
            customerName,
            phone,
            petName,
            petSpecies,
            petAge,
            serviceName,
            staffName,
            date,
            time,
            notes
        } = payload;

        if (
            !customerName ||
            !phone ||
            !petName ||
            !petSpecies ||
            !petAge ||
            !serviceName ||
            !staffName ||
            !date ||
            !time
        ) {
            return {
                ok: false,
                message: "Lütfen tüm zorunlu randevu alanlarını doldurunuz."
            };
        }

        if (isPastDate(date, time)) {
            return {
                ok: false,
                message: "Geçmiş bir tarih veya saate randevu oluşturulamaz."
            };
        }

        const selectedStaff = getStaffForService(serviceName).find(function (person) {
            return person.name === staffName.trim();
        });

        if (!selectedStaff) {
            return {
                ok: false,
                message: "Seçilen personel bu hizmet için uygun değil veya pasif durumda."
            };
        }

        // Personel ve randevu saati çakışma kontrolü

        const appointments = SolunaDB.getAppointments();

        const conflict = appointments.some(a =>
            a.staffName === staffName &&
            a.date === date &&
            a.time === time &&
            a.status !== "İptal edildi" &&
            a.status !== "Reddedildi"
        );

        if (conflict) {
            return {
                ok: false,
                message: `${staffName} için ${date} tarihinde saat ${time} doludur. Lütfen farklı bir saat veya personel seçiniz.`
            };
        }

        // Randevu bilgilerinin hazırlanması

        const newAppt = {
            id: "RN-" + Math.floor(1000 + Math.random() * 8999),

            customerId: customer.id,
            customerName: customerName.trim(),
            phone: phone.trim(),

            petName: petName.trim(),
            petSpecies: petSpecies.trim(),
            petAge: petAge.trim(),

            serviceName: serviceName.trim(),
            staffName: staffName.trim(),

            date: date,
            time: time,
            notes: (notes || "").trim(),

            status: "Onay bekliyor",
            createdAt: new Date().toISOString()
        };

        appointments.unshift(newAppt);

        // Randevunun kaydedilmesi

        if (!SolunaDB.saveAppointments(appointments)) {
            return {
                ok: false,
                message: "İşlem kaydedilemedi."
            };
        }

        return {
            ok: true,
            appointment: newAppt
        };
    }

    // Müşterinin randevusunu iptal etmesi

    function cancelCustomerAppointment(appointmentId) {

        const customer = SolunaAuth.getCustomerSession();

        if (!customer) return false;

        const list = SolunaDB.getAppointments();

        const target = list.find(a =>
            a.id === appointmentId &&
            a.customerId === customer.id
        );

        if (!target) return false;

        target.status = "İptal edildi";

        return SolunaDB.saveAppointments(list);
    }

    // Müşterinin kendi randevularını listelemesi

    function getCustomerAppointments(customerId) {

        return SolunaDB.getAppointments().filter(
            a => a.customerId === customerId
        );
    }

    return {
        STATUS_LIST,
        getStaffForService,
        getStatusBadgeClass,
        createAppointment,
        cancelCustomerAppointment,
        getCustomerAppointments
    };

})();
