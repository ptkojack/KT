/* =========================================================
   Kinezyo Bantlama Derneği - ortak site betiği
   Menü, mobil açılır menüler, etkinlik/haber listeleri,
   takvime ekleme, formlar ve yukarı çık butonu.
   ========================================================= */
(function () {
    'use strict';

    var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    var AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    var MOBIL = 992;

    function tarihOku(s) {
        var p = s.split('-');
        return new Date(+p[0], +p[1] - 1, +p[2]);
    }

    function bugun() {
        var d = new Date();
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }

    function tarihAraligi(a, b) {
        var x = tarihOku(a), y = tarihOku(b || a);
        if (x.getTime() === y.getTime()) return x.getDate() + ' ' + AYLAR[x.getMonth()] + ' ' + x.getFullYear();
        if (x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear())
            return x.getDate() + '-' + y.getDate() + ' ' + AYLAR[x.getMonth()] + ' ' + x.getFullYear();
        if (x.getFullYear() === y.getFullYear())
            return x.getDate() + ' ' + AYLAR[x.getMonth()] + ' - ' + y.getDate() + ' ' + AYLAR[y.getMonth()] + ' ' + y.getFullYear();
        return x.getDate() + ' ' + AYLAR[x.getMonth()] + ' ' + x.getFullYear() + ' - ' + y.getDate() + ' ' + AYLAR[y.getMonth()] + ' ' + y.getFullYear();
    }

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    /* ---------- Menü ---------- */
    function menuKur() {
        var toggle = document.getElementById('mobile-menu');
        var menu = document.getElementById('nav-menu');
        if (!toggle || !menu) return;

        function kapat() {
            menu.classList.remove('active');
            toggle.setAttribute('aria-expanded', 'false');
            var i = toggle.querySelector('i');
            if (i) { i.classList.add('fa-bars'); i.classList.remove('fa-times'); }
            menu.querySelectorAll('.nav-item.open').forEach(function (n) { n.classList.remove('open'); });
        }

        toggle.addEventListener('click', function () {
            var acik = menu.classList.toggle('active');
            toggle.setAttribute('aria-expanded', acik ? 'true' : 'false');
            var i = toggle.querySelector('i');
            if (i) { i.classList.toggle('fa-bars', !acik); i.classList.toggle('fa-times', acik); }
        });

        menu.querySelectorAll('.dropdown-toggle').forEach(function (link) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                if (window.innerWidth > MOBIL) return;
                var item = link.parentElement;
                var acilacak = !item.classList.contains('open');
                menu.querySelectorAll('.nav-item.open').forEach(function (n) { n.classList.remove('open'); });
                if (acilacak) item.classList.add('open');
            });
        });

        menu.querySelectorAll('a:not(.dropdown-toggle)').forEach(function (a) {
            a.addEventListener('click', function () { if (window.innerWidth <= MOBIL) kapat(); });
        });

        document.addEventListener('click', function (e) {
            if (window.innerWidth <= MOBIL && menu.classList.contains('active') &&
                !menu.contains(e.target) && !toggle.contains(e.target)) kapat();
        });

        window.addEventListener('resize', function () { if (window.innerWidth > MOBIL) kapat(); });

        // Bulunulan sayfayı menüde işaretle
        var sayfa = location.pathname.split('/').pop() || 'index.html';
        menu.querySelectorAll('a[href]').forEach(function (a) {
            var href = a.getAttribute('href').split('#')[0];
            if (href === sayfa) {
                a.classList.add('active');
                var ust = a.closest('.nav-item');
                if (ust && a.classList.contains('dropdown-item')) ust.classList.add('current');
            }
        });
    }

    /* ---------- Takvime ekle (.ics) ---------- */
    function ics(e) {
        function f(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }
        var bas = tarihOku(e.baslangic);
        var bit = tarihOku(e.bitis || e.baslangic);
        bit.setDate(bit.getDate() + 1);
        var metin = [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kinezyo Bantlama Dernegi//TR', 'BEGIN:VEVENT',
            'UID:' + e.baslangic + '-' + (e.sehir || '').replace(/\W/g, '') + '@kinesioturkey.com',
            'DTSTAMP:' + f(new Date()) + 'T000000Z',
            'DTSTART;VALUE=DATE:' + f(bas), 'DTEND;VALUE=DATE:' + f(bit),
            'SUMMARY:' + e.baslik + ' - ' + (e.sehir || ''),
            'LOCATION:' + (e.yer || ''),
            'DESCRIPTION:' + (e.aciklama || '').replace(/\n/g, ' ') + ' Bilgi: bantlamakinezyo@gmail.com / 0505 228 48 79',
            'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        var blob = new Blob([metin], { type: 'text/calendar;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'kinezyo-' + e.baslangic + '.ics';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }

    /* ---------- Etkinlik kartları ---------- */
    function kalanGun(e) {
        var fark = Math.round((tarihOku(e.baslangic) - bugun()) / 86400000);
        if (fark > 1) return fark + ' gün kaldı';
        if (fark === 1) return 'Yarın başlıyor';
        if (fark === 0) return 'Bugün başlıyor';
        return '';
    }

    function etkinlikKart(e, i, gecmis) {
        var kalan = gecmis ? '' : kalanGun(e);
        var mail = 'mailto:bantlamakinezyo@gmail.com?subject=' +
            encodeURIComponent(e.baslik + ' - ' + (e.sehir || '') + ' ' + tarihAraligi(e.baslangic, e.bitis));
        return '<article class="event-card' + (gecmis ? ' past' : '') + '">' +
            '<a class="event-thumb' + (e.afisSigdir ? ' contain' : '') + '" href="' + esc(e.afis) + '" target="_blank" rel="noopener" title="Afişi büyük aç">' +
            '<img src="' + esc(e.afis) + '" alt="' + esc(e.baslik + ' afişi - ' + tarihAraligi(e.baslangic, e.bitis) + ', ' + e.sehir) + '" loading="lazy"></a>' +
            '<div class="event-body">' +
            '<span class="event-tag' + (gecmis ? '' : ' upcoming') + '">' + esc(gecmis ? e.tur : 'Yaklaşan · ' + e.tur) + '</span>' +
            '<h3>' + esc(e.baslik) + '</h3>' +
            '<p class="event-meta-line"><i class="fas fa-calendar-alt"></i> ' + tarihAraligi(e.baslangic, e.bitis) + '</p>' +
            '<p class="event-meta-line"><i class="fas fa-map-marker-alt"></i> ' + esc(e.yer || e.sehir) + '</p>' +
            (kalan ? '<p class="countdown"><i class="fas fa-hourglass-half"></i> ' + kalan + '</p>' : '') +
            (e.aciklama ? '<p class="event-desc">' + esc(e.aciklama) + '</p>' : '') +
            '<div class="btn-row">' +
            (e.link ? '<a class="btn-site small" href="' + esc(e.link) + '">Detaylı Bilgi</a>' : '') +
            (gecmis ? '' :
                '<a class="btn-site small ghost" href="' + mail + '"><i class="fas fa-envelope"></i> Kayıt / Bilgi</a>' +
                '<button type="button" class="btn-site small ghost" data-ics="' + i + '"><i class="fas fa-calendar-plus"></i> Takvime Ekle</button>') +
            '</div></div></article>';
    }

    function etkinlikleriYaz() {
        var liste = window.KT_ETKINLIKLER || [];
        var simdi = bugun();
        var yaklasan = [], gecmis = [];
        liste.forEach(function (e, i) {
            e._i = i;
            (tarihOku(e.bitis || e.baslangic) >= simdi ? yaklasan : gecmis).push(e);
        });
        yaklasan.sort(function (a, b) { return tarihOku(a.baslangic) - tarihOku(b.baslangic); });
        gecmis.sort(function (a, b) { return tarihOku(b.baslangic) - tarihOku(a.baslangic); });

        document.querySelectorAll('[data-etkinlikler]').forEach(function (kutu) {
            var tur = kutu.getAttribute('data-etkinlikler');
            var adet = parseInt(kutu.getAttribute('data-adet') || '0', 10);
            var filtre = kutu.getAttribute('data-tur');
            var secim = tur === 'gecmis' ? gecmis : yaklasan;
            if (filtre) secim = secim.filter(function (e) { return e.tur === filtre; });
            if (adet) secim = secim.slice(0, adet);
            if (!secim.length) {
                kutu.innerHTML = '<div class="notice"><i class="fas fa-info-circle"></i><p>' +
                    esc(kutu.getAttribute('data-bos') || 'Şu anda planlanmış bir etkinlik bulunmuyor. Yeni tarihler bu sayfada duyurulacaktır.') +
                    '</p></div>';
                return;
            }
            kutu.innerHTML = secim.map(function (e) { return etkinlikKart(e, e._i, tur === 'gecmis'); }).join('');
        });

        document.addEventListener('click', function (ev) {
            var b = ev.target.closest('[data-ics]');
            if (b) ics(liste[+b.getAttribute('data-ics')]);
        });
    }

    /* ---------- Haberler ---------- */
    function haberleriYaz() {
        var liste = (window.KT_HABERLER || []).slice().sort(function (a, b) { return tarihOku(b.tarih) - tarihOku(a.tarih); });
        document.querySelectorAll('[data-haberler]').forEach(function (kutu) {
            var adet = parseInt(kutu.getAttribute('data-adet') || '0', 10);
            var secim = adet ? liste.slice(0, adet) : liste;
            kutu.innerHTML = secim.map(function (h) {
                var d = tarihOku(h.tarih);
                return '<article class="news-item">' +
                    '<div class="news-date"><span class="d">' + d.getDate() + '</span><span class="m">' + AYLAR_KISA[d.getMonth()] + '</span><span class="y">' + d.getFullYear() + '</span></div>' +
                    '<div><h3>' + esc(h.baslik) + '</h3><p>' + esc(h.ozet) + '</p>' +
                    (h.link ? '<a class="more" href="' + esc(h.link) + '">' + esc(h.linkMetni || 'Devamı') + ' <i class="fas fa-arrow-right"></i></a>' : '') +
                    '</div></article>';
            }).join('');
        });
    }

    /* ---------- E-posta ile gönderilen formlar ---------- */
    function formlariKur() {
        document.querySelectorAll('form[data-mailto]').forEach(function (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                if (!form.reportValidity()) return;
                var satirlar = [];
                form.querySelectorAll('[name]').forEach(function (el) {
                    if (el.type === 'checkbox') { satirlar.push(el.getAttribute('data-label') + ': ' + (el.checked ? 'Evet' : 'Hayır')); return; }
                    if (!el.value) return;
                    var lbl = form.querySelector('label[for="' + el.id + '"]');
                    satirlar.push((lbl ? lbl.textContent.replace(/\*/g, '').trim() : el.name) + ': ' + el.value);
                });
                var konu = form.getAttribute('data-konu') || 'Web sitesi formu';
                var adEl = form.querySelector('[name="ad"]');
                if (adEl && adEl.value) konu += ' - ' + adEl.value;
                location.href = 'mailto:' + form.getAttribute('data-mailto') +
                    '?subject=' + encodeURIComponent(konu) +
                    '&body=' + encodeURIComponent(satirlar.join('\n') + '\n');
                var durum = form.querySelector('.form-status');
                if (durum) durum.classList.add('show');
            });
        });
    }

    /* ---------- Yukarı çık ---------- */
    function yukariKur() {
        var b = document.createElement('button');
        b.className = 'to-top';
        b.type = 'button';
        b.setAttribute('aria-label', 'Sayfanın başına dön');
        b.innerHTML = '<i class="fas fa-arrow-up"></i>';
        b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
        document.body.appendChild(b);
        window.addEventListener('scroll', function () { b.classList.toggle('show', window.scrollY > 500); }, { passive: true });
    }

    document.addEventListener('DOMContentLoaded', function () {
        menuKur();
        etkinlikleriYaz();
        haberleriYaz();
        formlariKur();
        yukariKur();
        document.querySelectorAll('.js-yil').forEach(function (el) { el.textContent = new Date().getFullYear(); });
    });
})();
