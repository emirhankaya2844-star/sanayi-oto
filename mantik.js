// Oyunun kuralları. Ekranla ilgili hiçbir şey burada yok.
const Oyun = (() => {
  const YIL = 2026, EKSPERTIZ = 3000, KIRA = 2000, YIKAMA = 750, IFLAS = 70000, HEDEFLER = [1000000, 3000000, 10000000, 25000000, 50000000, 100000000];
  // 4. yerden 12. yere kadar açma ücreti. Her ek yer günlük kirayı 400 TL artırır.
  const YER_FIYAT = [40000, 60000, 90000, 130000, 180000, 240000, 310000, 390000, 480000], ENCOK = 3 + YER_FIYAT.length;
  // Markalar uydurmadır. sifir: aracın yeni hâlinin fiyatı. ses: motor sesi.
  // siklik: ilanda çıkma payı (yazmazsa 10). yillar: klasiklerin model yılı aralığı; klasik eskidikçe değer kaybetmez.
  // Yeni model hep sona eklenir, kayıtlar sıra numarasını tutar.
  const MODELLER = [
    { ad: 'Meltem 1.2', kasa: 'hatch', sifir: 620000, ses: 'kucuk' },
    { ad: 'Lodos City', kasa: 'hatch', sifir: 780000, ses: 'kucuk' },
    { ad: 'Poyraz 1.6', kasa: 'sedan', sifir: 950000, ses: 'orta' },
    { ad: 'Karayel LX', kasa: 'sedan', sifir: 1400000, ses: 'orta' },
    { ad: 'Yayla 4x4', kasa: 'suv', sifir: 1700000, ses: 'dizel' },
    { ad: 'Kervan Pikap', kasa: 'pikap', sifir: 1500000, ses: 'dizel' },
    { ad: 'Fırtına GT', kasa: 'spor', sifir: 2900000, ses: 'spor' },
    { ad: 'Çınar Vagon', kasa: 'vagon', sifir: 330000, ses: 'orta', yillar: [1984, 1996] },
    { ad: 'Boncuk', kasa: 'minik', sifir: 260000, ses: 'kucuk', yillar: [1964, 1975] },
    { ad: 'Kervan Panel', kasa: 'panelvan', sifir: 1300000, ses: 'dizel' },
    { ad: 'Meltem Esnaf', kasa: 'hafif', sifir: 1050000, ses: 'dizel' },
    { ad: 'Karayel Makam', kasa: 'makam', sifir: 4200000, ses: 'luks', siklik: 5 },
    { ad: 'Zirve Lüks', kasa: 'lukssuv', sifir: 4800000, ses: 'luks', siklik: 5 },
    { ad: 'Lodos Kabriyo', kasa: 'cabrio', sifir: 4500000, ses: 'orta', siklik: 2, yillar: [1961, 1969], koleksiyon: true },
    { ad: 'Boran V8', kasa: 'kasli', sifir: 5500000, ses: 'v8', siklik: 2, yillar: [1967, 1973], koleksiyon: true },
    { ad: 'Kervan Dolmuş', kasa: 'dolmus', sifir: 750000, ses: 'dizel', yillar: [1978, 1989] },
    { ad: 'Fırtına Ralli', kasa: 'ralli', sifir: 2300000, ses: 'spor', siklik: 7 },
    { ad: 'Bulut Kanatlı', kasa: 'kanat', sifir: 6500000, ses: 'v8', siklik: 2, yillar: [1956, 1961], koleksiyon: true },
    { ad: 'Şimşek S12', kasa: 'super', sifir: 14000000, ses: 'spor', siklik: 2 },
  ];
  const RENKLER = ['#e8412c', '#f7f7f2', '#2b6fd6', '#2f3a40', '#f2a60c', '#8b98a0', '#7a1f3d', '#1f8f86'];
  const PANELLER = ['kaput', 'tavan', 'bagaj', 'solOnCamurluk', 'solOnKapi', 'solArkaKapi', 'solArkaCamurluk', 'sagOnCamurluk', 'sagOnKapi', 'sagArkaKapi', 'sagArkaCamurluk'];
  // taban: satıcının ineceği en düşük oran, tavan: alıcının çıkacağı en yüksek oran
  const HUYLAR = {
    inatci: { ad: 'İnatçı', sabir: 5, esnek: .2, taban: .94, tavan: 1 },
    aceleci: { ad: 'Aceleci', sabir: 3, esnek: .5, taban: .83, tavan: 1.1 },
    kurnaz: { ad: 'Kurnaz', sabir: 4, esnek: .3, taban: .88, tavan: .97 },
    babacan: { ad: 'Babacan', sabir: 6, esnek: .4, taban: .87, tavan: 1.05 },
  };
  const ISIMLER = ['Hasan', 'Ayşe', 'Murat', 'Elif', 'Kemal', 'Zeynep', 'Orhan', 'Derya', 'Selim', 'Nermin', 'Tolga', 'Gül'];

  // Müşteri tipleri. itibar: gelmeye başladığı itibar, pay: gelme ağırlığı, oran: ne kadar cömert, bak: hangi arabaya bakar, red: vazgeçme sebebi.
  const TIPLER = {
    ogrenci: { ad: 'Öğrenci', coklu: 'Öğrenciler', itibar: 0, pay: 4, oran: .97, sabir: 1, isimler: ['Elif', 'Zeynep', 'Ceren'], ister: 'Ucuz araba arar, en çok 350 bin', bak: a => a.fiyat <= 350000, red: () => '' },
    aile: { ad: 'Esnaf', coklu: 'Aile ve esnaf', itibar: 35, pay: 5, oran: 1.04, sabir: 0, isimler: ['Kemal', 'Orhan', 'İsmail'], ister: 'Temiz ve bakımlı araba ister', bak: a => a.fiyat <= 1600000 && !MODELLER[a.model].koleksiyon, red: a => a.kir > 25 ? 'kirli' : ortalama(a) < 62 ? 'bakımsız' : abartili(a) ? 'fazla modifiyeli' : '' },
    genc: { ad: 'Modifiyeci', coklu: 'Modifiye tutkunları', itibar: 45, pay: 5, oran: 1.08, sabir: 0, isimler: ['Burak', 'Kaan', 'Emre'], ister: 'En az 2 modifiyesi olan arabaya bayılır', bak: a => modifListe(a).length >= 2 && !MODELLER[a.model].yillar, red: a => a.kir > 25 ? 'kirli' : '' },
    zengin: { ad: 'İş insanı', coklu: 'Zengin iş insanları', itibar: 65, pay: 5, oran: 1.1, sabir: -1, isimler: ['Haluk', 'Tarık', 'Cevdet'], ister: '900 binden pahalı, pırıl pırıl araba', bak: a => a.fiyat >= 900000, red: a => a.kir > 15 ? 'kirli' : abartili(a) ? 'fazla modifiyeli' : '' },
    koleksiyoncu: { ad: 'Koleksiyoncu', coklu: 'Koleksiyoncular', itibar: 85, pay: 2, oran: 1.25, sabir: 1, isimler: ['Rıfat', 'Nejat', 'Vedat'], ister: 'Temiz klasiklere en yüksek para', bak: a => !!MODELLER[a.model].yillar, red: a => a.kir > 15 ? 'kirli' : modifListe(a).length ? 'orijinalliği bozulmuş' : '' },
  };
  const abartili = a => modifListe(a).filter(k => MODIF[k].abarti).length > 1;
  const NORMAL_PAY = 4, ortalama = a => (a.durum.motor + a.durum.fren + a.durum.lastik + a.durum.kaporta) / 4;
  const acikTipler = itibar => Object.keys(TIPLER).filter(t => itibar >= TIPLER[t].itibar);
  // Eksper: bir kez işe alma parası, sonra her gece yevmiye. Gecede en fazla `is` arabaya bakar.
  const EKSPER = { ucret: 15000, yevmiye: 1500, is: 3 };

  // Tabela tarzları. ucret: takma parası (dükkânın ilk tabelası bedava), cek: müşteri gelme şansına eklenen pay, itibar: açıldığı itibar.
  const TABELALAR = {
    sac: { ad: 'Boyalı sac', ucret: 10000, cek: 0, itibar: 0 },
    ahsap: { ad: 'Ahşap', ucret: 20000, cek: .03, itibar: 0 },
    isikli: { ad: 'Işıklı kutu', ucret: 40000, cek: .06, itibar: 60 },
    neon: { ad: 'Neon', ucret: 75000, cek: .1, itibar: 75 },
  };
  const ISIM_EN = 16, BOYA_UCRET = 15000, DUVARLAR = ['Yeşil', 'Bordo', 'Lacivert', 'Hardal'], YENILEME = { ucret: 75000, cek: .05 };
  // Günün olayı. pay: çıkma ağırlığı, sans: o arabanın müşteri şansına eklenen pay.
  const GUNDEM = {
    yagmur: { ad: 'Sağanak yağmur', yazi: 'Sokak boş, arabalar daha çok kirlenir.', pay: 3, sans: () => -.2 },
    bayram: { ad: 'Bayram öncesi', yazi: 'Herkes araba bakıyor, müşteri bol.', pay: 2, sans: () => .25 },
    klasik: { ad: 'Klasik modası', yazi: 'Klasik arabalar kapış kapış, daha pahalıya gider.', pay: 2, sans: a => MODELLER[a.model].yillar ? .35 : 0, oran: a => MODELLER[a.model].yillar ? 1.1 : 1 },
    akaryakit: { ad: 'Akaryakıt zammı', yazi: 'Küçük motorlular aranıyor, büyükler bekliyor.', pay: 2, sans: a => ({ kucuk: .25, orta: 0 })[MODELLER[a.model].ses] ?? -.15 },
    nakit: { ad: 'Ay sonu', yazi: 'Satıcılar nakde sıkıştı, ilanlar ucuz.', pay: 2, sans: () => 0 },
    denetim: { ad: 'Belediye denetimi', yazi: 'Günü bitirmeden kirli arabaları yıka, yoksa ceza var.', pay: 2, sans: () => 0 },
    maas: { ad: 'Maaş günü', yazi: 'Cepler dolu. 500 bin TL altı arabalara müşteri bol.', pay: 2, sans: a => a.fiyat <= 500000 ? .22 : 0 },
    dizi: { ad: 'Dizi çekimi', yazi: 'Sokakta dizi çekiliyor. Temiz ve modifiyeli arabalar göz alıyor.', pay: 2, sans: a => a.kir > 15 ? 0 : modifListe(a).length >= 2 ? .28 : .08 },
    parca: { ad: 'Parça indirimi', yazi: 'Toptancıda motor, fren, boya ve lastik bugün %25 ucuz.', pay: 2, sans: () => 0 },
    buz: { ad: 'Kar ve buzlanma', yazi: 'Lastiği sağlam arabalar aranıyor, kabaklara bakan yok.', pay: 2, sans: a => a.durum.lastik >= 80 ? .2 : a.durum.lastik < 50 ? -.2 : -.05 },
    mac: { ad: 'Derbi günü', yazi: 'Herkes maçta, müşteri az. Gelenin keyfi yerinde, biraz fazla öder.', pay: 2, sans: () => -.15, oran: () => 1.06 },
  };
  const DENETIM = { kir: 40, ceza: 4000 }, SAKIN_PAY = 12;
  const SIPARIS = { prim: 1.08, itibar: 2, gecikme: 4, kir: 25 }, KASALAR = { sedan: 'sedan', hatch: 'küçük araba', spor: 'spor araba', suv: 'arazi aracı', pikap: 'pikap', vagon: 'eski vagon', minik: 'minik klasik', panelvan: 'panelvan', hafif: 'hafif ticari', makam: 'makam arabası', lukssuv: 'lüks arazi aracı', dolmus: 'eski dolmuş', ralli: 'ralli arabası' };
  const MUZ_ARA = 4, RAKIPLER = ['Kadir Abi', 'Nazan Hanım', 'Tekin'];

  // Tohumlu rastgelelik: kaydı yeniden açmak sonucu değiştirmez.
  function r(s) {
    s.tohum = (s.tohum + 0x6D2B79F5) | 0;
    let t = Math.imul(s.tohum ^ s.tohum >>> 15, 1 | s.tohum);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  const ara = (s, a, b) => a + r(s) * (b - a);
  const tam = (s, a, b) => Math.floor(ara(s, a, b + 1));
  const sec = (s, d) => d[Math.floor(r(s) * d.length)];
  const kis = (x, a, b) => Math.min(b, Math.max(a, x));
  const yuvar = x => Math.round(x / 500) * 500;

  function deger(a, durum = a.durum, panel = a.panel) {
    const yas = MODELLER[a.model].yillar ? 1 : Math.max(.28, .93 ** (YIL - a.yil)), km = kis(1.08 - a.km / 600000, .62, 1.08);
    const ort = .4 * durum.motor + .2 * durum.fren + .15 * durum.lastik + .25 * durum.kaporta;
    const ceza = Object.values(panel).reduce((t, p) => t + (p === 'D' ? .03 : .012), 0);
    return yuvar(MODELLER[a.model].sifir * yas * km * (.5 + .5 * ort / 100) * (1 - ceza) * kirPayi(a) * modifPayi(a));
  }
  // Modifiye parçaları. oran: sıfır fiyatına göre masraf, art: arabanın değerine kattığı pay, cesit: seçenek sayısı, abarti: ağırbaşlı müşteriyi kaçırır.
  const MODIF = {
    jant: { ad: 'Jant', oran: .012, art: .035, cesit: 4 },
    film: { ad: 'Cam filmi', oran: .003, art: .01, cesit: 1 },
    serit: { ad: 'Yan şerit', oran: .003, art: .01, cesit: 3, abarti: true },
    neon: { ad: 'Alt neon', oran: .005, art: .013, cesit: 3, abarti: true },
    spoiler: { ad: 'Spoiler', oran: .006, art: .015, cesit: 1, abarti: true },
  };
  const SPOILERLI = ['sedan', 'makam', 'kasli', 'minik'], CAMSIZ = ['cabrio'], KLASIK_KAYIP = .03;
  const modifListe = a => Object.keys(a.modif || {}).filter(k => a.modif[k]);
  const modifOlur = (a, k) => { const n = MODELLER[a.model].kasa; return k === 'spoiler' ? SPOILERLI.includes(n) : k === 'film' ? !CAMSIZ.includes(n) : true; };
  // Klasik arabada orijinallik para eder, her parça değer düşürür.
  const modifPayi = a => 1 + modifListe(a).reduce((x, k) => x + (MODELLER[a.model].yillar ? -KLASIK_KAYIP : MODIF[k].art), 0);
  const modifFiyat = (a, k) => yuvar(MODELLER[a.model].sifir * MODIF[k].oran);
  const modifli = (a, k, c) => ({ ...a, modif: { ...a.modif, [k]: c } });
  const modifKazanc = (a, k, c = 1) => deger(modifli(a, k, c)) - deger(a);
  // c: 1'den başlayan çeşit. 0 söker, sökmek bedavadır ama para geri gelmez.
  function modifTak(s, a, k, c) {
    const M = MODIF[k], su = (a.modif || {})[k] || 0;
    if (!M || !modifOlur(a, k) || !(c >= 0 && c <= M.cesit) || c === su) return false;
    if (c && !ode(s, a, modifFiyat(a, k))) return false;
    a.modif = { ...a.modif, [k]: c }; if (c) arttir(s, 'modif');
    return true;
  }
  // Göçük sayısı kaportaya bakar. Düzeltilince 0 yazılır, boya ancak ondan sonra atılır.
  const GOCUK = { oran: .0015, puan: 7 };
  const gocuk = a => a.gocuk ?? kis(Math.ceil((78 - a.durum.kaporta) / 14), 0, 4);
  const gocukFiyat = a => yuvar(MODELLER[a.model].sifir * GOCUK.oran * gocuk(a));
  const gocuksuz = a => ({ ...a.durum, kaporta: Math.max(a.durum.kaporta, Math.min(85, a.durum.kaporta + GOCUK.puan * gocuk(a))) });
  const gocukKazanc = a => deger(a, gocuksuz(a)) - deger(a);
  function gocukDuzelt(s, a) { if (!gocuk(a) || !ode(s, a, gocukFiyat(a))) return false; a.durum = gocuksuz(a); a.gocuk = 0; arttir(s, 'gocuk'); return true; }
  // Kirli araba %6'ya kadar ucuza gider.
  const kirPayi = a => 1 - (a.kir || 0) * .0006;
  const TEMIZ = { motor: 90, fren: 90, lastik: 90, kaporta: 90 };
  const emsal = a => deger({ ...a, kir: 0 }, TEMIZ, {});

  const PAY = MODELLER.map(m => m.siklik || 10), TOPLAM = PAY.reduce((a, b) => a + b);
  function modelSec(s) { let x = r(s) * TOPLAM, i = 0; while ((x -= PAY[i]) >= 0 && i < PAY.length - 1) i++; return i; }
  function aracUret(s) {
    // yas: yıpranma yaşı. Klasikler garajda durduğu için en fazla 19 yıllık gibi yıpranır.
    const yas = tam(s, 2, 19), model = modelSec(s), kl = MODELLER[model].yillar, hasar = r(s), panel = {};
    const d = () => Math.round(kis(ara(s, 62, 100) - yas * ara(s, .3, 1.4) - (hasar > .6 ? ara(s, 0, 35) : 0), 15, 98));
    const n = hasar < .3 ? 0 : tam(s, 1, hasar > .75 ? 6 : 3);
    for (let i = 0; i < n; i++) panel[sec(s, PANELLER)] = r(s) < .35 ? 'D' : 'B';
    const modif = {};
    if (!kl && r(s) < .14) for (const k of Object.keys(MODIF)) if (modifOlur({ model }, k) && r(s) < .4) modif[k] = tam(s, 1, MODIF[k].cesit);
    return {
      modif, id: ++s.sonId, model, yil: kl ? tam(s, ...kl) : YIL - yas,
      km: Math.round(yas * ara(s, 8000, 21000) / 1000) * 1000, renk: sec(s, RENKLER),
      plaka: '99 ' + sec(s, ['GLR', 'OTO', 'ARB', 'VTS', 'GAZ']) + ' ' + tam(s, 100, 999),
      durum: { motor: d(), fren: d(), lastik: d(), kaporta: d() }, panel, bakildi: false, boya: tam(s, 0, 3), kir: tam(s, 25, 100),
    };
  }
  // Kusuru olmayan ya da saklayan satıcının lafı. Rastgelelik arabanın numarasından gelir, oyunun akışını değiştirmez.
  const OVGU = ['Hatasız, boyasız, masrafsız.', 'Doktordan, garaj arabası.', 'Bin git, tek kuruş masrafı yok.', 'Öğretmenden, yağmur görmedi.', 'Bakımları vaktinde yapıldı.', 'Gözüm gibi baktım, alan yaşadı.', 'Emekli babamın arabası, az gezdi.', 'Saat gibi çalışır, dinle istersen.', 'Acil satılık, yoksa vermezdim.', 'İkinci elde böylesi yok.'];
  function beyanYaz(a, durust) {
    const b = Object.values(a.panel), boya = b.filter(x => x === 'B').length, deg = b.length - boya, k = [];
    if (durust) {
      if (boya) k.push(boya + ' parça boyalı');
      if (deg) k.push(deg + ' parça değişen');
      if (a.durum.motor < 60) k.push('motoru yorgun');
      if (a.durum.fren < 55) k.push('frenleri bakım ister');
      if (a.durum.lastik < 55) k.push('lastikleri bitik');
    }
    return k.length ? k.join(', ') + '.' : OVGU[a.id * 7 % OVGU.length];
  }
  // istek: aranan kasa. Siparişi olan oyuncu aradığını panoda bulabilsin diye.
  function ilanUret(s, sinir, istek) {
    let a = null;
    for (let i = 0; i < (istek ? 200 : 60); i++) {
      const y = aracUret(s);
      if (istek && MODELLER[y.model].kasa !== istek && i < 199) continue;
      if (!a || deger(y) < deger(a)) a = y;
      if (deger(y) <= sinir) { a = y; break; }
    }
    return ilanYaz(s, a);
  }
  function ilanYaz(s, a) {
    const durust = r(s) < .55, h = sec(s, Object.keys(HUYLAR));
    const baz = durust ? deger(a) : Math.max(deger(a), emsal(a) * .96);
    const istenen = yuvar(baz * ara(s, .9, 1.1) * (s.gundem === 'nakit' ? .92 : 1));
    return {
      id: a.id, arac: a, isim: sec(s, ISIMLER), huy: h, beyan: beyanYaz(a, durust), istenen,
      pz: { yon: 1, karsi: istenen, taban: yuvar(istenen * (HUYLAR[h].taban + ara(s, -.03, .02))), sabir: HUYLAR[h].sabir, tamSabir: HUYLAR[h].sabir, esnek: HUYLAR[h].esnek, son: null },
    };
  }
  // Arabasını satmak için dükkâna gelen kişi. Kendi tohumuyla üretilir, öbür rastgeleliği bozmaz.
  const SATICI = { sans: .5, neden: {
    borc: { oran: .93, soz: ['Borcum var, bugün satmam lazım.', 'Ev taksiti sıkıştırdı, nakit lazım.'] },
    yeni: { oran: .98, soz: ['Yenisini aldım, bu kapıda duruyor.', 'Şirket araba verdi, buna gerek kalmadı.'] },
    tasin: { oran: .95, soz: ['Yurt dışına taşınıyorum, yarın uçağım var.', 'Memlekete dönüyorum, götüremem.'] },
    miras: { oran: .97, soz: ['Dedemden kaldı, ben anlamam arabadan.', 'Babamın arabasıydı, garajda çürümesin.'] },
    kurnaz: { oran: 1.1, soz: ['Herkes bunu istiyor, ilk sana geldim.', 'Komşu galeri fazlasını verdi ama sana satayım dedim.'] },
  } };
  function saticiSabah(s) {
    s.satici = null;
    const g = { ...s, tohum: Math.imul(s.gun + 11, 2654435761) ^ Math.imul(s.sonId + 7, 40503) };
    if (s.gun < 3 || r(g) >= SATICI.sans) return;
    const i = ilanUret(g, Math.max(250000, servet(s) * .6)), t = sec(g, Object.keys(SATICI.neden)), N = SATICI.neden[t], p = i.pz;
    s.sonId = g.sonId; p.karsi = i.istenen = yuvar(p.karsi * N.oran); p.taban = Math.min(p.karsi, yuvar(p.taban * N.oran));
    s.satici = { ...i, neden: t, soz: sec(g, N.soz), kapida: true };
  }
  // kalan: eksperin baktığı ilanlar ertesi güne de kalır.
  function ilanlariYenile(s, kalan = []) {
    const g = servet(s);
    s.ilanlar = [...kalan, ilanUret(s, Math.max(110000, s.para * .85))];
    const k = s.siparis && s.siparis.kabul && r(s) < .45 ? s.siparis.kasa : null;
    while (s.ilanlar.length < 5) s.ilanlar.push(ilanUret(s, Math.max(420000, g * 1.3), s.ilanlar.length === 4 ? k : null));
  }
  function yeni(ad, tohum) {
    const s = { surum: 1, ad, tohum, para: 400000, gun: 1, itibar: 50, yer: 3, sonId: 0, araclar: [], ilanlar: [], musteriler: [], sikayet: [], satilan: 0, toplamKar: 0, hedef: false, bitti: false, eksper: null, yikamaci: null, usta: null, acik: acikTipler(50), dukkan: null, duvar: 0, yeni: false, gundem: null, borc: null, siparis: null, muzayede: null };
    ilanlariYenile(s); ligKur(s);
    return s;
  }
  const kira = s => KIRA + 400 * (s.yer - 3);
  // Banka: tek kredi, her gün taksit. Üç taksit aksarsa en değerli araba haczedilir.
  const KREDILER = [{ gun: 5, faiz: .06 }, { gun: 10, faiz: .13 }, { gun: 20, faiz: .28 }], KREDI_ADIM = 25000, HACIZ = { hak: 3, itibar: 4, gecikme: .03, oran: .7 };
  const krediSinir = s => Math.floor(kis((servet(s)) * .7 * s.itibar / 100, 0, 5000000) / KREDI_ADIM) * KREDI_ADIM;
  const krediToplam = (tutar, i) => yuvar(tutar * (1 + KREDILER[i].faiz));
  function krediCek(s, tutar, i) {
    const K = KREDILER[i];
    if (s.borc || !K || tutar < KREDI_ADIM || tutar > krediSinir(s)) return false;
    const kalan = krediToplam(tutar, i);
    s.borc = { ana: tutar, toplam: kalan, kalan, taksit: Math.ceil(kalan / K.gun), aksama: 0 };
    s.para += tutar; yaz(s, 'kredi', tutar);
    return true;
  }
  // Erken kapatmada kalan faizin yarısı silinir.
  const erkenBorc = s => s.borc ? Math.round(s.borc.kalan * (1 - .5 * (s.borc.toplam - s.borc.ana) / s.borc.toplam)) : 0;
  function krediKapat(s) {
    const f = erkenBorc(s); if (!f || s.para < f) return false;
    s.para -= f; yaz(s, 'taksit', f); s.borc = null;
    return true;
  }
  function taksitGunu(s, olay) {
    const b = s.borc; if (!b) return;
    const f = Math.min(b.taksit, b.kalan);
    if (s.para >= f) { s.para -= f; s.dun.taksit += f; b.kalan -= f; b.aksama = 0; if (b.kalan < 1) { s.borc = null; s.itibar = kis(s.itibar + 2, 0, 100); olay.push('Kredin bitti, borcun kalmadı. İtibar +2'); } return; }
    b.aksama++; b.kalan = Math.round(b.kalan * (1 + HACIZ.gecikme)); s.itibar = kis(s.itibar - HACIZ.itibar, 0, 100);
    if (b.aksama < HACIZ.hak) { olay.push(`Taksiti ödeyemedin (${b.aksama}/${HACIZ.hak}). Borç büyüdü, itibar -${HACIZ.itibar}`); return; }
    b.aksama = 0;
    const a = [...s.araclar].sort((x, y) => deger(y) - deger(x))[0];
    if (!a) { olay.push('Banka kapına geldi ama haczedecek araba bulamadı.'); return; }
    const v = Math.round(deger(a) * HACIZ.oran); s.araclar = s.araclar.filter(x => x !== a); b.kalan -= v;
    olay.push(`Banka ${MODELLER[a.model].ad} arabanı haczetti, borcundan ${v.toLocaleString('tr-TR')} TL düştü.`);
    if (b.kalan <= 0) { s.para -= b.kalan; s.borc = null; }
  }
  const servet = s => s.para - erkenBorc(s) + (s.yatirim || 0) + s.araclar.reduce((t, a) => t + deger(a), 0);

  // Günlük defter: gün sonu raporu buradan yazılır.
  const BOS = () => ({ satis: 0, alis: 0, masraf: 0, yatirim: 0, calisan: 0, dukkan: 0, kredi: 0, taksit: 0, kar: 0, adet: 0, alinan: 0, odul: 0, kapi: 0 });
  const yaz = (s, k, x) => { const b = s.bugun ??= BOS(); b[k] = (b[k] || 0) + x; };
  // Baştan beri yapılan işlerin sayacı: rozetler ve günün işi buradan okur.
  const sayac = (s, k) => (s.ist && s.ist[k]) || 0;
  const arttir = (s, k) => { (s.ist ??= {})[k] = sayac(s, k) + 1; };

  // Sanayi ligi. bas: ilk günkü varlık, artis: günlük kazanç, hafta: haftada ortalama sattığı araba.
  const GALERILER = [
    { ad: 'Kadir Abi', dukkan: 'Kadir Oto', resim: 'usta', bas: 650000, artis: 22000, hafta: 4 },
    { ad: 'Nazan Hanım', dukkan: 'Nazan Motors', resim: 'hanim', bas: 1600000, artis: 38000, hafta: 5 },
    { ad: 'Tekin', dukkan: 'Tekin Garaj', resim: 'genc', bas: 3500000, artis: 60000, hafta: 7 },
    { ad: 'Cevdet Bey', dukkan: 'Cevdet Plaza', resim: 'zengin', bas: 9000000, artis: 120000, hafta: 6 },
    { ad: 'Rıfat Bey', dukkan: 'Rıfat Klasik', resim: 'koleksiyoncu', bas: 25000000, artis: 200000, hafta: 3 },
  ];
  const LIG = { gun: 7, itibar: 2, gecme: 2, kampanya: .12, kampanyaPay: .08, toptan: .35 };
  const GUNLUK = {
    yikama: { yazi: '2 araba yıka', n: 2, odul: 2500, olur: s => s.araclar.some(a => a.kir > 0) },
    lastik: { yazi: 'Bir arabanın lastiğini değiştir', n: 1, odul: 3000, olur: s => s.araclar.some(a => a.durum.lastik < 100) },
    tamir: { yazi: 'Motor, fren ya da boya yap', n: 1, odul: 3000, olur: s => s.araclar.some(a => ['motor', 'fren', 'boya'].some(k => gerekli(a, k) && !(k === 'boya' && gocuk(a)))) },
    gocuk: { yazi: 'Bir arabanın göçüğünü düzelt', n: 1, odul: 3000, olur: s => s.araclar.some(a => gocuk(a)) },
    sat: { yazi: 'Bir araba sat', n: 1, odul: 4000, olur: s => s.musteriler.length > 0 },
    al: { yazi: 'Bir araba al', n: 1, odul: 3000, olur: s => s.araclar.length < s.yer },
  };
  // Rozetler. Yeni rozet hep sona eklenir, alınanlar sıra numarasıyla saklanır.
  const ROZETLER = [
    { ad: 'Çırak', yazi: '5 araba sat', k: 'sat', n: 5, odul: 10000 },
    { ad: 'Usta satıcı', yazi: '25 araba sat', k: 'sat', n: 25, odul: 30000 },
    { ad: 'Sanayi efsanesi', yazi: '100 araba sat', k: 'sat', n: 100, odul: 100000 },
    { ad: 'Köpük ustası', yazi: '20 araba yıka', k: 'yikama', n: 20, odul: 15000 },
    { ad: 'Lastikçi', yazi: '10 kez lastik değiştir', k: 'lastik', n: 10, odul: 15000 },
    { ad: 'Tamirci', yazi: '15 motor, fren, boya işi', k: 'tamir', n: 15, odul: 20000 },
    { ad: 'Kaportacı', yazi: '10 arabanın göçüğünü al', k: 'gocuk', n: 10, odul: 15000 },
    { ad: 'Modifiyeci', yazi: '10 modifiye parçası tak', k: 'modif', n: 10, odul: 20000 },
    { ad: 'Çekiç senin', yazi: 'Açık artırmadan 3 araba al', k: 'muz', n: 3, odul: 25000 },
    { ad: 'Sözünün eri', yazi: '3 siparişi yetiştir', k: 'siparis', n: 3, odul: 25000 },
    { ad: 'Klasik dostu', yazi: '5 klasik araba sat', k: 'klasik', n: 5, odul: 30000 },
    { ad: 'Lig şampiyonu', yazi: '3 hafta birinci ol', k: 'hafta', n: 3, odul: 50000 },
  ];
  // Ligin kendi rastgeleliği var, ilan ve müşteri sırasını bozmaz. Eski kayıtta rakipler geçen günler kadar büyümüş başlar.
  function ligKur(s) {
    const v = servet(s);
    s.lig = { tohum: (s.tohum ^ 0x5bd1e995) | 0, r: GALERILER.map(g => ({ v: g.bas + g.artis * (s.gun - 1), hafta: 0 })), sen: 0, son: null, kampanya: null, toptan: null, gunluk: null };
    s.lig.gecti = s.lig.r.map(x => v > x.v); s.ist ??= {};
    gunlukSec(s);
    return s.lig;
  }
  const lig = s => s.lig || ligKur(s);
  function gunlukSec(s) {
    const L = s.lig, once = L.gunluk && L.gunluk.t, k = Object.keys(GUNLUK).filter(t => t !== once && GUNLUK[t].olur(s));
    if (!k.length) { L.gunluk = null; return; }
    const t = sec(L, k); L.gunluk = { t, bas: sayac(s, t), alindi: false };
  }
  // İlerleme, hedef, ödül. Günün işi yoksa null.
  function gunluk(s) { const g = lig(s).gunluk; if (!g) return null; const G = GUNLUK[g.t]; return { yazi: G.yazi, n: G.n, odul: G.odul, su: Math.min(G.n, sayac(s, g.t) - g.bas), alindi: g.alindi }; }
  function gunlukAl(s) {
    const g = gunluk(s); if (!g || g.alindi || g.su < g.n) return 0;
    s.lig.gunluk.alindi = true; s.para += g.odul; yaz(s, 'odul', g.odul);
    return g.odul;
  }
  const rozetSu = (s, i) => Math.min(ROZETLER[i].n, ROZETLER[i].k === 'sat' ? s.satilan : sayac(s, ROZETLER[i].k));
  const rozetVar = (s, i) => !!(s.rozet && s.rozet.includes(i));
  function rozetAl(s, i) {
    const R = ROZETLER[i]; if (!R || rozetVar(s, i) || rozetSu(s, i) < R.n) return 0;
    (s.rozet ??= []).push(i); s.para += R.odul; yaz(s, 'odul', R.odul);
    return R.odul;
  }
  const bekleyen = s => { const g = gunluk(s); return ROZETLER.filter((_, i) => !rozetVar(s, i) && rozetSu(s, i) >= ROZETLER[i].n).length + (g && !g.alindi && g.su >= g.n ? 1 : 0); };
  // Varlığa göre sıralı liste. sen: oyuncunun satırı.
  function siralama(s) {
    const L = lig(s);
    return [...GALERILER.map((g, i) => ({ i, ad: g.ad, dukkan: g.dukkan, resim: g.resim, varlik: L.r[i].v, hafta: L.r[i].hafta })), { sen: true, varlik: servet(s), hafta: L.sen }].sort((a, b) => b.varlik - a.varlik || (b.sen ? 1 : -1));
  }
  const ligOdul = s => yuvar(kis(servet(s) * .015, 15000, 75000));
  const haftaKalan = s => LIG.gun - (s.gun - 1) % LIG.gun;
  // Rakibin toptan teklifi: arabayı hemen, değerinin biraz altına alır. Yalnız ekspertizi yapılmış arabaya gelir, gizli kusuru ele vermesin.
  const toptan = s => { const t = lig(s).toptan, a = t && s.araclar.find(x => x.id === t.id); return a ? { ...t, arac: a } : null; };
  function toptanSat(s) {
    const t = toptan(s); if (!t) return null;
    const a = t.arac, kar = t.fiyat - a.alis - (a.masraf || 0);
    s.para += t.fiyat; s.toplamKar += kar; yaz(s, 'satis', t.fiyat); yaz(s, 'kar', kar); deftere(s, a, t.fiyat, kar); satisSay(s, a);
    s.araclar = s.araclar.filter(x => x !== a); s.musteriler = s.musteriler.filter(m => m.aracId !== a.id); s.lig.toptan = null;
    return { fiyat: t.fiyat, kar };
  }
  function satisSay(s, a) { s.satilan++; yaz(s, 'adet', 1); arttir(s, 'sat'); if (MODELLER[a.model].yillar) arttir(s, 'klasik'); lig(s).sen++; }
  function ligGece(s, olay) {
    const L = lig(s), biten = s.gun - 1, g = gunluk(s);
    if (g && !g.alindi && g.su >= g.n) { s.para += g.odul; s.dun.odul += g.odul; olay.push(`Günün işi ödülün: ${g.odul.toLocaleString('tr-TR')} TL`); }
    L.r.forEach((x, i) => { const G = GALERILER[i]; x.v = Math.round(x.v + G.artis * ara(L, .3, 1.7)); for (let k = 0; k < 2; k++) if (r(L) < G.hafta / 14) x.hafta++; });
    if (biten % LIG.gun === 0) {
      const en = Math.max(...L.r.map(x => x.hafta)), kazandi = L.sen > 0 && L.sen >= en, o = ligOdul(s), b = L.r.findIndex(x => x.hafta === en);
      L.son = { sen: L.sen, en, kim: kazandi ? null : b };
      if (kazandi) { s.para += o; s.dun.odul += o; s.itibar = kis(s.itibar + LIG.itibar, 0, 100); arttir(s, 'hafta'); olay.unshift(`Haftanın galericisi sensin! ${L.sen} araba sattın. Ödül ${o.toLocaleString('tr-TR')} TL, itibar +${LIG.itibar}`); }
      else olay.push(`Haftanın galericisi ${GALERILER[b].dukkan}: ${en} araba. Sen ${L.sen} sattın.`);
      L.sen = 0; L.r.forEach(x => { x.hafta = 0; });
    }
    const v = servet(s);
    L.r.forEach((x, i) => { if (L.gecti[i] || v <= x.v) return; L.gecti[i] = true; s.itibar = kis(s.itibar + LIG.gecme, 0, 100); olay.unshift(`${GALERILER[i].dukkan} galerisini geçtin! İtibar +${LIG.gecme}`); });
    L.kampanya = r(L) < LIG.kampanya ? Math.floor(r(L) * 3) : null;
    if (L.kampanya !== null) olay.push(`${GALERILER[L.kampanya].dukkan} bugün indirim yapıyor, müşterin azalabilir.`);
  }
  // Sabah, müşteriler geldikten sonra: yeni iş ve toptan teklif.
  function ligSabah(s) {
    const L = s.lig, k = s.araclar.filter(a => a.bakildi); L.toptan = null;
    if (k.length && r(L) < LIG.toptan) { const a = sec(L, k), i = Math.floor(r(L) * GALERILER.length); L.toptan = { id: a.id, i, fiyat: yuvar(deger(a) * ara(L, .88, .98)) }; }
    gunlukSec(s);
  }
  const yerFiyat = s => YER_FIYAT[s.yer - 3];
  function yerAc(s) {
    const f = yerFiyat(s); if (!f || s.para < f) return false;
    s.para -= f; s.yer++; s.yatirim = (s.yatirim || 0) + f; yaz(s, 'yatirim', f);
    return true;
  }

  // Dükkân: tabela, duvar boyası, yenileme
  const isimTemiz = x => String(x || '').replace(/[^\p{L}\p{N} &.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, ISIM_EN).trim();
  const tabelaUcret = (s, tarz) => s.dukkan ? TABELALAR[tarz].ucret : 0;
  function tabelaTak(s, isim, tarz) {
    const ad = isimTemiz(isim), T = TABELALAR[tarz], f = T && tabelaUcret(s, tarz);
    if (!T || ad.length < 2) return 'isim';
    if (s.dukkan && s.dukkan.isim === ad && s.dukkan.tarz === tarz) return 'ayni';
    if (s.itibar < T.itibar && !(s.dukkan && s.dukkan.tarz === tarz)) return 'itibar';
    if (s.para < f) return 'para';
    s.para -= f; yaz(s, 'dukkan', f); s.dukkan = { isim: ad, tarz };
    return 'tamam';
  }
  function duvarBoya(s, renk) {
    if (!DUVARLAR[renk] || renk === (s.duvar || 0) || s.para < BOYA_UCRET) return false;
    s.para -= BOYA_UCRET; yaz(s, 'dukkan', BOYA_UCRET); s.duvar = renk;
    return true;
  }
  function yenile(s) {
    if (s.yeni || s.para < YENILEME.ucret) return false;
    s.para -= YENILEME.ucret; yaz(s, 'dukkan', YENILEME.ucret); s.yeni = true;
    return true;
  }
  // Işık süsü: yalnız görüntü, kazancı etkilemez. Alınan süs hep kalır, değiştirmek ücretsiz.
  const ISIKLAR = { ampul: { ad: 'Sarı ampul', ucret: 20000 }, renkli: { ad: 'Renkli ampul', ucret: 35000 }, neon: { ad: 'Neon şerit', ucret: 60000 } };
  const isik = s => s.isik ??= { var: [], tak: '' };
  function isikTak(s, k) {
    const I = isik(s); if (k && !ISIKLAR[k] || I.tak === k) return false;
    if (k && !I.var.includes(k)) { const f = ISIKLAR[k].ucret; if (s.para < f) return false; s.para -= f; yaz(s, 'dukkan', f); I.var.push(k); }
    I.tak = k; return true;
  }
  // Yeni yıl hediyesi: takvimdeki her yılbaşında bir kez renkli ampul, zaten varsa itibar
  function yilHediye(s, yil) {
    const I = isik(s); if (I.yil === yil) return null; I.yil = yil;
    if (I.var.includes('renkli')) { s.itibar = kis(s.itibar + 3, 0, 100); return 'itibar'; }
    I.var.push('renkli'); if (!I.tak) I.tak = 'renkli'; return 'renkli';
  }
  const cekim = s => (s.dukkan ? TABELALAR[s.dukkan.tarz].cek : 0) + (s.yeni ? YENILEME.cek : 0) + (s.kapi && s.kapi.reklam ? .15 : 0);

  // Sipariş: müşteri kasa ve renk ister, süresinde getirirsen değerinden fazla öder.
  function siparisUret(s) {
    const g = Math.max(420000, servet(s)), k = MODELLER.filter(m => KASALAR[m.kasa] && m.sifir * .45 < g);
    const m = sec(s, k), renk = r(s) < .5 ? tam(s, 0, 3) : null, tip = m.sifir > 2500000 ? 'zengin' : m.sifir < 700000 ? 'ogrenci' : 'aile';
    return { isim: sec(s, TIPLER[tip].isimler), tip, kasa: m.kasa, renk, son: s.gun + tam(s, 6, 8), kabul: false };
  }
  const siparisUyar = (s, a) => !!s.siparis && MODELLER[a.model].kasa === s.siparis.kasa && (s.siparis.renk === null || (a.boya || 0) === s.siparis.renk);
  const siparisFiyat = a => yuvar(deger(a) * SIPARIS.prim);
  function teslim(s, id) {
    const a = s.araclar.find(x => x.id === id);
    if (!a || !s.siparis || !s.siparis.kabul || !siparisUyar(s, a) || a.kir > SIPARIS.kir) return null;
    const f = siparisFiyat(a), kar = f - a.alis - (a.masraf || 0);
    s.para += f; s.toplamKar += kar; yaz(s, 'satis', f); yaz(s, 'kar', kar); deftere(s, a, f, kar); satisSay(s, a); arttir(s, 'siparis');
    s.itibar = kis(s.itibar + SIPARIS.itibar, 0, 100); s.siparis = null;
    s.araclar = s.araclar.filter(x => x !== a); s.musteriler = s.musteriler.filter(x => x.aracId !== id);
    return { fiyat: f, kar };
  }

  // Açık artırma: 4 günde bir, 3 araba. Rakiplerin gizli sınırı arabanın gerçek değerine göredir, erken çekilirlerse bir bildikleri vardır. Açılış ve adım temiz fiyattan gelir, gizli kusuru ele vermez.
  function muzayedeKur(s) {
    const g = Math.max(300000, servet(s) * .9);
    const lotlar = Array.from({ length: 3 }, () => {
      const i = ilanUret(s, g), v = deger(i.arac), e = emsal(i.arac);
      return { arac: i.arac, beyan: i.beyan, fiyat: yuvar(e * ara(s, .4, .5)), adim: Math.max(2500, yuvar(e * .025)), lider: null, sinir: RAKIPLER.map(() => yuvar(v * ara(s, .73, 1.02))) };
    });
    return { sira: 0, lotlar };
  }
  const lot = s => s.muzayede && s.muzayede.lotlar[s.muzayede.sira] || null;
  // lider null ise açılış fiyatı kabul edilir, değilse bir adım artar.
  const sonrakiFiyat = l => l.lider === null ? l.fiyat : l.fiyat + l.adim;
  function muzTeklif(s) {
    const l = lot(s); if (!l || l.lider === 'sen' || s.araclar.length >= s.yer) return false;
    const f = sonrakiFiyat(l); if (s.para < f) return false;
    l.fiyat = f; l.lider = 'sen';
    return true;
  }
  function muzRakip(s) {
    const l = lot(s); if (!l) return null;
    const f = sonrakiFiyat(l), k = l.sinir.map((x, i) => i).filter(i => i !== l.lider && l.sinir[i] >= f);
    if (!k.length) return null;
    l.fiyat = f; l.lider = sec(s, k);
    return l.lider;
  }
  // Çekiç indi. Kazanan sensen arabayı alırsın, sonra sıradaki araba gelir.
  function muzKapat(s) {
    const l = lot(s); if (!l) return null;
    const sen = l.lider === 'sen' && s.para >= l.fiyat && s.araclar.length < s.yer;
    if (sen) { arttir(s, 'muz'); arttir(s, 'al'); s.para -= l.fiyat; yaz(s, 'alis', l.fiyat); yaz(s, 'alinan', 1); s.araclar.push({ ...l.arac, alis: l.fiyat, gun: s.gun, fiyat: 0, durust: true }); }
    if (++s.muzayede.sira >= s.muzayede.lotlar.length) s.muzayede = null;
    return { sen, fiyat: l.fiyat, arac: l.arac, lider: l.lider };
  }

  function eksperTut(s) {
    if (s.eksper || s.para < EKSPER.ucret) return false;
    s.para -= EKSPER.ucret; yaz(s, 'calisan', EKSPER.ucret); s.eksper = { isler: [] };
    return true;
  }
  const eksperBirak = s => { s.eksper = null; };
  // İlandaki ya da garajdaki arabayı verir; aynı arabaya ikinci kez basınca geri alır.
  function eksperVer(s, id) {
    const e = s.eksper, i = s.ilanlar.find(x => x.id === id), a = i ? i.arac : s.araclar.find(x => x.id === id);
    if (!e || !a || a.bakildi) return false;
    if (e.isler.includes(id)) { e.isler = e.isler.filter(x => x !== id); return true; }
    if (e.isler.length >= EKSPER.is) return false;
    e.isler.push(id);
    return true;
  }
  // Gece çalışır. Fazla isteyen satıcı gerçek değere iner.
  function eksperGece(s, olay) {
    const e = s.eksper, kalan = []; let n = 0, toplam = 0; if (!e) return kalan;
    if (s.para < EKSPER.yevmiye) { s.eksper = null; olay.push('Yevmiyesini ödeyemedin, eksper işi bıraktı.'); return kalan; }
    s.para -= EKSPER.yevmiye; s.dun.calisan += EKSPER.yevmiye;
    for (const id of e.isler) {
      const i = s.ilanlar.find(x => x.id === id), a = i ? i.arac : s.araclar.find(x => x.id === id);
      if (!a || a.bakildi) { if (i) kalan.push(i); continue; }
      a.bakildi = true;
      const v = deger(a);
      if (i) {
        i.eksper = true; i.rapor = beyanYaz(a, true); kalan.push(i);
        const p = i.pz;
        if (p.karsi > v) { const y = yuvar(v); i.indi = p.karsi - y; p.taban = Math.min(y, yuvar(p.taban * y / p.karsi)); p.karsi = y; p.son = null; }
      }
      n++; toplam += (i && i.indi) || 0;
    }
    if (n) olay.push(`Eksper ${n} arabaya baktı.` + (toplam ? ` Fiyatlar toplam ${toplam.toLocaleString('tr-TR')} TL indi.` : ' Raporu hazır.'));
    e.isler = [];
    return kalan;
  }

  // Kapıdaki olay: bazı sabahlar biri gelir, sen karar verirsin. Tutarlar servetle büyür (x). Her seçenek ne olduğunu anlatan cümleyi döndürür.
  // olur: çıkma şartı, kur: o güne özel bilgi, sec: [düğme, ödenecek para, yapılan iş].
  const lira = x => x.toLocaleString('tr-TR') + ' TL', itb = (s, n) => { s.itibar = kis(s.itibar + n, 0, 100); };
  const kasa_ = (s, x) => { s.para += x; yaz(s, 'kapi', x); };
  const KAPI = {
    komsu: { ad: 'Komşu esnaf', resim: 'usta', x: 2, yazi: k => `Elim darda kaldı. ${lira(k.x)} borç versen, üç güne ${lira(yuvar(k.x * 1.2))} getiririm.`,
      sec: [['Borç ver', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 2); s.kapi.sonra.push({ t: 'komsu', gun: s.gun + 3, x: k.x }); return 'Allah razı olsun! Üç gün sonra görüşürüz. İtibar +2'; }], ['Veremem', 0, () => 'Canın sağ olsun, başka kapıya bakayım.']] },
    cuzdan: { ad: 'Yerde bir cüzdan', resim: 'aile', x: 1, yazi: k => `Dün buraya gelmiştim, cüzdanım kayıp. İçinde ${lira(k.x)} vardı. Gördün mü? (Cüzdan tezgâhın altında duruyor.)`,
      sec: [['Cüzdanı ver', 0, s => { itb(s, 5); return 'Senin gibi esnaf kalmadı! Herkese anlatacağım. İtibar +5'; }], ['Görmedim de', 0, (s, k) => { kasa_(s, k.x); s.kapi.sonra.push({ t: 'cuzdan', gun: s.gun + 1 }); return `Adam üzgün gitti. ${lira(k.x)} sende kaldı ama biri görmüş olabilir.`; }]] },
    top: { ad: 'Top arabaya geldi', resim: 'aile', x: 0, olur: s => s.araclar.some(a => gocuk(a) < 4), kur: (s, k) => { const L = s.araclar.filter(a => gocuk(a) < 4), a = L[Math.floor(r(s.kapi) * L.length)]; k.id = a.id; k.x = Math.max(2000, yuvar(MODELLER[a.model].sifir * GOCUK.oran * 2.5)); k.m = MODELLER[a.model].ad; },
      yazi: k => `Bizim çocuk top oynarken ${k.m} arabanı göçertti. ${lira(k.x)} versem olur mu?`,
      sec: [['Parayı al', 0, (s, k) => { gocert(s, k.id); kasa_(s, k.x); return 'Haklısın, buyur. Göçüğü atölyede düzeltirsin.'; }], ['Olsun, çocuktur', 0, (s, k) => { gocert(s, k.id); itb(s, 4); return 'Ne iyi insansın, mahalle duysun bunu! İtibar +4'; }]] },
    foto: { ad: 'Fotoğraf ödevi', resim: 'ogrenci', x: .4, olur: s => s.araclar.some(a => a.kir <= 20), yazi: k => `Okul ödevim için temiz bir arabanı çekebilir miyim? ${lira(k.x)} bütçem var.`,
      sec: [['Parayı al', 0, (s, k) => { kasa_(s, k.x); return 'Tamamdır, ışık çok güzel burada!'; }], ['Bedava çek', 0, s => { itb(s, 3); return 'Süpersiniz! Dükkânı etiketleyeceğim. İtibar +3'; }]] },
    reklam: { ad: 'Yerel radyo', resim: 'tellal', x: .8, yazi: k => `Dükkânını iki gün radyoda bağıra bağıra anlatırım! ${lira(k.x)}, tamam mı?`,
      sec: [['Reklam ver', k => k.x, (s, k) => { kasa_(s, -k.x); s.kapi.reklam = 2; return 'Yayındayız! İki gün boyunca müşterin artacak.'; }], ['İstemem', 0, () => 'Sen bilirsin, fikrin değişirse sesim uzaktan duyulur!']] },
    kilit: { ad: 'Kapı zorlanmış', resim: 'eksper', x: .8, olur: s => !s.kapi.kilit && s.para > 60000, yazi: k => `Gece biri kapını zorlamış. ${lira(k.x)} verirsen çelik kilit ve kamera takarız, bir daha uğraşamazlar.`,
      sec: [['Kilidi taktır', k => k.x, (s, k) => { kasa_(s, -k.x); s.kapi.kilit = true; return 'Tamam, artık kuş uçmaz. Hırsız derdin bitti.'; }], ['Bir şey olmaz', 0, (s, k) => { s.kapi.sonra.push({ t: 'hirsiz', gun: s.gun + 1, x: yuvar(k.x * 2.5) }); return 'Umarım haklısındır. Bu gece kulağın kapıda olsun.'; }]] },
    iddia: { ad: 'Bahse var mısın?', resim: 'zengin', x: 1, olur: s => s.musteriler.length > 0, yazi: k => `Bugün bir araba satarsan ${lira(k.x)} benden. Satamazsan ${lira(yuvar(k.x * .6))} senden.`,
      sec: [['Varım', k => yuvar(k.x * .6), (s, k) => { s.kapi.sonra.push({ t: 'iddia', gun: s.gun + 1, x: k.x }); return 'El sıkıştık. Akşam hesaplaşırız.'; }], ['Kumar oynamam', 0, () => 'Akıllıca. Kolay gelsin.']] },
    kedi: { ad: 'Topallayan kedi', resim: 'hanim', x: 0, olur: () => false, kur: (s, k) => { k.x = 3000; }, yazi: k => `Dükkânının kedisi topallıyor. Veteriner ${lira(k.x)} ister, götüreyim mi?`,
      sec: [['Götür, benden', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 3); return 'Patisine diken batmış, turp gibi oldu. İtibar +3'; }], ['Kendi iyileşir', 0, () => 'Peki, ben bir mama bırakayım bari.']] },
    cirak: { ad: 'Çırak adayı', resim: 'genc', x: 0, olur: s => !s.yikamaci && s.araclar.some(a => a.kir > 15), kur: (s, k) => { k.x = 2500; }, yazi: k => `Ağabey bugün boşum, arabalara bayılırım. ${lira(k.x)} harçlık versen hepsini yıkarım!`,
      sec: [['Gel bakalım', k => k.x, (s, k) => { const n = s.araclar.filter(a => a.kir > 4).length; kasa_(s, -k.x); for (const a of s.araclar) a.kir = 0; return `Bitti! ${n} araba ayna gibi parlıyor.`; }], ['Kendim yıkarım', 0, () => 'Eyvallah ağabey, yolun düşerse ararsın.']] },
    lastikci: { ad: 'Lastikçinin fazlası', resim: 'usta', x: 0, olur: s => s.araclar.some(a => a.durum.lastik < 75), kur: (s, k) => { const a = s.araclar.reduce((x, y) => y.durum.lastik < x.durum.lastik ? y : x); k.id = a.id; k.m = MODELLER[a.model].ad; k.x = Math.max(500, yuvar(lastikFiyat(a, 'sifir') * .5)); },
      yazi: k => `Elimde ${k.m} arabana uyan sıfır lastik takımı kaldı. Yarı fiyatına, ${lira(k.x)}, hemen takarım.`,
      sec: [['Tak gitsin', k => k.x, (s, k) => { const a = s.araclar.find(x => x.id === k.id); if (!a) return 'Araba satılmış, kısmet değilmiş.'; ode(s, a, k.x); a.durum.lastik = 100; return `${k.m} artık sıfır lastikli. Güle güle kullan!`; }], ['Kalsın', 0, () => 'Peki, yandaki dükkâna sorayım.']] },
    dogum: { ad: 'Doğum günü', resim: 'aile', x: 0, olur: s => s.araclar.length > 0, yazi: () => 'Oğlum bugün altı yaşında, araba delisi. Arkadaşlarıyla arabalara binip fotoğraf çekilseler olur mu?',
      sec: [['Buyursunlar', 0, s => { for (const a of s.araclar) a.kir = kis((a.kir || 0) + 18, 0, 100); itb(s, 5); return 'Hayatının en güzel günü oldu! Koltuklar biraz pastalı kaldı. İtibar +5, arabalar kirlendi.'; }], ['Bugün olmaz', 0, () => 'Anlıyorum, parka götüreyim o zaman.']] },
    motor: { ad: 'Usta eli', resim: 'ustabasi', x: 0, olur: s => !s.usta && s.araclar.some(a => gerekli(a, 'motor')), kur: (s, k) => { const a = s.araclar.reduce((x, y) => y.durum.motor < x.durum.motor ? y : x); k.id = a.id; k.m = MODELLER[a.model].ad; k.x = Math.max(1000, yuvar(tamirFiyat(a, 'motor') * .6)); },
      yazi: k => `Hatice Usta derler bana. ${k.m} arabanın motor sesini beğenmedim. ${lira(k.x)} ver, hünerimi gör.`,
      sec: [['Göster ustam', k => k.x, (s, k) => { const a = s.araclar.find(x => x.id === k.id); if (!a) return 'Araba satılmış, kısmet değilmiş.'; ode(s, a, k.x); a.durum = tamirli(a, 'motor'); return `Dinle bak, saat gibi! ${k.m} artık daha değerli. Sürekli çalışalım dersen Ekip ekranındayım.`; }], ['Sağ ol, gerek yok', 0, () => 'Sen bilirsin, ses büyürse ararsın.']] },
  };
  // Yeni kapı olayları (5. gece)
  const pahali = s => s.araclar.reduce((x, y) => deger(y) > deger(x) ? y : x);
  Object.assign(KAPI, {
    polis: { ad: 'Trafik polisi', resim: 'y-polis', x: .5, olur: s => s.araclar.length > 1, kur: (s, k) => { k.sans = r(s.kapi) < .5; }, yazi: k => `Arabalarından biri kaldırıma taşmış, yayalar yola iniyor. Cezası ${lira(k.x)}.`,
      sec: [['Cezayı öde', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 2); return 'Makbuzun burada. Medeni esnafa selam olsun. İtibar +2'; }],
        ['Hemen çekeyim', 0, (s, k) => { if (k.sans) return 'Peki, bu seferlik uyarı. Bir daha görmeyeyim.'; itb(s, -3); return 'Çekerken yarım saat yol tıkandı, mahalle söylendi. İtibar -3'; }]] },
    aku: { ad: 'Eski müşterin', resim: 'hanim', x: 0, olur: s => s.satilan > 0, kur: (s, k) => { k.x = 6000; }, yazi: k => `Senden aldığım araba bu sabah çalışmadı, aküsü bitmiş. Yenisi ${lira(k.x)}. Yardımcı olur musun?`,
      sec: [['Aküyü değiştir', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 4); return 'Sattığının arkasında duran esnaf az kaldı. İtibar +4'; }], ['Satılan geri alınmaz', 0, s => { itb(s, -2); return 'Öyle olsun. Bunu komşulara da anlatırım. İtibar -2'; }]] },
    dugun: { ad: 'Gelin arabası', resim: 'aile', x: .9, olur: s => s.araclar.some(a => a.kir <= 30), kur: (s, k) => { const a = pahali({ araclar: s.araclar.filter(a => a.kir <= 30) }); k.id = a.id; k.m = MODELLER[a.model].ad; }, yazi: k => `Kızımın düğünü bugün! ${k.m} arabanı gelin arabası yapsak, ${lira(k.x)} versem olur mu?`,
      sec: [['Kirala', 0, (s, k) => { gelin(s, k.id); kasa_(s, k.x); return `Akşama getirdik! ${k.m} biraz pirinçli, biraz çamurlu.`; }], ['Hediyem olsun', 0, (s, k) => { gelin(s, k.id); itb(s, 5); return `Bütün düğün seni konuştu! ${k.m} çamurlandı ama değdi. İtibar +5`; }]] },
    depo: { ad: 'Depodaki eskiler', resim: 'koleksiyoncu', x: .7, yazi: k => `Deponda dedenden kalma eski tabelalar varmış. ${lira(k.x)} vereyim, koleksiyonuma katayım.`,
      sec: [['Sat', 0, (s, k) => { kasa_(s, k.x); return 'Bunların kıymetini bilirim, gözün arkada kalmasın.'; }], ['Mahalle müzesine ver', 0, s => { itb(s, 4); return 'Dedenin adı duvarda yazacak. Bravo! İtibar +4'; }]] },
  });
  // Yeni kapı olayları (6. gece)
  const HIZLI = ['spor', 'ralli', 'kasli', 'super'], SERVIS = ['dolmus', 'panelvan', 'hafif'];
  const biriOlan = (s, k, f) => { const L = s.araclar.filter(f), a = L[Math.floor(r(s.kapi) * L.length)]; k.id = a.id; k.m = MODELLER[a.model].ad; };
  const kasali = L => a => L.includes(MODELLER[a.model].kasa), arabasi = (s, k) => s.araclar.find(x => x.id === k.id), satilmis = 'Araba satılmış, kısmet değilmiş.';
  Object.assign(KAPI, {
    kermes: { ad: 'Okul kermesi', resim: 'hanim', x: .4, yazi: k => `Okulun kütüphanesi için kermes yapıyoruz. ${lira(k.x)} bağışlar mısın?`,
      sec: [['Bağış yap', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 4); return 'Çocuklar adına sağ ol! Dükkânının adını rafa yazacağız. İtibar +4'; }], ['Bu ay olmaz', 0, () => 'Olsun, kermese beklerim. Börekler güzel.']] },
    stajyer: { ad: 'Meslek liseli', resim: 'ogrenci', x: 0, olur: s => s.araclar.some(a => a.durum.motor < 90), kur: (s, k) => { biriOlan(s, k, a => a.durum.motor < 90); k.sans = r(s.kapi) < .6; }, yazi: k => `Motor dersim var, elim alışsın istiyorum. ${k.m} arabanın motoruna baksam olur mu? Para istemem.`,
      sec: [['Bak bakalım', 0, (s, k) => { const a = arabasi(s, k); if (!a) return satilmis; a.durum = { ...a.durum, motor: kis(a.durum.motor + (k.sans ? 8 : -6), 5, 100) }; if (k.sans) return `Bujileri temizledim, sesi düzeldi! ${k.m} motoru +8`; itb(s, 2); return `Bir vida arttı, nereden çıktı bilmiyorum. Yine de çok şey öğrendim! ${k.m} motoru -6, itibar +2`; }], ['Usta işi o', 0, () => 'Haklısınız, okulda biraz daha çalışayım.']] },
    yarisci: { ad: 'Hız meraklısı', resim: 'genc', x: .9, olur: s => s.araclar.some(kasali(HIZLI)), kur: (s, k) => { biriOlan(s, k, kasali(HIZLI)); k.sans = r(s.kapi) < .5; }, yazi: k => `${k.m} rüyalarıma giriyor! Pistte iki tur atayım, ${lira(k.x)} vereyim. Gözüm gibi bakarım.`,
      sec: [['Anahtarı ver', 0, (s, k) => { const a = arabasi(s, k); if (!a) return satilmis; kasa_(s, k.x); a.km += 40; a.kir = kis((a.kir || 0) + 20, 0, 100); if (k.sans) return 'Hayatımın günüydü! Tek çizik yok, biraz tozlandı.'; a.durum = { ...a.durum, lastik: kis(a.durum.lastik - 25, 5, 100) }; return 'Biraz fazla kaptırmışım, lastikler eridi. Para sende kalsın.'; }], ['Bakması bedava', 0, () => 'O zaman şurada durup biraz seyredeyim.']] },
    servis: { ad: 'Servis bozuldu', resim: 'aile', x: 0, olur: s => s.araclar.some(kasali(SERVIS)), kur: (s, k) => biriOlan(s, k, kasali(SERVIS)), yazi: k => `Okul servisi yolda kaldı, çocuklar bekliyor. ${k.m} arabanla onları okula bıraksak?`,
      sec: [['Atlayın gidelim', 0, (s, k) => { const a = arabasi(s, k); if (!a) return satilmis; a.km += 30; a.kir = kis((a.kir || 0) + 25, 0, 100); itb(s, 5); return `Hepsi derse yetişti! ${k.m} içinde biraz simit kırıntısı kaldı. İtibar +5`; }], ['İşim var', 0, () => 'Peki, taksi çağırayım.']] },
  });
  // Yeni kapı olayları (9. gece)
  const YORESEL = { bursa: 'kestane şekeri', izmir: 'boyoz', antalya: 'portakal', konya: 'Mevlana şekeri', ankara: 'Beypazarı kurusu', samsun: 'Bafra nokulu', trabzon: 'Vakfıkebir ekmeği', antep: 'baklava', diyarbakir: 'örgü peyniri', van: 'otlu peynir', hakkari: 'karakovan balı' };
  const ESKI = s => s.araclar.filter(a => (MODELLER[a.model].yillar || [9999])[0] < 1980), gezdigi = s => (s.tr && s.tr.damga || []).filter(k => YORESEL[k]);
  Object.assign(KAPI, {
    hemseri: { ad: 'Uzaktan selam var', resim: 'koleksiyoncu', x: .35, olur: s => gezdigi(s).length > 0, kur: (s, k) => { const L = gezdigi(s); k.s = L[Math.floor(r(s.kapi) * L.length)]; }, yazi: k => `${TUR.sehir[k.s].ad} seni unutmadı usta! Sana bir koli ${YORESEL[k.s]} getirdim. Ne yapacaksın bu kadarını?`,
      sec: [['Komşulara dağıt', 0, (s, k) => { itb(s, 4); return `Bütün sanayi ${YORESEL[k.s]} yedi, ağızlar tatlandı. İtibar +4`; }], ['Bakkala sat', 0, (s, k) => { kasa_(s, k.x); return `Bakkal koliyi aldı, ${lira(k.x)} verdi. Bir tane de kendine ayırdın.`; }]] },
    hatira: { ad: 'Eski bir hatıra', resim: 'hanim', x: 0, olur: s => ESKI(s).length > 0, kur: (s, k) => biriOlan(s, k, a => ESKI(s).includes(a)), yazi: k => `Bu ${k.m}, rahmetli babamın arabasının aynısı. İçinde iki dakika oturabilir miyim?`,
      sec: [['Buyur, otur', 0, s => { itb(s, 4); return 'Kokusu bile aynı... Çok teşekkür ederim, herkese seni anlatacağım. İtibar +4'; }], ['Satılık o, dokunma', 0, s => { itb(s, -1); return 'Peki. Uzaktan bakmak da güzeldi. İtibar -1'; }]] },
    forma: { ad: 'Mahalle takımı', resim: 'genc', x: .6, yazi: k => `Formalarımız yırtık, hafta sonu final var! ${lira(k.x)} verirsen sırtımıza dükkânının adını yazarız.`,
      sec: [['Formalar benden', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 2); s.kapi.reklam = Math.max(s.kapi.reklam || 0, 1); return 'Sahada herkes dükkânını okuyacak! İtibar +2, yarın müşterin artar.'; }], ['Başka sponsor bulun', 0, () => 'Olsun, yırtıkla da gol atarız.']] },
    kurye: { ad: 'Kurye yolda kaldı', resim: 'ogrenci', x: .15, yazi: k => `Motorumun lastiği patladı, paketler soğuyor! Bir yama yapsan? Cebimde ${lira(k.x)} var.`,
      sec: [['Para istemem', 0, s => { itb(s, 3); return 'Adamsın abi! Her kapıda dükkânını söylerim. İtibar +3'; }], ['Ver, yapayım', 0, (s, k) => { kasa_(s, k.x); return 'Eline sağlık, on dakikada bitti. Ben uçtum!'; }]] },
  });
  function gelin(s, id) { const a = s.araclar.find(x => x.id === id); if (a) { a.kir = kis((a.kir || 0) + 35, 0, 100); a.km += 60; } }
  function gocert(s, id) { const a = s.araclar.find(x => x.id === id); if (!a) return; const n = gocuk(a); a.gocuk = Math.min(4, n + 1); a.durum = { ...a.durum, kaporta: Math.max(5, a.durum.kaporta - GOCUK.puan) }; }
  const kapiHal = s => s.kapi ??= { tohum: (s.tohum ^ 0x2545f491) | 0, is: null, son: null, sonra: [], reklam: 0, kilit: false };
  // Bekleyen olay: ekranda gösterilecek hâliyle. ode: o seçenek için gereken para.
  function kapi(s) {
    const k = kapiHal(s).is, T = k && KAPI[k.t]; if (!T) return null;
    return { t: k.t, ad: T.ad, resim: T.resim, yazi: T.yazi(k), sec: T.sec.map(([ad, u]) => { const f = u ? u(k) : 0; return { ad, ode: f, olur: s.para >= f }; }) };
  }
  function kapiSec(s, i) {
    const g = kapi(s); if (!g || !g.sec[i] || !g.sec[i].olur) return null;
    const k = s.kapi.is; s.kapi.is = null; return KAPI[k.t].sec[i][2](s, k);
  }
  function kapiGece(s, olay) {
    const K = kapiHal(s), kalan = []; K.is = null;
    const al = x => { s.para += x; s.dun.kapi += x; };
    for (const o of K.sonra) {
      if (s.gun < o.gun) { kalan.push(o); continue; }
      if (o.t === 'komsu') { if (r(K) < .8) { al(yuvar(o.x * 1.2)); olay.unshift(`Komşu borcunu getirdi: ${lira(yuvar(o.x * 1.2))}.`); } else olay.unshift('Komşu dükkânı kapatıp gitmiş, borç yandı.'); }
      else if (o.t === 'cuzdan') { if (r(K) < .5) { itb(s, -8); olay.unshift('Cüzdanı sakladığın duyuldu. İtibar -8'); } }
      else if (o.t === 'hirsiz') { if (r(K) < .35) { const x = Math.min(o.x, Math.max(0, s.para)); al(-x); olay.unshift(`Gece hırsız girdi, kasadan ${lira(x)} gitti.`); } }
      else if (o.t === 'iddia') { if (s.dun.adet) { al(o.x); olay.unshift(`Bahsi kazandın: ${lira(o.x)}.`); } else { al(-yuvar(o.x * .6)); olay.unshift(`Araba satamadın, bahsi kaybettin: ${lira(yuvar(o.x * .6))}.`); } }
    }
    K.sonra = kalan;
  }
  function kapiSabah(s) {
    const K = kapiHal(s); if (s.gun < 3 || r(K) >= .28) return;
    const L = Object.keys(KAPI).filter(t => t !== K.son && !K.sonra.some(o => o.t === t) && (!KAPI[t].olur || KAPI[t].olur(s)));
    const t = L[Math.floor(r(K) * L.length)], birim = kis(servet(s) * .01, 6000, 150000);
    K.son = t; K.is = { t, x: yuvar(birim * KAPI[t].x) }; if (KAPI[t].kur) KAPI[t].kur(s, K.is);
  }

  // Şehir: günde 2 yere gidilir. Kendi rastgeleliği vardır, dükkânın akışını değiştirmez.
  const SEHIR = { hak: 2, pazar: 1, ara: 4, villa: [1.02, 1.09], davet: .3, mal: .3, govde: .32, parca: { motor: .21, kaput: .06, kapi: .07, on: .04, arka: .04, teker: .09 } };
  const PROJELER = [8, 13, 14]; // Boncuk, Lodos Kabriyo, Boran V8
  const PARCALAR = Object.keys(SEHIR.parca);
  function sehirde(s, f) { const g = { ...s, tohum: s.sehir.tohum }, x = f(g); s.sehir.tohum = g.tohum; s.sonId = g.sonId; return x; }
  function sehir(s) {
    if (s.sehir && s.sehir.gun === s.gun) return s.sehir;
    s.sehir = { tohum: s.sehir ? s.sehir.tohum : (s.tohum ^ 0x51ab3c77) | 0, gun: s.gun, hak: SEHIR.hak, gezilen: [], pazar: [], villa: null, liman: null, hurda: null, davet: false, mal: false, yol: null, cek: null, carsi: null, pist: null, depo: false, tunel: false, duy: false };
    sehirde(s, g => { s.sehir.davet = r(g) < SEHIR.davet; s.sehir.mal = r(g) < SEHIR.mal; if (s.gun > 1 && r(g) < CEKICI.sans) s.sehir.cek = cekUret(s, g); gizliSabah(s, g); teslimatSabah(s); if (s.gun > 1 && r(g) < SEMT.sans) s.sehir.semt = { k: sec(g, Object.keys(SEMTLER)) }; });
    return s.sehir;
  }
  const sehirAcik = (s, y) => { const C = sehir(s); return y === 'villa' ? C.davet : y === 'liman' ? C.mal : y === 'pazar' ? s.gun % SEHIR.ara === 2 : y === 'smt' ? semtUygun(s).length > 0 : rakipNo(y) >= 0 ? !rakipBekle(s, rakipNo(y)) : true; };
  const bedava = y => y === 'benzin', rakipNo = y => /^r\d$/.test(y) ? +y[1] : -1;
  // Projenin bitmiş hâli: değerleri bundan çıkar
  const projeAraba = (p, boya = 0) => ({ model: p.model, yil: p.yil, km: p.km, renk: RENKLER[0], plaka: p.plaka, durum: { motor: 92, fren: 90, lastik: 90, kaporta: 92 }, panel: {}, bakildi: true, boya, kir: 0, modif: {}, gocuk: 0 });
  const govdeFiyat = p => yuvar(deger(projeAraba(p)) * SEHIR.govde), parcaFiyat = (p, k, x = 1) => yuvar(deger(projeAraba(p)) * SEHIR.parca[k] * x);
  const eksikParca = p => PARCALAR.filter(k => !p.alinan.includes(k));
  function sehreGit(s, y) {
    const C = sehir(s); if (C.gezilen.includes(y)) return true;
    if (!bedava(y) && C.hak < 1 || !sehirAcik(s, y)) return false;
    if (!bedava(y)) C.hak--; C.gezilen.push(y);
    sehirde(s, g => {
      if (!bedava(y) && r(g) < YOL_SANS) C.yol = yolUret(s, g);
      if (y === 'carsi') C.carsi = { kalan: CARSI.is };
      if (y === 'pist') C.pist = pistUret(s, g);
      if (rakipNo(y) >= 0) (s.rakipte ??= {})[rakipNo(y)] = s.gun;
      if (rakipNo(y) >= 0) C.pazar = C.pazar.concat(rakipIlan(s, g, rakipNo(y)));
      if (y === 'pazar') C.pazar = [0, 1, 2].map(i => { const n = ilanUret(g, i ? Math.max(420000, servet(s) * 1.1) : Math.max(110000, s.para * .85)); for (const k of ['karsi', 'taban']) n.pz[k] = yuvar(n.pz[k] * SEHIR.pazar); n.istenen = n.pz.karsi; return n; }).concat(C.pazar.filter(x => x.rk !== undefined));
      if (y === 'villa') { const L = s.araclar.filter(a => a.kir <= 15 && a.durum.motor + a.durum.kaporta >= 150).sort((a, b) => deger(b) - deger(a)); C.villa = L[0] ? { id: L[0].id, isim: sec(g, ['Nevzat', 'Süreyya', 'Cahide', 'Fikret']), teklif: yuvar(deger(L[0]) * ara(g, ...SEHIR.villa)) } : { id: 0 }; }
      if (y === 'smt') { const a = semtUygun(s)[0]; Object.assign(C.semt, { id: a.id, isim: sec(g, SEMTLER[C.semt.k].isimler), teklif: yuvar(deger(a) * ara(g, ...SEMT.oran)) }); }
      if (y === 'liman') { const b = kis(servet(s) * .3, 150000, 2500000); C.liman = [0, 1, 2].map(() => { let a = null; for (let i = 0; i < 80; i++) { const z = aracUret(g); if (!a || Math.abs(deger(z) - b) < Math.abs(deger(a) - b)) a = z; if (deger(z) > b * .55 && deger(z) < b * 1.5) { a = z; break; } } return { arac: a, fiyat: yuvar(b * .9), ton: Math.round((MODELLER[a.model].sifir > 2e6 ? 16 : MODELLER[a.model].sifir > 9e5 ? 13 : 10) + ara(g, -2, 2)) / 10, acik: false }; }); }
      if (y === 'hurda') C.hurda = s.proje ? { parca: parcaCek(g, s.proje) } : { govde: PROJELER.map(m => ({ model: m, yil: tam(g, ...MODELLER[m].yillar), km: tam(g, 90, 240) * 1000, plaka: '99 GLR ' + tam(g, 100, 999) })) };
    });
    return true;
  }
  // Hurdalıkta her gün en çok 2 uygun parça çıkar, biri alınır
  function parcaCek(g, p) { const L = eksikParca(p), o = []; while (L.length && o.length < 2) { const k = L.splice(Math.floor(r(g) * L.length), 1)[0]; o.push({ k, fiyat: parcaFiyat(p, k, ara(g, .85, 1.15)), boya: tam(g, 0, 3) }); } return o; }
  function govdeAl(s, i) {
    const C = sehir(s), G = C.hurda && C.hurda.govde && C.hurda.govde[i]; if (!G || s.proje) return false;
    const f = govdeFiyat(G); if (s.para < f) return false;
    s.para -= f; yaz(s, 'masraf', f); s.yatirim = (s.yatirim || 0) + f; s.proje = { ...G, alinan: [], takili: [], boya: {}, masraf: f };
    sehirde(s, g => { C.hurda = { parca: parcaCek(g, s.proje) }; }); return true;
  }
  function parcaAl(s, k) {
    const C = sehir(s), L = C.hurda && C.hurda.parca, q = L && L.find(x => x.k === k); if (!q || !s.proje || s.proje.alinan.includes(k) || s.para < q.fiyat) return false;
    s.para -= q.fiyat; yaz(s, 'masraf', q.fiyat); s.yatirim = (s.yatirim || 0) + q.fiyat; s.proje.masraf += q.fiyat; s.proje.alinan.push(k); s.proje.boya[k] = q.boya; C.hurda.parca = []; return true;
  }
  // Kaput en son kapanır: motor takılmadan kaput takılmaz
  function parcaTak(s, k) { const p = s.proje; if (!p || !p.alinan.includes(k) || p.takili.includes(k) || k === 'kaput' && !p.takili.includes('motor')) return false; p.takili.push(k); return true; }
  const projeHazir = s => !!s.proje && s.proje.takili.length === PARCALAR.length;
  function projeBitir(s, boya) {
    if (!projeHazir(s) || s.araclar.length >= s.yer) return null;
    const p = s.proje, a = { ...projeAraba(p, boya), id: ++s.sonId, alis: p.masraf, gun: s.gun, fiyat: 0, durust: true, toplama: true };
    s.yatirim -= p.masraf; s.proje = null; s.araclar.push(a); arttir(s, 'toplama'); if (s.sehir && s.sehir.hurda) s.sehir.hurda = { parca: [] }; return a;
  }
  // Semt işi: her gün bir semtte belli bir araba aranır. Uygun ve temiz araban varsa oraya sürersin, tek teklif verilir.
  const SEMT = { sans: .5, oran: [.97, 1.04], kir: 20 };
  const SEMTLER = {
    nisantasi: { ad: 'Nişantaşı', resim: 'hanim', ister: 'Lüks ve pahalı araba arıyor', soz: 'Mağazamın önüne böyle bir araba yakışır.', isimler: ['Leyla Hanım', 'Mine Hanım'], bak: a => deger(a) >= 900000 && !MODELLER[a.model].yillar },
    maslak: { ad: 'Maslak', resim: 'zengin', ister: 'Bakımlı sedan ya da makam arabası arıyor', soz: 'Toplantıdan toplantıya koşuyorum, sorunsuz araba lazım.', isimler: ['Koray Bey', 'Sinan Bey'], bak: a => ['sedan', 'makam', 'suv', 'lukssuv'].includes(MODELLER[a.model].kasa) && a.durum.motor >= 70 },
    kadikoy: { ad: 'Kadıköy', resim: 'ogrenci', ister: 'Küçük, spor ya da modifiyeli araba arıyor', soz: 'Bizim sokakta herkes bu arabayı konuşur!', isimler: ['Ege', 'Defne'], bak: a => ['hatch', 'spor', 'ralli', 'super'].includes(MODELLER[a.model].kasa) || modifListe(a).length >= 2 },
    balat: { ad: 'Balat', resim: 'koleksiyoncu', ister: 'Klasik araba arıyor', soz: 'Eski sokağa eski araba yaraşır.', isimler: ['Yorgo Usta', 'Agop Bey'], bak: a => !!MODELLER[a.model].yillar },
  };
  const semtUygun = s => { const k = sehir(s).semt; return !k || k.satti ? [] : s.araclar.filter(a => a.kir <= SEMT.kir && SEMTLER[k.k].bak(a)).sort((a, b) => deger(b) - deger(a)); };
  function semtSat(s) { const k = s.sehir && s.sehir.semt, d = k && k.id && !k.satti ? tekTeklif(s, k) : null; if (d) k.satti = true; return d; }
  // Villadaki zengin alıcı: en değerli bakımlı arabana tek teklif verir
  function villaSat(s) {
    const d = s.sehir && s.sehir.villa ? tekTeklif(s, s.sehir.villa) : null; if (d) s.sehir.villa = { id: 0, satti: true }; return d;
  }
  function tekTeklif(s, V) {
    const a = s.araclar.find(x => x.id === V.id); if (!a) return null;
    const f = V.teklif, kar = f - a.alis - (a.masraf || 0);
    s.para += f; s.toplamKar += kar; yaz(s, 'satis', f); yaz(s, 'kar', kar); deftere(s, a, f, kar); satisSay(s, a); s.itibar = kis(s.itibar + 2, 0, 100);
    s.araclar = s.araclar.filter(x => x !== a); s.musteriler = s.musteriler.filter(x => x.aracId !== a.id); return { arac: a, fiyat: f, kar };
  }
  function konteynerAl(s, i) {
    const k = s.sehir && s.sehir.liman && s.sehir.liman[i]; if (!k || k.acik || s.para < k.fiyat || s.araclar.length >= s.yer) return null;
    arttir(s, 'al'); s.para -= k.fiyat; yaz(s, 'alis', k.fiyat); yaz(s, 'alinan', 1); k.acik = true;
    const a = { ...k.arac, alis: k.fiyat, gun: s.gun, fiyat: 0, durust: true }; s.araclar.push(a); return a;
  }

  // Yolda karşına çıkanlar: şehirde bir yere giderken olur. Karar verilmeden yola devam edilmez.
  const YOL_SANS = .4, bindigin = s => s.araclar[0] || null;
  const yolBirim = s => kis(servet(s) * .005, 2000, 60000);
  const YOL = {
    cevirme: { ad: 'Trafik çevirmesi', resim: 'y-polis', x: .8, yazi: (k, s) => `İyi günler, ehliyet ruhsat lütfen. ${bindigin(s) ? MODELLER[bindigin(s).model].ad + ' arabanın lastiklerine ve frenine de bir bakalım.' : 'Araca da bir bakalım.'}`,
      sec: [['Dur, kontrol etsin', 0, (s, k) => { const a = bindigin(s); if (a && (a.durum.lastik < 45 || a.durum.fren < 45)) { kasa_(s, -Math.min(Math.max(0, s.para), k.x)); return `${a.durum.fren < 45 ? 'Frenin zayıf' : 'Lastiklerin kabak'}, bununla yola çıkılmaz. Ceza ${lira(k.x)}. Bir an önce yaptır.`; } itb(s, 2); return 'Her şey tamam, böyle bakımlı araba görmek güzel. İyi yolculuklar! İtibar +2'; }],
        ['Ara sokağa sap', 0, (s, k) => { if (k.z < .5) { kasa_(s, -Math.min(Math.max(0, s.para), k.x * 3)); itb(s, -2); return `Arkandan geldik! Kaçmanın cezası ${lira(k.x * 3)}. İtibar -2`; } return 'Kimse görmedi, ara sokaktan devam ettin. Bu sefer şanslıydın.'; }]] },
    kalmis: { ad: 'Yolda kalan aile', resim: 'aile', x: 1, yazi: k => `Aküsü bitti, çocuklar arabada bekliyor. Takviye yapar mısın? ${lira(k.x)} verebilirim.`,
      sec: [['Yap, para alma', 0, s => { itb(s, 4); return 'Allah senden razı olsun! Araba alacak herkese seni söyleyeceğiz. İtibar +4'; }], ['Yap, parayı al', 0, (s, k) => { kasa_(s, k.x); return 'Emeğinin karşılığı, buyur. Çok sağ ol.'; }]] },
    kelepir: { ad: 'Yol kenarında satılık', resim: 'genc', x: 0, olur: s => s.araclar.length < s.yer, kur: (s, k, g) => { const b = kis(s.para * .4, 90000, 1500000); let a = null; for (let i = 0; i < 60; i++) { const z = aracUret(g); if (!a || Math.abs(deger(z) - b) < Math.abs(deger(a) - b)) a = z; } k.arac = a; k.x = yuvar(deger(a) * ara(g, .88, 1.06)); },
      yazi: k => `Abi acil nakit lazım! ${k.arac.yil} model ${MODELLER[k.arac.model].ad}, ${k.arac.km.toLocaleString('tr-TR')} kilometrede. ${lira(k.x)} verirsen anahtar senin. Eksper bekleyemem.`,
      sec: [['Hemen al', k => k.x, (s, k) => { if (s.araclar.length >= s.yer) return 'Garajında yer yok, araba başkasına gitti.'; s.para -= k.x; yaz(s, 'alis', k.x); yaz(s, 'alinan', 1); arttir(s, 'al'); s.araclar.push({ ...k.arac, alis: k.x, gun: s.gun, fiyat: 0, durust: true }); return `Hayırlı olsun! ${MODELLER[k.arac.model].ad} garajında. Ekspertize sok, içinden ne çıkacak gör.`; }], ['Eksper görmeden almam', 0, () => 'Sen bilirsin abi, akşama kalmaz satarım.']] },
    yaris: { ad: 'Işıklarda kapışma', resim: 'ogrenci', x: 1.6, olur: s => s.araclar.length > 0, yazi: (k, s) => `${MODELLER[bindigin(s).model].ad} ha? Boş alanda kapışalım, ${lira(k.x)} benden! ${yarisSans(s) > .5 ? '(Senin araban daha güçlü görünüyor.)' : '(Onun arabası daha güçlü görünüyor.)'}`,
      sec: [['Kabul, kapışalım', k => k.x, (s, k) => { if (k.z < yarisSans(s)) { kasa_(s, k.x); return `Vay be, tozunu yuttum! Al ${lira(k.x)}, helal olsun.`; } kasa_(s, -k.x); return `Geçtim! ${lira(k.x)} bana kaldı. Motoru bir elden geçir istersen.`; }], ['Yolumuza bakalım', 0, () => 'Korktun mu? Neyse, görüşürüz.']] },
    simit: { ad: 'Simitçi tezgâhı', resim: 'usta', x: .25, yazi: k => `Taze simit var! Tezgâhı kapatıyorum, hepsini ${lira(k.x)} yeter, sanayiye dağıtırsın.`,
      sec: [['Hepsini al', k => k.x, (s, k) => { kasa_(s, -k.x); itb(s, 2); return 'Bütün sanayi çayın yanında simit yedi, seni konuşuyorlar. İtibar +2'; }], ['Tokum, sağ ol', 0, () => 'Afiyet olsun, yine beklerim.']] },
  };
  const yarisSans = s => { const a = bindigin(s); return a ? kis((['v8', 'spor'].includes(MODELLER[a.model].ses) ? .6 : MODELLER[a.model].ses === 'luks' ? .48 : .28) + (a.durum.motor - 70) / 250, .1, .8) : 0; };
  function yolUret(s, g) {
    const L = Object.keys(YOL).filter(t => t !== s.yolSon && (!YOL[t].olur || YOL[t].olur(s))), t = L[Math.floor(r(g) * L.length)];
    const k = { t, x: yuvar(yolBirim(s) * YOL[t].x), z: r(g) }; if (YOL[t].kur) YOL[t].kur(s, k, g); s.yolSon = t; return k;
  }
  function yolOlay(s) {
    const k = sehir(s).yol, T = k && YOL[k.t]; if (!T) return null;
    if (k.t === 'yaris' && !s.araclar.length) { s.sehir.yol = null; return null; } // arabasını satan yarışamaz
    return { t: k.t, ad: T.ad, resim: T.resim, arac: k.arac || null, yazi: T.yazi(k, s), sec: T.sec.map(([ad, u]) => { const f = u ? u(k) : 0; return { ad, ode: f, olur: s.para >= f }; }) };
  }
  function yolSec(s, i) { const g = yolOlay(s); if (!g || !g.sec[i] || !g.sec[i].olur) return null; const k = s.sehir.yol; s.sehir.yol = null; return YOL[k.t].sec[i][2](s, k); }

  // Çekici işi: haritada yolda kalan arabayı kasaya çekersin. Bir gidiş hakkı yer. Yıldız ücreti belirler, bazen sahibi arabayı satmak ister.
  const CEKICI = { sans: .45, yer: 4, oran: .002, pay: [.4, .6, .85, 1.1], teklif: .3 };
  function cekUret(s, g) {
    const b = kis(servet(s) * .25, 120000, 1800000); let a = null;
    for (let i = 0; i < 60; i++) { const z = aracUret(g); if (!a || Math.abs(deger(z) - b) < Math.abs(deger(a) - b)) a = z; }
    a.durum.motor = tam(g, 15, 35);
    return { yer: tam(g, 0, CEKICI.yer - 1), arac: a, ucret: yuvar(kis(servet(s) * CEKICI.oran, 4000, 40000) * ara(g, .85, 1.2)), satar: r(g) < CEKICI.teklif, oran: ara(g, .9, 1.02), hal: 0 };
  }
  // hal: 0 bekliyor, 1 yoldasın, 2 sahibi araba teklif ediyor, 3 bitti
  function cekGit(s) { const C = sehir(s), k = C.cek; if (!k || k.hal > 1) return null; if (!k.hal) { if (C.hak < 1) return null; C.hak--; k.hal = 1; } return k; }
  function cekBitir(s, yildiz) {
    const k = s.sehir && s.sehir.cek; if (!k || k.hal !== 1) return null;
    const y = kis(yildiz | 0, 0, 3), para = yuvar(k.ucret * CEKICI.pay[y]); s.para += para; yaz(s, 'kapi', para); if (y === 3) s.itibar = kis(s.itibar + 1, 0, 100);
    k.hal = k.satar && s.araclar.length < s.yer ? 2 : 3; k.fiyat = yuvar(deger(k.arac) * k.oran);
    return { yildiz: y, para, teklif: k.hal === 2 ? k.fiyat : 0 };
  }
  function cekAl(s, al) {
    const k = s.sehir && s.sehir.cek; if (!k || k.hal !== 2) return null; if (al && (s.para < k.fiyat || s.araclar.length >= s.yer)) return null;
    k.hal = 3; if (!al) return false;
    s.para -= k.fiyat; yaz(s, 'alis', k.fiyat); yaz(s, 'alinan', 1); arttir(s, 'al'); const a = { ...k.arac, alis: k.fiyat, gun: s.gun, fiyat: 0, durust: true }; s.araclar.push(a); return a;
  }

  // Mevsim: 8 günde bir değişir, sadece görünümü etkiler.
  // Uzun yol: şehre gidilir, yöreye özgü arabalar bulunur. Yol yakıt ve gün yer, o günün müşterisi kaçar. Kendi tohumu vardır.
  const TUR = { ara: 6, yakit: 3.2, oran: [0, .99, .84], sehir: {
    bursa: { ad: 'Bursa', km: 155, gece: 1, L: [0, 1, 2, 3], kmk: .6, b: 'Fabrika şehri. Az kullanılmış küçük arabalar ve sedanlar.' },
    izmir: { ad: 'İzmir', km: 480, gece: 1, L: [8, 13, 8, 0], b: 'Sahil şehri. Boncuk ve üstü açık arabalar.' },
    antalya: { ad: 'Antalya', km: 700, gece: 1, L: [4, 1, 13, 12], kmk: 1.4, d: 6, b: 'Kiralıktan çıkanlar. Çok yol yapmış ama bakımlı.' },
    konya: { ad: 'Konya', km: 710, gece: 1, L: [5, 7, 10], b: 'Ova şehri. Pikap, vagon ve çiftlik arabaları.' },
    ankara: { ad: 'Ankara', km: 450, gece: 1, L: [11, 3, 2, 3], d: 6, b: 'Başkent. Makamdan çıkma bakımlı sedanlar.' },
    samsun: { ad: 'Samsun', km: 735, gece: 1, L: [9, 10, 15], b: 'Liman şehri. Panelvan, dolmuş ve esnaf arabaları.' },
    trabzon: { ad: 'Trabzon', km: 1070, gece: 2, L: [4, 16, 5], b: 'Yayla yolları. Dört çeker ve ralli arabaları.' },
    antep: { ad: 'Gaziantep', km: 1150, gece: 2, L: [5, 9, 6, 3], b: 'Çarşı şehri. Pikap, panelvan ve spor arabalar.' },
    diyarbakir: { ad: 'Diyarbakır', km: 1370, gece: 2, L: [14, 7, 6], b: 'Surların dibi. Eski vagonlar, şansın varsa Boran V8.' },
    van: { ad: 'Van', km: 1640, gece: 2, L: [17, 8, 4, 14], b: 'Gölün kıyısı. Ambarlarda unutulmuş klasikler.' },
    hakkari: { ad: 'Hakkari', km: 1850, gece: 2, L: [4, 5, 9, 8], kmk: 1.2, d: 5, b: 'Yüksekova, Cilo dağlarının dibi. Dağ görmüş sağlam 4x4 ve pikaplar.' },
  } };
  // Haritası çizilmiş şehirler. s: satıcı semtleri, ozel: o şehre özgü yer (araçları ekspertizli), alici: getirdiğin arabaya tek teklif, is: küçük yöresel iş
  const IL = { oran: [.86, .94], sever: 1.03, kir: 20, is: .25, sehir: {
    ankara: { s: ['Bakanlıklar', 'Kızılay', 'Ankara Kalesi', 'Çankaya'],
      ozel: { ad: 'Ankara oto pazarı', b: 'Büyük pazar. Ekspertiz bedava, arabanın her şeyi belli.' },
      alici: { ad: 'Kızılay Meydanı', resim: 'zengin', isimler: ['Haluk Bey', 'Tarık Bey'], sever: [1, 3, 11], soz: 'Ankara’da sedan başkadır. Seninki tam bana göre.', diger: 'Sedan arıyordum ama bunu da alırım.' },
      is: {
        dosya: { ad: 'Yetişmesi gereken dosya', resim: 'hanim', hedef: 's0', yazi: k => `Bu dosya mesai bitmeden Bakanlıklar’a varmalı. Götürürsen ${lira(k.x)} veririm.`, evet: 'Götürürüm', son: 'Dosya tam vaktinde yetişti.' },
        gelin: { ad: 'Gelin arabası lazım', resim: 'aile', hedef: 's2', yazi: k => `Düğün arabamız bozuldu! Gelini kaleye bırakırsan zarfta ${lira(k.x)} var.`, evet: 'Süsleyin arabayı', son: 'Kornalarla kaleye çıktınız. Mutluluklar!' },
        ogrenci: { ad: 'Otobüsü kaçtı', resim: 'ogrenci', hedef: 'giris', yazi: k => `Terminale yetişmem lazım, taksi yok. Biriktirdiğim ${lira(k.x)} senin olsun.`, evet: 'Atla, gidiyoruz', son: 'Otobüsün kapısında indirdin, el salladı.' },
      } },
    hakkari: { s: ['Yüksekova Çarşısı', 'Cengiz Topel Caddesi', 'Esendere Yolu', 'Cilo Yaylası'],
      ozel: { ad: 'Yüksekova oto pazarı', b: 'Ovanın pazarı. Ekspertiz bedava, kusuru saklamazlar.' },
      alici: { ad: 'Nehil Sazlığı', resim: 'usta', isimler: ['Şivan Abi', 'Rojhat Usta'], sever: [4, 5], soz: 'Yayla yoluna böylesi lazım. Dağda beni yarı yolda bırakmaz.', diger: 'Dört çeker arıyordum ama misafirin arabası alınır.' },
      is: {
        gelin: { ad: 'Hatun düğüne geç kaldı', resim: 'hanim', hedef: 's0', yazi: k => `Düğün çarşıda başladı, ben hâlâ buradayım! Yetiştirirsen ${lira(k.x)} senin.`, evet: 'Atla hatun', son: 'Halay başlamadan yetiştiniz. Seni de halaya aldılar!' },
        peynir: { ad: 'Otlu peynir yolcusu', resim: 'usta', hedef: 'giris', yazi: k => `Yayladan otlu peynir getirdim, otobüse yetişecek. Götürene ${lira(k.x)} var.`, evet: 'Yükle gelsin', son: 'Peynir otobüse bindi, bir teker de sana kaldı.' },
        misafir: { ad: 'Cilo’yu görecek', resim: 'ogrenci', hedef: 's3', yazi: k => `Cilo buzullarını görmeye geldim, dolmuş kalkmıyor. ${lira(k.x)} versem çıkarır mısın?`, evet: 'Çıkalım yaylaya', son: 'Buzulu görünce dili tutuldu. Yaylada çay içtiniz.' },
      } },
    bursa: { s: ['Otomobil Fabrikası', 'Cumalıkızık', 'Kapalıçarşı', 'Çekirge'],
      ozel: { ad: 'Bursa oto pazarı', b: 'Fabrika şehrinin pazarı. Ekspertiz bedava.' },
      alici: { ad: 'Yeşil Türbe', resim: 'aile', isimler: ['Nihat Bey', 'Sevim Hanım'], sever: [0, 1, 2], soz: 'Şehir içine küçük araba lazımdı. Tam aradığım.', diger: 'Küçük araba arıyordum ama bunu da alırım.' },
      is: {
        ipek: { ad: 'İpek siparişi', resim: 'hanim', hedef: 's2', yazi: k => `Bu ipekler çarşıya açılıştan önce varmalı. Götürürsen ${lira(k.x)} veririm.`, evet: 'Götürürüm', son: 'İpekler tezgâha vaktinde dizildi.' },
        iskender: { ad: 'Paket soğumasın', resim: 'genc', hedef: 's0', yazi: k => `Fabrikaya kırk porsiyon iskender var, soğursa yandım! ${lira(k.x)} veririm.`, evet: 'Ver paketi', son: 'Tereyağı hâlâ cızırdıyordu. Afiyet olsun!' },
        kayak: { ad: 'Teleferiğe yetişecek', resim: 'ogrenci', hedef: 'giris', yazi: k => `Uludağ bitti, şimdi otobüsüm kalkıyor! Biriktirdiğim ${lira(k.x)} senin.`, evet: 'Atla, gidiyoruz', son: 'Kayaklarla beraber son anda bindi.' },
      } },
    izmir: { s: ['Kordon', 'Kemeraltı', 'Kadifekale', 'Urla Bağları'],
      ozel: { ad: 'İzmir oto pazarı', b: 'Sahil pazarı. Ekspertiz bedava.' },
      alici: { ad: 'Konak Meydanı', resim: 'hanim', isimler: ['Deniz Hanım', 'Ege Hanım'], sever: [8, 13], soz: 'Kordon’da bununla gezilir işte!', diger: 'Üstü açık bir şey arıyordum ama bunu da severim.' },
      is: {
        boyoz: { ad: 'Boyoz bekleyenler', resim: 'usta', hedef: 's0', yazi: k => `Kordon’da kahvaltı başladı, boyozlar hâlâ burada! Götürene ${lira(k.x)}.`, evet: 'Ver tepsiyi', son: 'Boyozlar sıcak sıcak yetişti.' },
        gelin: { ad: 'Gelin arabası lazım', resim: 'aile', hedef: 'alici', yazi: k => `Nikâh Konak’ta, arabamız çalışmıyor! Zarfta ${lira(k.x)} var.`, evet: 'Süsleyin arabayı', son: 'Saat Kulesi önünde kornalarla indiler.' },
        yelken: { ad: 'Yarışa geç kaldı', resim: 'ogrenci', hedef: 'giris', yazi: k => `Yelken takımının otobüsü kalkıyor! ${lira(k.x)} versem yetişir miyiz?`, evet: 'Atla, gidiyoruz', son: 'Takım alkışlarla karşıladı.' },
      } },
    antalya: { s: ['Lara Otelleri', 'Kaleiçi', 'Havalimanı', 'Konyaaltı'],
      ozel: { ad: 'Antalya oto pazarı', b: 'Kiralıktan çıkanlar burada. Ekspertiz bedava.' },
      alici: { ad: 'Kaleiçi Marina', resim: 'zengin', isimler: ['Kaptan Cem', 'Sinan Bey'], sever: [13, 12, 4], soz: 'Tekneden inince buna binilir. Beğendim.', diger: 'Üstü açık arıyordum ama yazlığa bu da olur.' },
      is: {
        ucak: { ad: 'Uçağı kalkıyor', resim: 'aile', hedef: 's2', yazi: k => `Tatil bitti, uçağımız kalkıyor, taksi yok! ${lira(k.x)} veririz.`, evet: 'Bavulları yükle', son: 'Kapı kapanmadan bindiler, camdan el salladılar.' },
        portakal: { ad: 'Portakallar otele', resim: 'usta', hedef: 's0', yazi: k => `Otel taze portakal bekliyor, kamyonet bozuldu. Götürene ${lira(k.x)} var.`, evet: 'Yükle gelsin', son: 'Portakallar mutfağa tam vaktinde girdi.' },
        dalis: { ad: 'Tekneyi kaçıracak', resim: 'ogrenci', hedef: 'alici', yazi: k => `Dalış teknesi marinadan kalkıyor! ${lira(k.x)} versem yetiştirir misin?`, evet: 'Atla, gidiyoruz', son: 'Tekne halatı çözerken atladı.' },
      } },
    konya: { s: ['Ova Çiftliği', 'Bedesten', 'Alaaddin Tepesi', 'Buğday Pazarı'],
      ozel: { ad: 'Konya oto pazarı', b: 'Ovanın büyük pazarı. Ekspertiz bedava.' },
      alici: { ad: 'Mevlana Meydanı', resim: 'usta', isimler: ['Hacı Veli', 'Rıza Emmi'], sever: [5, 7, 10], soz: 'Tarlaya da gider çarşıya da. Helalinden alırım.', diger: 'Pikap bakıyordum ama bunun da yeri var.' },
      is: {
        ekmek: { ad: 'Etliekmek yolda', resim: 'genc', hedef: 's3', yazi: k => `Buğday Pazarı’na etliekmek gidecek, fırın bekletmez. ${lira(k.x)} var.`, evet: 'Ver paketi', son: 'Etliekmek çıtır çıtır yetişti.' },
        parca: { ad: 'Traktör yolda kaldı', resim: 'usta', hedef: 's0', yazi: k => `Traktörün parçası bende, tarla bekliyor. Çiftliğe atarsan ${lira(k.x)} veririm.`, evet: 'Yükle gidelim', son: 'Traktör çalıştı, tarla kurtuldu.' },
        misafir: { ad: 'Törene yetişecek', resim: 'aile', hedef: 'alici', yazi: k => `Sema töreni başlıyor, yolu bilmiyoruz. ${lira(k.x)} versek götürür müsün?`, evet: 'Buyurun, gidelim', son: 'Tören başlarken kapıdaydınız.' },
      } },
    samsun: { s: ['Liman', 'Cumhuriyet Meydanı', 'Sanayi Sitesi', 'Bafra Ovası'],
      ozel: { ad: 'Samsun oto pazarı', b: 'Esnaf arabalarının pazarı. Ekspertiz bedava.' },
      alici: { ad: 'Bandırma Vapuru', resim: 'aile', isimler: ['Temel Abi', 'İdris Bey'], sever: [9, 10, 15], soz: 'Limana yük taşırım, bu tam bana göre.', diger: 'Panelvan lazımdı ama bu da iş görür.' },
      is: {
        balik: { ad: 'Hamsiler bekliyor', resim: 'usta', hedef: 's1', yazi: k => `Hamsi yeni çıktı, meydandaki lokanta bekliyor. Götürene ${lira(k.x)} var.`, evet: 'Yükle buzuyla', son: 'Hamsi tavaya canlı canlı girdi.' },
        evrak: { ad: 'Gemi kalkıyor', resim: 'hanim', hedef: 's0', yazi: k => `Bu evrak limana varmazsa gemi kalkamaz! ${lira(k.x)} veririm.`, evet: 'Hemen giderim', son: 'Kaptan düdüğü sana çaldı.' },
        pide: { ad: 'Bafra pidesi', resim: 'genc', hedef: 'giris', yazi: k => `Şoförler otogarda pide bekliyor. Soğutmadan götürürsen ${lira(k.x)}.`, evet: 'Ver paketi', son: 'Pideler bitti, otobüsler kalktı.' },
      } },
    trabzon: { s: ['Meydan Parkı', 'Faroz Limanı', 'Yayla Yolu', 'Uzungöl'],
      ozel: { ad: 'Trabzon oto pazarı', b: 'Yokuş görmüş arabalar. Ekspertiz bedava.' },
      alici: { ad: 'Sümela Yolu', resim: 'genc', isimler: ['Dursun', 'Fadime'], sever: [4, 16, 5], soz: 'Uy, bu bizim yokuşları uçarak çıkar!', diger: 'Dört çeker arayidum ama bunu da alurum.' },
      is: {
        cay: { ad: 'Çay çuvalları', resim: 'usta', hedef: 's1', yazi: k => `Çay limana inecek, kamyon yokuşta kaldı. Götürene ${lira(k.x)} var.`, evet: 'Yükle çuvalları', son: 'Çaylar gemiye yetişti, sana da demlediler.' },
        kemence: { ad: 'Kemençeci gecikti', resim: 'genc', hedef: 's2', yazi: k => `Yayla şenliği beni bekliyor, kemençe bende! ${lira(k.x)} veririm.`, evet: 'Atla, gidiyoruz', son: 'Sen inmeden horon başladı.' },
        mac: { ad: 'Maça yetişecek', resim: 'ogrenci', hedef: 's0', yazi: k => `Takım otobüsü meydandan kalkıyor! ${lira(k.x)} versem yetişir miyiz?`, evet: 'Atla, gidiyoruz', son: 'Tezahüratla karşıladılar.' },
      } },
    antep: { s: ['Bakırcılar Çarşısı', 'Bey Mahallesi', 'Küsget Sanayi', 'Fıstık Bahçeleri'],
      ozel: { ad: 'Antep oto pazarı', b: 'Çarşı esnafının pazarı. Ekspertiz bedava.' },
      alici: { ad: 'Zeugma Müzesi', resim: 'zengin', isimler: ['Mahmut Bey', 'Nuri Usta'], sever: [5, 6, 9], soz: 'Bu araba baklava gibi, tam kıvamında!', diger: 'Pikap bakıyordum ama bunu da geri çevirmem.' },
      is: {
        baklava: { ad: 'Baklava tepsileri', resim: 'usta', hedef: 'giris', yazi: k => `Bu tepsiler otobüsle İstanbul’a gidecek. Sallamadan götürürsen ${lira(k.x)}.`, evet: 'Yavaş giderim', son: 'Tek dilim bile kaymadı. Bir tepsi de senin!' },
        fistik: { ad: 'Hasat zamanı', resim: 'aile', hedef: 's0', yazi: k => `Fıstık çarşıya inecek, pikap çalışmadı. Götürene ${lira(k.x)} var.`, evet: 'Yükle çuvalları', son: 'Fıstıklar tezgâha serildi, avucunu doldurdular.' },
        bakir: { ad: 'Düğün kazanı', resim: 'hanim', hedef: 's1', yazi: k => `Bakır kazan Bey Mahallesi’ne varmazsa düğün aç kalır! ${lira(k.x)} veririm.`, evet: 'Ver kazanı', son: 'Yuvarlama kaynadı, düğün doydu.' },
      } },
    diyarbakir: { s: ['Suriçi', 'Ofis', 'Eski Garajlar', 'Hevsel Bahçeleri'],
      ozel: { ad: 'Diyarbakır oto pazarı', b: 'Eski arabaların yatağı. Ekspertiz bedava.' },
      alici: { ad: 'Hasan Paşa Hanı', resim: 'zengin', isimler: ['Azad Bey', 'Mazlum Abi'], sever: [14, 7, 6], soz: 'Motorun sesini duydum, içim gitti. Alıyorum.', diger: 'Eski Boran arıyordum ama bu da yakışıklı.' },
      is: {
        karpuz: { ad: 'Dev karpuz', resim: 'usta', hedef: 's1', yazi: k => `Bu karpuz elli kilo, yarışma Ofis’te! Düşürmeden götürene ${lira(k.x)}.`, evet: 'Kucağına al, gidelim', son: 'Birinci oldu! İlk dilim senindi.' },
        dengbej: { ad: 'Dengbêj gecikti', resim: 'aile', hedef: 'alici', yazi: k => `Dengbêj handa bekleniyor, arabası bozuldu. ${lira(k.x)} veririz.`, evet: 'Buyursun binsin', son: 'Yol boyu söyledi, yol kısaldı.' },
        ciger: { ad: 'Ciğer sabahı', resim: 'genc', hedef: 'giris', yazi: k => `Şoförler otogarda ciğer bekliyor. Soğumadan götürürsen ${lira(k.x)}.`, evet: 'Ver paketi', son: 'Ciğer bitti, hepsi dua etti.' },
      } },
    van: { s: ['Göl İskelesi', 'Cumhuriyet Caddesi', 'Van Kalesi', 'Eski Ambarlar'],
      ozel: { ad: 'Van oto pazarı', b: 'Ambardan çıkanlar burada. Ekspertiz bedava.' },
      alici: { ad: 'Akdamar İskelesi', resim: 'koleksiyoncu', isimler: ['Aram Bey', 'Cihan Bey'], sever: [17, 8, 14], soz: 'Yıllardır böylesini arıyordum. Gözüm gibi bakarım.', diger: 'Klasik arıyordum ama bunu da garaja koyarım.' },
      is: {
        kedi: { ad: 'Van kedisi kayıp', resim: 'hanim', hedef: 's1', yazi: k => `Kedim bulundu, meydanda bekliyormuş! Götürürsen ${lira(k.x)} veririm.`, evet: 'Hemen gidelim', son: 'Bir gözü mavi, bir gözü yeşil. Kucağına atladı.' },
        kahvalti: { ad: 'Kahvaltı sofrası', resim: 'usta', hedef: 's0', yazi: k => `İskelede kırk kişi kahvaltı bekliyor, kaymak bende! ${lira(k.x)} var.`, evet: 'Ver tepsiyi', son: 'Sofra kuruldu, sana da bal kaymak ayırdılar.' },
        tren: { ad: 'Treni bekliyor', resim: 'ogrenci', hedef: 'giris', yazi: k => `Trenden indim, otobüse aktarma yapacağım. ${lira(k.x)} versem yetişir miyim?`, evet: 'Atla, gidiyoruz', son: 'Kapı kapanırken bindi.' },
      } },
  } };
  const yuzlu = x => Math.round(x / 100) * 100, turYakit = k => yuzlu(TUR.sehir[k].km * 2 * TUR.yakit);
  const geziIlan = s => s.tr && s.tr.gezi ? s.tr.gezi.ilan : [], geziSil = (s, id) => { if (s.tr && s.tr.gezi) s.tr.gezi.ilan = s.tr.gezi.ilan.filter(x => x.id !== id); };
  // hr: haritası oyuncuya tanıtılmış şehirler. Harita sonradan geldiyse o şehrin beklemesi bir kez silinir, yarım kalmış yolculuk da yeni haritaya geçer
  const tur = s => {
    const T = s.tr ??= { tohum: (s.tohum ^ 0x7e1b2d05) | 0, gezi: null, son: {}, hr: Object.keys(IL.sehir) }, G = T.gezi;
    if (!Array.isArray(T.damga)) T.damga = Object.keys(T.son).filter(k => TUR.sehir[k]);
    if (!Array.isArray(T.hr)) T.hr = [];
    for (const k of Object.keys(IL.sehir)) if (!T.hr.includes(k)) { T.hr.push(k); delete T.son[k]; }
    if (G && IL.sehir[G.k] && !G.il && G.hal !== 2) { const g = { ...s, tohum: T.tohum }; G.oto ??= s.araclar[0] ? s.araclar[0].id : 0; ilKur(s, g, G, [...G.ilan, ...Array(3 - Math.min(3, G.ilan.length)).fill(null), G.yedek]); T.tohum = g.tohum; s.sonId = g.sonId; }
    return T;
  };
  const turBekle = (s, k) => { const g = tur(s).son[k]; return g === undefined ? 0 : Math.max(0, g + TUR.ara - s.gun); };
  function turIlan(s, g, k, sinir) {
    const Y = TUR.sehir[k]; let a = null;
    // Önce model seçilir ki yörenin az bulunanı da çıksın, bütçeyi aşarsa başkasına bakılır
    for (let i = 0; i < 6 && (!a || deger(a) > sinir); i++) { const m = sec(g, Y.L); for (let n = 0; n < 500; n++) { const z = aracUret(g); if (z.model !== m) continue; if (!a || deger(z) < deger(a)) a = z; break; } }
    while (!a) { const z = aracUret(g); if (Y.L.includes(z.model)) a = z; }
    if (Y.kmk) a.km = Math.round(a.km * Y.kmk / 1000) * 1000;
    if (Y.d) for (const x of Object.keys(a.durum)) a.durum[x] = kis(a.durum[x] + Y.d, 15, 98);
    const n = ilanYaz(g, a); for (const x of ['karsi', 'taban']) n.pz[x] = yuvar(n.pz[x] * TUR.oran[Y.gece]); n.istenen = n.pz.karsi; return n;
  }
  const TUROLAY = {
    radar: { ad: 'Radar var', resim: 'y-polis', yazi: () => 'Karşıdan gelenler selektör yapıyor, ileride radar var. Geç kalırsan pazarın iyisi gider.',
      sec: [['Yavaşla', 0, () => 'Sakin sakin geçtin. Memur selam verdi.'],
        ['Bas geç', 0, (s, k) => { if (k.z < .5) { const c = Math.min(Math.max(0, s.para), k.x * 2); kasa_(s, -c); return `Yakalandın! Hız cezası ${lira(c)}.`; } const T = s.tr.gezi; if (T.yedek) { T.ilan.push(T.yedek); T.yedek = null; } return 'Kimse görmedi, erken varıyorsun. Bir araba fazla göreceksin.'; }]] },
    benzin: { ad: 'Benzin ışığı yandı', resim: 'genc', yazi: k => `Buradan sonra uzun süre benzinlik yok abi. Fulleyeyim mi? ${lira(k.y)} tutar.`,
      sec: [['Fulle', k => k.y, (s, k) => { kasa_(s, -k.y); return 'Depo doldu, camları da sildim. Yolun açık olsun!'; }],
        ['Yeter bu', 0, (s, k) => { if (k.z < .5) { const c = Math.min(Math.max(0, s.para), k.y * 3); kasa_(s, -c); return `Dağ başında kaldın! Bidonla benzin getirttin, ${lira(c)} gitti.`; } return 'İğne dipte ama yetti. Bu sefer şanslıydın.'; }]] },
    mola: { ad: 'Dinlenme tesisi', resim: 'usta', yazi: k => `Gel hemşerim, çaylar benden, çorba ${lira(300)}. O şehrin satıcılarını iyi tanırım.`,
      sec: [['Otur, çorba iç', () => 300, s => { kasa_(s, -300); const i = s.tr.gezi.ilan[0]; if (i) i.arac.bakildi = true; return i ? `${MODELLER[i.arac.model].ad} satan ${i.isim} var, arabanın her şeyini anlattı. Ekspertize gerek kalmadı.` : 'Çorba güzeldi, dinlendin.'; }], ['Durma, devam et', 0, () => 'Kornaya bastın, geçtin.']] },
  };
  const turEngel = (s, k) => { const T = tur(s); return T.gezi ? 'yolda' : turBekle(s, k) ? 'bekle' : s.araclar.length >= s.yer ? 'yer' : s.para < turYakit(k) ? 'para' : ''; };
  function ilKur(s, g, G, L) {
    const Q = IL.sehir[G.k];
    const y = [0, 1, 2, 3], n = Math.floor(r(g) * 4); L.forEach((i, j) => { if (i) i.yr = 's' + y[(j + n) % 4]; });
    for (const j of [0, 1]) { const i = turIlan(s, g, G.k, j ? Math.max(420000, servet(s) * 1.1) : Math.max(110000, s.para * .85)); i.yr = 'ozel'; i.arac.bakildi = true; G.ilan.push(i); }
    G.il = { alici: { isim: sec(g, Q.alici.isimler), oran: ara(g, ...IL.oran), hal: 0 }, is: { t: sec(g, Object.keys(Q.is)), x: yuvar(yolBirim(s) * IL.is), hal: 0 }, git: [] };
  }
  // Gezilen şehrin damgası: yalnız hatıra, para vermez. Yeni vurulduysa kaçıncı olduğunu söyler
  function damgaBas(s) { const T = tur(s), k = T.gezi && T.gezi.k; if (!k || T.damga.includes(k)) return 0; return T.damga.push(k); }
  function turGit(s, k, oto) {
    if (!TUR.sehir[k] || turEngel(s, k)) return null;
    const T = tur(s), Y = TUR.sehir[k], f = turYakit(k), g = { ...s, tohum: T.tohum }; s.para -= f; yaz(s, 'masraf', f);
    const L = [0, 1, 2, 3].map(i => turIlan(s, g, k, i % 2 ? Math.max(420000, servet(s) * 1.1) : Math.max(110000, s.para * .85)));
    const O_ = Object.keys(TUROLAY), olay = []; while (olay.length < Y.gece) olay.push({ t: O_.splice(Math.floor(r(g) * O_.length), 1)[0], x: yuvar(yolBirim(s)), y: Math.max(500, yuzlu(f * .4)), z: r(g) });
    const Q = IL.sehir[k], A = s.araclar.find(a => a.id === oto) || s.araclar[0], G = { k, olay, ilan: L.slice(0, 3), yedek: L[3], hal: 0, oto: A ? A.id : 0 };
    if (Q) ilKur(s, g, G, L);
    T.tohum = g.tohum; s.sonId = g.sonId; return T.gezi = G;
  }
  // Şehrin içinde: getirdiğin arabaya teklif ve yöresel iş. hal 0 bekliyor, 1 kabul edildi (araba hedefe gidiyor), 2 bitti
  const ilGezi = s => s.tr && s.tr.gezi && s.tr.gezi.il ? s.tr.gezi : null, binek = s => { const T = s.tr && s.tr.gezi; return T && s.araclar.find(a => a.id === T.oto) || s.araclar[0]; };
  function ilTeklif(s) {
    const T = ilGezi(s), a = T && !T.il.alici.hal && s.araclar.find(x => x.id === T.oto); if (!a) return null;
    const A = IL.sehir[T.k].alici, sever = A.sever.includes(a.model); return { id: a.id, isim: T.il.alici.isim, sever, kirli: a.kir > IL.kir, teklif: yuvar(deger(a) * T.il.alici.oran * (sever ? IL.sever : 1)) };
  }
  function ilSat(s) { const t = ilTeklif(s), d = t && !t.kirli ? tekTeklif(s, t) : null; if (d) s.tr.gezi.il.alici.hal = 1; return d; }
  function ilIs(s) {
    const T = ilGezi(s), k = T && T.il.is, I = k && !k.hal && IL.sehir[T.k].is[k.t]; if (!I) return null;
    return { t: k.t, ad: I.ad, resim: I.resim, arac: null, yazi: I.yazi(k), sec: [{ ad: I.evet, ode: 0, olur: true }, { ad: 'Vaktim yok', ode: 0, olur: true }] };
  }
  function ilIsSec(s, i) { const g = ilIs(s); if (!g || !g.sec[i]) return null; const k = s.tr.gezi.il.is; k.hal = i ? 2 : 1; return i ? 'Canın sağ olsun, başkasına sorarım.' : 'Allah razı olsun! Hemen yola çıkalım.'; }
  function ilIsBitir(s) { const T = ilGezi(s), k = T && T.il.is; if (!k || k.hal !== 1) return null; k.hal = 2; kasa_(s, k.x); return { para: k.x, yazi: IL.sehir[T.k].is[k.t].son }; }
  function turOlay(s) {
    const k = s.tr && s.tr.gezi && s.tr.gezi.olay[0], T = k && TUROLAY[k.t]; if (!T) return null;
    return { t: k.t, ad: T.ad, resim: T.resim, arac: null, yazi: T.yazi(k), sec: T.sec.map(([ad, u]) => { const f = u ? u(k) : 0; return { ad, ode: f, olur: s.para >= f }; }) };
  }
  function turSec(s, i) { const g = turOlay(s); if (!g || !g.sec[i] || !g.sec[i].olur) return null; const k = s.tr.gezi.olay.shift(); return TUROLAY[k.t].sec[i][2](s, k); }
  // Şehirden dönüş: yolda geçen geceler tek raporda toplanır
  function turDon(s) {
    const T = s.tr && s.tr.gezi; if (!T) return gunBitir(s);
    let top = null; damgaBas(s); s.tr.gezi = null; s.tr.son[T.k] = s.gun;
    for (let i = 0; i < TUR.sehir[T.k].gece && !s.bitti; i++) { gunBitir(s); if (top) for (const [k, v] of Object.entries(top)) if (k === 'olay') s.dun.olay = v.concat(s.dun.olay); else if (k !== 'gun' && typeof v === 'number') s.dun[k] = (s.dun[k] || 0) + v; top = s.dun; }
    return s.dun.olay;
  }

  // Kayıt yedeği: metin olarak kopyalanır. Eksik ya da değişmiş kod açılmaz (sağlama toplamı).
  const toplam_ = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  function kayitSaglam(s) {
    const sayi = x => typeof x === 'number' && isFinite(x), temiz = x => typeof x === 'string' ? !/[<>&"]/.test(x) : !x || typeof x !== 'object' || Object.entries(x).every(([k, v]) => temiz(k) && temiz(v));
    return !!s && s.surum === 1 && s.gorev !== undefined && sayi(s.para) && sayi(s.gun) && s.gun >= 1 && sayi(s.itibar) && sayi(s.yer) && Array.isArray(s.araclar) && Array.isArray(s.musteriler) && s.araclar.every(a => a && MODELLER[a.model] && a.durum) && temiz(s);
  }
  function yedekYap(s) { const t = JSON.stringify(s).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')), b = btoa(t); return `SANAYI1.${toplam_(b)}.${b}`; }
  function yedekAc(kod) {
    const p = String(kod).replace(/\s+/g, '').split('.');
    if (p.length !== 3 || p[0] !== 'SANAYI1' || toplam_(p[2]) !== p[1]) return null;
    try { const s = JSON.parse(atob(p[2])); return kayitSaglam(s) ? s : null; } catch { return null; }
  }
  const MEVSIMLER = ['Sonbahar', 'Kış', 'İlkbahar', 'Yaz'], mevsim = s => Math.floor((s.gun - 1) / 8) % 4;
  // Mevsimin satışa etkisi: [kasa: müşteri şansı]. Artılar eksileri dengeler, servet değişmez.
  const TALEP = [
    { yazi: 'Okullar açıldı, sedan ve vagon aranıyor. Üstü açıklara bakan az.', kasa: { sedan: .12, vagon: .12, minik: -.08, cabrio: -.1, spor: -.08, super: -.08 } },
    { yazi: 'Kış geldi, arazi aracı ve pikap aranıyor. Spor arabalar bekliyor.', kasa: { suv: .14, lukssuv: .14, pikap: .12, ralli: .1, super: -.1, kanat: -.06, spor: -.1, cabrio: -.12, minik: -.08, kasli: -.06, hatch: -.03 } },
    { yazi: 'İşler açıldı, ticari araçlar aranıyor. Klasiklerin de tam zamanı.', kasa: { panelvan: .12, hafif: .12, dolmus: .1, kanat: .06, ralli: -.05, minik: .1, vagon: .05, suv: -.08, lukssuv: -.08, sedan: -.04 } },
    { yazi: 'Tatil zamanı, üstü açık, spor ve küçük arabalar aranıyor. Ticariler bekliyor.', kasa: { cabrio: .14, spor: .14, super: .14, kasli: .1, dolmus: -.08, hatch: .06, panelvan: -.1, hafif: -.1, pikap: -.06, sedan: -.05 } },
  ], talep = (s, a) => TALEP[mevsim(s)].kasa[MODELLER[a.model].kasa] || 0;

  // Unutulmuş araba: şehirde bir köşede durur, haritada bulunca sahibi çıkar. Yol hakkı yemez, birkaç gün içinde kaybolur.
  const GIZLI = { sans: .16, yer: 8, gun: 5, oran: [.86, .97] };
  function gizliSabah(s, g) {
    if (s.gizli && s.gun >= s.gizli.son) s.gizli = null;
    if (s.gizli || s.gun < 3 || r(g) >= GIZLI.sans) return;
    const b = kis(servet(s) * .22, 90000, 1500000); let a = null;
    for (let i = 0; i < 90; i++) { const z = aracUret(g), k = MODELLER[z.model].yillar ? .6 : 1; if (!a || Math.abs(deger(z) - b) * k < Math.abs(deger(a) - b) * (MODELLER[a.model].yillar ? .6 : 1)) a = z; }
    a.kir = 100; a.durum.motor = Math.min(a.durum.motor, tam(g, 20, 45)); a.durum.lastik = Math.min(a.durum.lastik, tam(g, 15, 35)); a.modif = {};
    s.gizli = { yer: tam(g, 0, GIZLI.yer - 1), arac: a, fiyat: yuvar(deger(a) * ara(g, ...GIZLI.oran)), son: s.gun + GIZLI.gun, isim: sec(g, ['Hüsnü Amca', 'Muazzez Hanım', 'Rasim Usta', 'Fadime Hanım']), belli: false };
  }
  function gizliAl(s, al) {
    const k = s.gizli; if (!k) return null; if (!al) { s.gizli = null; return false; }
    if (s.para < k.fiyat || s.araclar.length >= s.yer) return null;
    s.para -= k.fiyat; yaz(s, 'alis', k.fiyat); yaz(s, 'alinan', 1); arttir(s, 'al'); const a = { ...k.arac, alis: k.fiyat, gun: s.gun, fiyat: 0, durust: true }; s.araclar.push(a); s.gizli = null; return a;
  }

  // Teslimat: satılan araba bazen eve istenir. Bir gidiş hakkı yer, yıldız bahşişi belirler. İki günde götürülmezse müşteri kendi alır.
  const TESLIMAT = { sans: .3, yer: 5, oran: .0022, pay: [.2, .5, .85, 1.15], gun: 2 };
  function teslimatIste(s, a, isim) {
    if (s.gun < 3 || s.teslimat) return;
    const C = sehir(s); sehirde(s, g => { if (r(g) < TESLIMAT.sans) s.teslimat = { arac: { model: a.model, boya: a.boya, kir: 0, modif: a.modif || {}, durum: a.durum }, yer: tam(g, 0, TESLIMAT.yer - 1), ucret: yuvar(kis(servet(s) * TESLIMAT.oran, 4000, 40000) * ara(g, .85, 1.2)), son: s.gun + TESLIMAT.gun, isim, hal: 0, z: r(g) }; }); return C;
  }
  function teslimatSabah(s) { if (s.teslimat && s.gun >= s.teslimat.son) s.teslimat = null; }
  function teslimatGit(s) { const k = s.teslimat, C = sehir(s); if (!k) return null; if (!k.hal) { if (C.hak < 1) return null; C.hak--; k.hal = 1; } return k; }
  function teslimatBitir(s, yildiz) {
    const k = s.teslimat; if (!k || k.hal !== 1) return null;
    const y = kis(yildiz | 0, 0, 3), para = yuvar(k.ucret * TESLIMAT.pay[y]); kasa_(s, para); itb(s, y === 3 ? 2 : y ? 1 : 0); s.teslimat = null; return { yildiz: y, para };
  }

  // Rakip galeriler: ligdeki beş rakibin dükkânı. Her biri kendi tarzında iki araba satar.
  const RAKIPTARZ = [
    { ad: 'Ucuz ve yorgun arabalar', soz: 'Hoş geldin komşu. Çayını iç, arabalara bak.', uy: a => deger(a) < 500000 },
    { ad: 'Aile arabaları', soz: 'Hepsi tek elden, bakımlı. Pazarlık yaparız.', uy: a => ['hatch', 'sedan', 'suv', 'vagon'].includes(MODELLER[a.model].kasa) && a.durum.motor > 60 },
    { ad: 'Hızlı ve güçlü arabalar', soz: 'Gaza basmayı seviyorsan doğru yerdesin.', uy: a => ['spor', 'pikap', 'suv', 'ralli', 'super'].includes(MODELLER[a.model].kasa) },
    { ad: 'Lüks arabalar', soz: 'Buyurun efendim. Ayakkabınızı silin lütfen.', uy: a => MODELLER[a.model].sifir >= 2000000 },
    { ad: 'Klasik arabalar', soz: 'Bunların her birinin bir hikâyesi var.', uy: a => !!MODELLER[a.model].yillar },
  ];
  // Rakip esnaftır, ucuza vermez. Malı 4 günde bir yenilenir.
  const RAKIPTE = { taban: [.94, 1.02], ara: 4 };
  const rakipBekle = (s, i) => { const g = s.rakipte && s.rakipte[i]; return g && !sehir(s).gezilen.includes('r' + i) ? Math.max(0, g + RAKIPTE.ara - s.gun) : 0; };
  function rakipIlan(s, g, i) {
    const b = Math.max(420000, servet(s) * 1.2);
    return [0, 1].map(() => { let n = null; for (let k = 0; k < 40; k++) { const z = ilanUret(g, 1e12); if (!RAKIPTARZ[i].uy(z.arac)) continue; if (!n || deger(z.arac) < deger(n.arac)) n = z; if (deger(z.arac) <= b) { n = z; break; } } if (!n) n = ilanUret(g, b); const v = deger(n.arac); n.beyan = beyanYaz(n.arac, true); n.pz.karsi = n.istenen = yuvar(v * ara(g, 1.06, 1.14)); n.pz.taban = Math.min(n.pz.karsi, yuvar(v * ara(g, ...RAKIPTE.taban))); n.arac.kir = 0; n.rk = i; return n; });
  }

  // Benzinlik: yol hakkı yemez. Depo günde bir kez bir gidiş daha verir, tünel bütün arabaları yıkar, pompacı unutulmuş arabanın yerini söyler.
  const BENZIN = { tunel: 1.5 };
  const depoFiyat = s => yuvar(kis(servet(s) * .004, 2500, 90000)), kirliler = s => s.araclar.filter(a => a.kir > 0), tunelFiyat = s => yuvar(kirliler(s).length * YIKAMA * BENZIN.tunel), duyFiyat = s => yuvar(kis(servet(s) * .001, 1000, 15000));
  function depoDoldur(s) { const C = sehir(s), f = depoFiyat(s); if (C.depo || s.para < f) return false; s.para -= f; yaz(s, 'masraf', f); C.depo = true; C.hak++; return true; }
  function tunel(s) { const L = kirliler(s), f = tunelFiyat(s); if (!L.length || s.para < f) return 0; s.para -= f; yaz(s, 'masraf', f); for (const a of L) { a.kir = 0; a.masraf = (a.masraf || 0) + Math.round(f / L.length); } return L.length; }
  function duy(s) { const C = sehir(s), f = duyFiyat(s); if (C.duy || s.para < f || !s.gizli || s.gizli.belli) return false; s.para -= f; yaz(s, 'masraf', f); C.duy = true; s.gizli.belli = true; return true; }

  // Parça çarşısı: bir gidişte en çok 3 iş, atölyeden ucuz.
  const CARSI = { is: 3, oran: .8 };
  const carsiIsler = a => ['motor', 'fren'].filter(t => gerekli(a, t)).concat(a.durum.lastik < 88 ? ['lastik'] : []);
  const carsiFiyat = (a, t) => Math.max(500, yuvar((t === 'lastik' ? lastikFiyat(a, 'sifir') : tamirFiyat(a, t)) * CARSI.oran));
  function carsiTak(s, id, t) {
    const C = sehir(s).carsi, a = s.araclar.find(x => x.id === id); if (!C || C.kalan < 1 || !a || !carsiIsler(a).includes(t) || !ode(s, a, carsiFiyat(a, t))) return false;
    if (t === 'lastik') { a.durum.lastik = 100; arttir(s, 'lastik'); } else { a.durum = tamirli(a, t); arttir(s, 'tamir'); } C.kalan--; return true;
  }

  // Yarış pisti: bir rakiple düz yolda kapışma. Derece vites zamanlamasından gelir (0 kötü, 1 kusursuz).
  const PIST = { oran: .0015, odul: 2.1, asinma: 5 };
  function pistUret(s, g) { return { rakip: tam(g, 0, GALERILER.length - 1), model: sec(g, [6, 6, 14, 5, 3]), boya: tam(g, 0, 3), giris: yuvar(kis(servet(s) * PIST.oran, 2000, 30000)), guc: ara(g, .56, .8), hal: 0 }; }
  const pistGuc = a => kis((['v8', 'spor'].includes(MODELLER[a.model].ses) ? .1 : MODELLER[a.model].ses === 'luks' ? .06 : 0) + (a.durum.motor - 60) / 500, -.08, .17);
  function pistBasla(s, id) { const P = sehir(s).pist, a = s.araclar.find(x => x.id === id); if (!P || P.hal || !a || s.para < P.giris) return null; kasa_(s, -P.giris); P.hal = 1; P.id = id; return P; }
  function pistBitir(s, derece) {
    const P = sehir(s).pist, a = P && s.araclar.find(x => x.id === P.id); if (!P || P.hal !== 1 || !a) return null;
    const fark = kis(derece, 0, 1) + pistGuc(a) - P.guc, kazandi = fark >= 0, para = kazandi ? yuvar(P.giris * PIST.odul) : 0;
    P.hal = 2; if (para) { kasa_(s, para); itb(s, 1); } a.durum.motor = Math.max(15, a.durum.motor - 2); a.durum.lastik = Math.max(10, a.durum.lastik - PIST.asinma); a.kir = kis((a.kir || 0) + 10, 0, 100); return { kazandi, fark, para };
  }

  // Yıkamacı: her gece en kirli arabaları kendiliğinden yıkar. Usta: verdiğin tek arabanın motor, fren ve lastiğini gece toparlar, parça sana ucuza gelir.
  const YIKAMACI = { ad: 'Yıkamacı', ucret: 12000, yevmiye: 1000, is: 4 }, USTA = { ad: 'Usta', ucret: 40000, yevmiye: 2500, oran: .85 };
  const isci = { yikamaci: YIKAMACI, usta: USTA };
  function isciTut(s, k) { const K = isci[k]; if (s[k] || s.para < K.ucret) return false; s.para -= K.ucret; yaz(s, 'calisan', K.ucret); s[k] = { is: null }; return true; }
  const isciBirak = (s, k) => { s[k] = null; };
  const ustaIsler = a => ['motor', 'fren'].filter(t => gerekli(a, t)).concat(a.durum.lastik < 88 ? ['lastik'] : []);
  const ustaTek = (a, t) => yuvar((t === 'lastik' ? lastikFiyat(a, 'sifir') : tamirFiyat(a, t)) * USTA.oran);
  const ustaFiyat = a => ustaIsler(a).reduce((n, t) => n + ustaTek(a, t), 0);
  // Aynı arabaya ikinci kez basınca geri alır, başka arabaya basınca iş ona geçer.
  function ustaVer(s, id) {
    const a = s.usta && s.araclar.find(x => x.id === id);
    if (!a) return false;
    if (s.usta.is === id) { s.usta.is = null; return true; }
    if (!ustaIsler(a).length) return false;
    s.usta.is = id; return true;
  }
  function isciGece(s, olay) {
    for (const k in isci) {
      if (!s[k]) continue;
      if (s.para < isci[k].yevmiye) { s[k] = null; olay.push(`Yevmiyesini ödeyemedin, ${isci[k].ad.toLowerCase()} işi bıraktı.`); continue; }
      s.para -= isci[k].yevmiye; s.dun.calisan += isci[k].yevmiye;
    }
    if (s.yikamaci) {
      const L = s.araclar.filter(a => a.kir > 4).sort((a, b) => b.kir - a.kir).slice(0, YIKAMACI.is);
      for (const a of L) a.kir = 0;
      if (L.length) olay.push(`Yıkamacı ${L.length} arabayı yıkadı.`);
    }
    const a = s.usta && s.araclar.find(x => x.id === s.usta.is);
    if (s.usta) s.usta.is = null;
    if (!a) return;
    const L = ustaIsler(a), ad = { motor: 'motor', fren: 'fren', lastik: 'lastik' }, oldu = [];
    for (const t of L) {
      const f = ustaTek(a, t); if (s.para < f) continue;
      s.para -= f; a.masraf = (a.masraf || 0) + f; s.dun.masraf += f; oldu.push(ad[t]);
      if (t === 'lastik') a.durum.lastik = 100; else a.durum = tamirli(a, t);
    }
    olay.push(oldu.length ? `Usta ${MODELLER[a.model].ad} için ${oldu.join(', ')} işini bitirdi.` : L.length ? 'Paran parçaya yetmedi, usta arabaya dokunamadı.' : 'Ustaya iş kalmamıştı.');
  }

  function ekspertiz(s, a) {
    if (a.bakildi || !ode(s, a, EKSPERTIZ)) return false;
    a.bakildi = true;
    return true;
  }
  function ode(s, a, tutar) { if (s.para < tutar) return false; s.para -= tutar; a.masraf = (a.masraf || 0) + tutar; yaz(s, 'masraf', tutar); return true; }
  function yika(s, a) { if (!(a.kir > 0) || !ode(s, a, YIKAMA)) return false; a.kir = 0; arttir(s, 'yikama'); return true; }
  // Çıkma lastik ucuzdur ama yarı ömürlüdür, sıfır lastik tam puandır.
  const LASTIK = { cikma: { ad: 'Çıkma', oran: .0025, puan: 72 }, sifir: { ad: 'Sıfır', oran: .006, puan: 100 } };
  const indirim = s => s && s.gundem === 'parca' ? .75 : 1;
  const lastikFiyat = (a, tur, s) => yuvar(MODELLER[a.model].sifir * LASTIK[tur].oran * indirim(s));
  function lastikTak(s, a, tur) { if (a.durum.lastik >= LASTIK[tur].puan || !ode(s, a, lastikFiyat(a, tur, s))) return false; a.durum.lastik = LASTIK[tur].puan; arttir(s, 'lastik'); return true; }
  // Atölye işleri. alan: düzelttiği puan, hedef: ulaşacağı puan.
  const TAMIR = {
    motor: { ad: 'Motor bakımı', alan: 'motor', oran: .008, hedef: p => Math.min(92, p + 30), gerek: 85 },
    fren: { ad: 'Fren balatası', alan: 'fren', oran: .004, hedef: () => 95, gerek: 88 },
    boya: { ad: 'Boya', alan: 'kaporta', oran: .01, hedef: () => 95, gerek: 90 },
  };
  const tamirFiyat = (a, t, s) => yuvar(MODELLER[a.model].sifir * TAMIR[t].oran * indirim(s));
  const tamirli = (a, t) => { const T = TAMIR[t]; return { ...a.durum, [T.alan]: Math.max(a.durum[T.alan], T.hedef(a.durum[T.alan])) }; };
  const kazanc = (a, t) => deger(a, tamirli(a, t)) - deger(a);
  const gerekli = (a, t) => a.durum[TAMIR[t].alan] < TAMIR[t].gerek;
  // Boyada renk de seçilir; aynı renk ve sağlam kaportaya boya yapılmaz.
  function tamir(s, a, t, renk) {
    if (t === 'boya' && gocuk(a)) return false;
    if (!gerekli(a, t) && !(t === 'boya' && renk !== undefined && renk !== a.boya)) return false;
    if (!ode(s, a, tamirFiyat(a, t, s))) return false;
    a.durum = tamirli(a, t); if (t === 'boya' && renk !== undefined) a.boya = renk; arttir(s, 'tamir');
    return true;
  }
  // yon 1: sen alıyorsun, karşı taraf iner. yon -1: sen satıyorsun, karşı taraf çıkar.
  // İlk teklif nadiren kapanır, her turda biraz yaklaşırlar. Sabır iki turda bir azalır; hakaret ve aynı lafı tekrar daha çok yer.
  const PAZAR = { kapat: .25, artar: .17, yakin: .012, adim: 1.2, ortada: .035, geri: .7, kucuk: .005 };
  function teklif(s, p, m) {
    const y = p.yon;
    if (y * (m - p.karsi) >= 0) return { sonuc: 'kabul', fiyat: p.karsi };
    const fark = y * (p.taban - m) / p.taban, ara_ = Math.abs(p.karsi - m) / p.karsi, once = p.karsi;
    const tekrar = p.son !== null && y * (m - p.son) <= 0;
    p.son = m; p.tur = (p.tur || 0) + 1;
    if (Math.abs(p.karsi - m) <= Math.max(1000, p.karsi * PAZAR.kucuk) || fark <= 0 && (ara_ <= PAZAR.yakin || r(s) < PAZAR.kapat + PAZAR.artar * (p.tur - 1))) return { sonuc: 'kabul', fiyat: m };
    p.sabir -= (fark > .15 ? 2 : p.tur % 2 ? 0 : 1) + (tekrar ? 1 : 0);
    if (p.sabir <= 0) return { sonuc: 'kustu' };
    let ortada = false;
    if (fark <= .15 && !tekrar) {
      const hedef = fark > 0 ? p.taban : m; ortada = fark <= 0 && p.tur > 1 && ara_ <= PAZAR.ortada;
      const k = yuvar(p.karsi + (hedef - p.karsi) * (ortada ? .5 : p.esnek * PAZAR.adim));
      p.karsi = y > 0 ? Math.max(k, p.taban) : Math.min(k, p.taban);
      if (Math.abs(p.karsi - p.taban) / p.taban < .006) p.karsi = p.taban;
      if (y * (m - p.karsi) >= 0) return { sonuc: 'kabul', fiyat: m }; // rakamlar buluştuysa pazarlık biter
    }
    return { sonuc: 'karsi', kizgin: fark > .15, tekrar, ortada, adim: Math.abs(p.karsi - once) };
  }
  // Pazarlık ederken kalkıp gidersen çoğu arkandan seslenir ve bir adım daha atar. Kişi başına bir kez
  function geriCagir(s, p) {
    if (p.geri || !p.tur || p.karsi === p.taban) return null;
    p.geri = 1; if (r(s) >= PAZAR.geri) return null;
    const once = p.karsi, k = yuvar(p.karsi + (p.taban - p.karsi) * .45); p.karsi = p.yon > 0 ? Math.max(k, p.taban) : Math.min(k, p.taban);
    return p.karsi === once ? null : { adim: Math.abs(p.karsi - once) };
  }
  // Pazarlık sohbeti: karşı taraf en çok SORU kadar soru sorar, aynısını iki kez sormaz. kos: sorunun bu arabaya ve kişiye uyması için gereken.
  // Üslup huyuna uyarsa fiyat taban sınırına biraz yaklaşır, ters düşerse sabır azalır.
  const SORU = { en: 3, pay: .095, tavan: .008 };
  const SOHBET = {
    sat: [
      { soru: 'Bir kusuru var mı bunun?', cevap: [['acik', 'Neyse o, hepsini söylerim.'], ['ov', 'Sıfırdan farkı yok!'], ['sicak', 'Otur bir çay iç, anlatayım.']] },
      { soru: 'Biraz pahalı değil mi?', cevap: [['sert', 'Rakam belli, malım sağlam.'], ['ov', 'Böylesini zor bulursun.'], ['sicak', 'Seni üzmem, konuşuruz.']] },
      { soru: 'Bir düşüneyim mi acaba?', cevap: [['sert', 'Başkası da bakıyor, kaçırma.'], ['acik', 'Düşün, saklım gizlim yok.'], ['sicak', 'Acele etme, çayın gelsin.']] },
      { soru: 'Yarın başıma iş açmaz, değil mi?', cevap: [['acik', 'Ustana göster, sonra al.'], ['ov', 'Seni yolda bırakmaz bu!'], ['sert', 'Ben burdayım, bir yere kaçmam.']] },
      { soru: 'Kaç kişi kullandı bunu?', cevap: [['acik', 'Ruhsatta ne yazıyorsa o.'], ['ov', 'Hep titiz eller kullanmış.'], ['sicak', 'Gel ruhsata beraber bakalım.']] },
      { soru: 'Uzun yola çıksam götürür mü?', cevap: [['ov', 'Van’a gider, gelir!'], ['acik', 'Bakımını yap, götürür.'], ['sicak', 'Götürür, varınca beni ara.']] },
      { soru: 'Benzini çok yakar mı?', cevap: [['acik', 'Ayağına bağlı, dürüst olayım.'], ['ov', 'Koklar bu, yakmaz!'], ['sert', 'Yürüyen araba yakar.']] },
      { soru: 'Evdekiler beğenmezse ne olacak?', cevap: [['sicak', 'Onları da getir, çay içeriz.'], ['ov', 'Görünce bayılacaklar.'], ['sert', 'Satılan araba geri gelmez.']] },
      { soru: 'Kilometresi yüksek değil mi?', kos: a => a.km >= 150000, cevap: [['acik', 'Yüksek, fiyatı ona göre.'], ['ov', 'Bu motor daha çok gider.'], ['sert', 'Araba yürümek için yapılmış.']] },
      { soru: 'Boyalı yeri var mı?', kos: a => Object.keys(a.panel).length > 0, cevap: [['acik', 'Var, tek tek göstereyim.'], ['ov', 'Ustası iyi, fark edemezsin.'], ['sicak', 'Var ama gönlün rahat olsun.']] },
      { soru: 'Bu lastiklerle kış çıkar mı?', kos: a => a.durum.lastik < 60, cevap: [['acik', 'Çıkmaz, değiştirmen lazım.'], ['ov', 'Bunlar daha neler çıkarır!'], ['sicak', 'Yavaş gidersen çıkar.']] },
      { soru: 'Bagaja bebek arabası sığar mı?', kos: (a, k) => k.tip === 'aile', cevap: [['sicak', 'Sığmazsa gel, çaresini buluruz.'], ['acik', 'Açalım bagajı, ölç bakalım.'], ['ov', 'Salıncak bile sığar!']] },
      { soru: 'Öğrenciye indirim var mı?', kos: (a, k) => k.tip === 'ogrenci', cevap: [['sicak', 'Okuyana kolaylık yaparız.'], ['sert', 'Fiyat herkese aynı.'], ['acik', 'Az bir payım var, konuşuruz.']] },
      { soru: 'Parçaları orijinal mi?', kos: (a, k) => k.tip === 'koleksiyoncu', cevap: [['acik', 'Bildiğimi söylerim, sen de bak.'], ['ov', 'Müzeden çıkmış gibi!'], ['sert', 'Anlayan bakınca görür.']] }
    ],
    al: [
      { soru: 'Kendine mi alıyorsun?', cevap: [['acik', 'Yok, satacağım. Ekmeğim bu.'], ['sicak', 'İyi bir aileye gidecek.'], ['sert', 'Orası bana kalsın.']] },
      { soru: 'Paran hazır mı, bugün biter mi?', cevap: [['sert', 'Nakit cebimde, şimdi biter.'], ['acik', 'Anlaşırsak hemen veririm.'], ['sicak', 'Önce bir çay içelim.']] },
      { soru: 'Sence kaç para eder bu?', cevap: [['acik', 'Piyasası belli, açık konuşalım.'], ['ov', 'Güzel araba, hakkını veririm.'], ['sert', 'Ben rakamımı bilirim.']] },
      { soru: 'Ona iyi bakacak mısın?', cevap: [['sicak', 'Gözüm gibi bakarım.'], ['ov', 'Böyle arabaya kıyılır mı?'], ['sert', 'Aldıktan sonrası benim işim.']] },
      { soru: 'İyi kullanmışım, değil mi?', cevap: [['ov', 'Belli, çok güzel bakmışsın.'], ['acik', 'Fena değil, masrafı da var.'], ['sicak', 'Eline sağlık, emek vermişsin.']] },
      { soru: 'Arayanım çok, elini çabuk tutar mısın?', cevap: [['sert', 'Nakit veriyorum, şimdi.'], ['ov', 'Aranır tabii, güzel araba.'], ['acik', 'Acelem yok, doğru fiyat olsun.']] },
      { soru: 'Kaç yıldır bu işi yapıyorsun?', cevap: [['sicak', 'Dedemden kaldı, çocukluğum bu.'], ['acik', 'Her gün yeni şey öğreniyorum.'], ['sert', 'Arabadan anlayacak kadar.']] },
      { soru: 'Sattıktan sonra pişman olur muyum?', cevap: [['sicak', 'Özlersen gel, kapım açık.'], ['sert', 'Karar ver, ikimiz de rahatlayalım.'], ['ov', 'Kim olmaz, araba çok güzel.']] },
      { soru: 'Neden bu kadar kırıyorsun?', kos: (a, k) => k.pz.tur > 0, cevap: [['acik', 'Masrafı var, tek tek sayayım.'], ['sicak', 'Bütçem bu, darılma bana.'], ['sert', 'Son sözüme yakınım, sen bilirsin.']] },
      { soru: 'Kilometresi çok mu geldi sana?', kos: a => a.km >= 150000, cevap: [['acik', 'Evet, satarken bana da sorarlar.'], ['ov', 'Bu motor daha çok gider.'], ['sicak', 'Yol görmüş arabayı severim.']] },
      { soru: 'Ekspertize sokacak mısın?', kos: a => !a.bakildi, cevap: [['acik', 'Sokarım, ikimiz de rahat ederiz.'], ['sert', 'Tabii, işim bu.'], ['sicak', 'Sözün yeter ama âdettendir.']] },
      { soru: 'Boyası gözüne mi takıldı?', kos: a => a.bakildi && Object.keys(a.panel).length > 0, cevap: [['acik', 'Evet, fiyattan düşmemiz lazım.'], ['ov', 'Ustası iyi iş çıkarmış.'], ['sicak', 'Canın sağ olsun, hallederiz.']] },
      { soru: 'Bu yaşta arabayı ne yapacaksın?', kos: a => a.yil < 1998, cevap: [['ov', 'Klasik bu, değeri bilinir.'], ['acik', 'Toplayıp satacağım.'], ['sicak', 'Eskileri severim, hatırası var.']] },
      { soru: 'Yıkatamadım, kusura bakar mısın?', kos: a => a.kir > 40, cevap: [['sicak', 'Olur mu öyle şey!'], ['ov', 'Kirin altı pırıl pırıl, belli.'], ['acik', 'Yıkarız ama masraf yazarım.']] }
    ]
  };
  const SEVER = {
    sat: { inatci: ['acik', 'sert'], aceleci: ['ov', 'sicak'], kurnaz: ['sert', 'ov'], babacan: ['sicak', 'sert'] },
    al: { inatci: ['ov', 'sert'], aceleci: ['sert', 'sicak'], kurnaz: ['acik', 'ov'], babacan: ['sicak', 'sert'] }
  };
  function sohbet(k, a) {
    const p = k.pz, n = p.soz || 0; if (n >= SORU.en) return null;
    const S = SOHBET[p.yon > 0 ? 'al' : 'sat'], L = S.filter((q, i) => !(p.sorulan || []).includes(i) && (!q.kos || a && q.kos(a, k)));
    return L[(k.id * 5 + n * 7) % L.length];
  }
  function sohbetCevap(s, k, a, uslup) {
    const p = k.pz, yer = p.yon > 0 ? 'al' : 'sat', q = sohbet(k, a); if (!q || !q.cevap.some(c => c[0] === uslup)) return null;
    const [iyi, kotu] = SEVER[yer][k.huy], once = p.karsi, abarti = uslup === 'ov' && p.yon < 0 && (ortalama(a) < 60 || a.kir > 40);
    p.soz = (p.soz || 0) + 1; (p.sorulan ??= []).push(SOHBET[yer].indexOf(q));
    if (abarti || uslup === kotu) { p.sabir = Math.max(1, p.sabir - 1); return { sonuc: 'kotu', abarti, fark: 0 }; }
    if (uslup !== iyi) return { sonuc: 'orta', fark: 0 };
    p.sabir = Math.min(p.tamSabir, p.sabir + 1);
    const pay = Math.min(Math.abs(p.taban - p.karsi) * SORU.pay, p.karsi * SORU.tavan);
    p.karsi = p.yon > 0 ? Math.max(p.taban, yuvar(p.karsi - pay)) : Math.min(p.taban, yuvar(p.karsi + pay));
    return { sonuc: 'iyi', fark: Math.abs(p.karsi - once) };
  }
  function satinAl(s, id, fiyat) {
    const P = s.sehir && s.sehir.pazar || [], i = s.ilanlar.find(x => x.id === id) || P.find(x => x.id === id) || (s.satici && s.satici.id === id ? s.satici : null) || geziIlan(s).find(x => x.id === id);
    if (!i || s.para < fiyat || s.araclar.length >= s.yer) return false;
    arttir(s, 'al'); s.para -= fiyat; yaz(s, 'alis', fiyat); yaz(s, 'alinan', 1); s.ilanlar = s.ilanlar.filter(x => x !== i); if (s.satici === i) s.satici = null; if (s.sehir) s.sehir.pazar = P.filter(x => x !== i); geziSil(s, id);
    s.araclar.push({ ...i.arac, alis: fiyat, gun: s.gun, fiyat: 0, durust: true });
    return true;
  }
  const saticiGitti = (s, id) => { if (s.satici && s.satici.id === id) s.satici = null; s.ilanlar = s.ilanlar.filter(i => i.id !== id); if (s.sehir && s.sehir.pazar) s.sehir.pazar = s.sehir.pazar.filter(i => i.id !== id); geziSil(s, id); };
  const musteriGitti = (s, id) => { s.musteriler = s.musteriler.filter(m => m.id !== id); };
  function satisaKoy(s, id, fiyat, durust) {
    const a = s.araclar.find(x => x.id === id);
    a.fiyat = fiyat; a.durust = durust;
    s.musteriler = s.musteriler.filter(m => m.aracId !== id);
  }
  // Test sürüşü: müşteri başına bir kez. yildiz 0-3. Teklif, istenen fiyatı hiç geçmez.
  const SURUS = { zam: [-.02, .005, .015, .025], kir: 5 };
  function surusAyar(a) {
    const d = a.durum;
    return { gaz: 22 + d.motor * .16, fren: 44 + d.fren * .5, sinir: 30, son: 80 };
  }
  function surus(s, mid, yildiz) {
    const m = s.musteriler.find(x => x.id === mid), a = m && s.araclar.find(x => x.id === m.aracId);
    if (!a || m.surus !== undefined) return null;
    const y = kis(Math.round(yildiz), 0, 3), p = m.pz, z = 1 + SURUS.zam[y], once = p.karsi, en = Math.max(a.fiyat, p.karsi);
    m.surus = y; p.karsi = Math.min(en, yuvar(p.karsi * z)); p.taban = Math.max(p.karsi, Math.min(en, yuvar(p.taban * z)));
    a.kir = kis((a.kir || 0) + SURUS.kir, 0, 100);
    return { yildiz: y, fark: p.karsi - once };
  }
  // Satış defteri: son 30 satış, en kârlı satış ve son 60 günün varlığı
  const DEFTER = { satis: 30, gun: 60 };
  function deftere(s, a, fiyat, kar) {
    const A = albumHal(s), d = s.defter ??= { satis: [], gun: [], en: null }, x = { m: a.model, g: s.gun, f: fiyat, k: kar };
    d.satis.unshift(x); d.satis.length = Math.min(d.satis.length, DEFTER.satis);
    if (!d.en || kar > d.en.k) d.en = x;
    albume(A, x);
  }
  // Araba albümü: model başına satış sayısı ve en iyi kâr. Eski kayıtta defterde kalan satışlardan kurulur, para vermez.
  function albume(A, x) { const q = A[x.m]; A[x.m] = q ? { n: q.n + 1, en: Math.max(q.en, x.k) } : { n: 1, en: x.k }; }
  function albumHal(s) {
    if (!s.album) { s.album = {}; const d = s.defter; if (d) { for (const x of d.satis) albume(s.album, x); if (d.en && !d.satis.some(x => x.g === d.en.g && x.m === d.en.m && x.k === d.en.k)) albume(s.album, d.en); } }
    return s.album;
  }
  const album = s => { const A = albumHal(s); return MODELLER.map((M, i) => ({ n: 0, en: 0, ...A[i], model: i, burada: s.araclar.some(a => a.model === i) })); };
  // Son satış albüme yeni bir model kattıysa kaç modelin tamamlandığını döndürür
  function albumYeni(s) { const A = albumHal(s), x = s.defter && s.defter.satis[0]; return x && A[x.m] && A[x.m].n === 1 ? Object.keys(A).length : 0; }
  function defterGun(s) {
    const d = s.defter ??= { satis: [], gun: [], en: null };
    d.gun.push([s.gun, Math.round(servet(s))]); if (d.gun.length > DEFTER.gun) d.gun.shift();
  }
  function sat(s, mid, fiyat) {
    const m = s.musteriler.find(x => x.id === mid), a = m && s.araclar.find(x => x.id === m.aracId);
    if (!a) return null;
    const kar = fiyat - a.alis - (a.masraf || 0);
    s.para += fiyat; s.toplamKar += kar; yaz(s, 'satis', fiyat); yaz(s, 'kar', kar); deftere(s, a, fiyat, kar); satisSay(s, a); teslimatIste(s, a, m.isim);
    if (a.durust) s.itibar = kis(s.itibar + 3, 0, 100);
    else if (!m.fark && deger(a) < emsal(a) * .93 && r(s) < .4) s.sikayet.push(m.isim);
    s.araclar = s.araclar.filter(x => x !== a);
    s.musteriler = s.musteriler.filter(x => x.aracId !== a.id);
    return kar;
  }
  // Aynı olay üst üste gelmez. Denetim ancak arabası olana gelir.
  function gundemSec(s, onceki) {
    const k = Object.keys(GUNDEM).filter(g => g !== onceki && (g !== 'denetim' || s.araclar.length));
    let x = r(s) * (SAKIN_PAY + k.reduce((t, g) => t + GUNDEM[g].pay, 0));
    for (const g of k) if ((x -= GUNDEM[g].pay) < 0) return g;
    return null;
  }
  // Arabaya uygun tiplerden birini seçer. '' sıradan müşteridir.
  function tipSec(s, a, acik, ipucu) {
    const uy = [['', NORMAL_PAY]];
    for (const t of acik) {
      const T = TIPLER[t]; if (!T.bak(a)) continue;
      const n = T.red(a);
      if (!n) uy.push([t, T.pay]);
      else ipucu.push(`${T.ad} müşteri ${MODELLER[a.model].ad} için geldi, ${n} bulup gitti.`);
    }
    let x = r(s) * uy.reduce((t, u) => t + u[1], 0);
    for (const u of uy) if ((x -= u[1]) < 0) return u[0];
    return '';
  }
  function gunBitir(s) {
    const olay = [];
    s.dun = { ...BOS(), ...s.bugun, gun: s.gun, kira: kira(s), olay }; s.bugun = BOS();
    s.gun++; s.para -= s.dun.kira; s.musteriler = []; taksitGunu(s, olay);
    for (const n of s.sikayet) { s.itibar = kis(s.itibar - 7, 0, 100); olay.push(n + ' sakladığın kusuru fark etti, herkese anlatıyor. İtibar -7'); }
    s.sikayet = [];
    if (s.gundem === 'denetim') {
      const n = s.araclar.filter(a => a.kir > DENETIM.kir).length, c = Math.min(n * DENETIM.ceza, Math.max(0, s.para));
      if (n) { s.para -= c; s.dun.masraf += c; s.itibar = kis(s.itibar - 2, 0, 100); olay.push(`Denetimden ${n} kirli araba için ${c.toLocaleString('tr-TR')} TL ceza yedin. İtibar -2`); }
      else { s.itibar = kis(s.itibar + 2, 0, 100); olay.push('Denetimden tertemiz geçtin. İtibar +2'); }
    }
    if (s.siparis && s.gun > s.siparis.son) {
      if (s.siparis.kabul) { s.itibar = kis(s.itibar - SIPARIS.gecikme, 0, 100); olay.push(`${s.siparis.isim} siparişini yetiştiremedin. İtibar -${SIPARIS.gecikme}`); }
      s.siparis = null;
    }
    ligGece(s, olay); kapiGece(s, olay);
    const onceki = s.gundem; s.gundem = gundemSec(s, onceki);
    const G = GUNDEM[s.gundem], cek = cekim(s) - (s.lig.kampanya !== null ? LIG.kampanyaPay : 0);
    const kalan = eksperGece(s, olay), acik = acikTipler(s.itibar), ipucu = [];
    for (const a of s.araclar) a.kir = kis((a.kir || 0) + (s.gundem === 'yagmur' || s.gundem === 'buz' ? 7 : 2), 0, 100);
    isciGece(s, olay);
    for (const a of s.araclar) {
      if (!a.fiyat) continue;
      const gercek = deger(a), gorunen = a.durust ? gercek : Math.max(gercek, emsal(a));
      const sans = kis(2 - 1.25 * a.fiyat / gorunen + (s.itibar - 50) / 250 + cek + talep(s, a) + (G ? G.sans(a) : 0), .04, .92);
      for (let k = 0; k < 2; k++) {
        if (r(s) >= sans / (k + 1)) continue;
        const h = sec(s, Object.keys(HUYLAR)), H = HUYLAR[h], tip = tipSec(s, a, acik, ipucu), T = TIPLER[tip];
        const fark = !a.durust && gercek < emsal(a) * .93 && r(s) < .5;
        const cok = (fark ? gercek * .9 : gorunen) * (H.tavan + ara(s, -.04, .04)) * (.95 + s.itibar / 1000) * (T ? T.oran : 1) * (G && G.oran ? G.oran(a) : 1), sabir = H.sabir + (T ? T.sabir : 0);
        const taban = Math.min(a.fiyat, yuvar(cok)), ilk = Math.min(yuvar(taban * ara(s, .91, .97)), yuvar(cok * ara(s, .8, .91)));
        if (fark) { s.itibar = kis(s.itibar - 5, 0, 100); olay.push('Bir müşteri sakladığın kusuru yakaladı. İtibar -5'); }
        s.musteriler.push({ id: ++s.sonId, aracId: a.id, isim: sec(s, T ? T.isimler : ISIMLER), huy: h, tip, fark, pz: { yon: -1, karsi: ilk, taban, sabir, tamSabir: sabir, esnek: H.esnek, son: null } });
      }
    }
    if (mevsim(s) !== mevsim({ gun: s.gun - 1 })) olay.unshift(TALEP[mevsim(s)].yazi);
    if (ipucu.length) olay.push(ipucu[0]);
    if (s.kapi.reklam) s.kapi.reklam--;
    // Yeni açılan ya da küsen müşteri tipleri. Eski kayıtta liste yoksa sessizce kurulur.
    const son = acikTipler(s.itibar);
    if (s.acik) {
      for (const t of son) if (!s.acik.includes(t)) olay.unshift(`İtibarın ${s.itibar} oldu. ${TIPLER[t].coklu} artık dükkânına geliyor!`);
      for (const t of s.acik) if (!son.includes(t)) olay.unshift(`İtibarın ${s.itibar} oldu. ${TIPLER[t].coklu} artık gelmiyor.`);
    }
    s.acik = son;
    if (!s.siparis && s.gun > 2 && r(s) < .2) { s.siparis = siparisUret(s); olay.push(`${s.siparis.isim} araba sipariş etmek istiyor.`); }
    s.muzayede = s.gun % MUZ_ARA === 0 ? muzayedeKur(s) : null;
    ilanlariYenile(s, kalan); ligSabah(s); kapiSabah(s); saticiSabah(s);
    defterGun(s);
    if (!s.araclar.length && s.para < IFLAS) s.bitti = true;
    return olay;
  }
  return { TUR, IL, binek, ilTeklif, ilSat, ilIs, ilIsSec, ilIsBitir, tur, damgaBas, turYakit, turBekle, turEngel, turGit, turOlay, turSec, turDon, SOHBET, SEVER, sohbet, sohbetCevap, SATICI, ISIKLAR, isik, isikTak, yilHediye, album, albumYeni, SEMTLER, semtUygun, semtSat, MEVSIMLER, TALEP, talep, yedekYap, yedekAc, kayitSaglam, mevsim, GIZLI, gizliAl, TESLIMAT, teslimatGit, teslimatBitir, RAKIPTARZ, rakipBekle, BENZIN, bedava, rakipNo, depoFiyat, tunelFiyat, duyFiyat, kirliler, depoDoldur, tunel, duy, CARSI, carsiIsler, carsiFiyat, carsiTak, PIST, pistGuc, pistBasla, pistBitir, YOL, YOL_SANS, yolOlay, yolSec, yarisSans, CEKICI, cekGit, cekBitir, cekAl, SEHIR, PROJELER, PARCALAR, sehir, sehirAcik, sehreGit, projeAraba, govdeFiyat, parcaFiyat, eksikParca, govdeAl, parcaAl, parcaTak, projeHazir, projeBitir, villaSat, konteynerAl, SURUS, surusAyar, surus, KAPI, kapi, kapiSec, YIKAMACI, USTA, isciTut, isciBirak, ustaIsler, ustaFiyat, ustaVer, GALERILER, LIG, ROZETLER, lig, gunluk, gunlukAl, rozetSu, rozetVar, rozetAl, bekleyen, siralama, ligOdul, haftaKalan, toptan, toptanSat, MODIF, modifListe, modifOlur, modifFiyat, modifli, modifKazanc, modifTak, gocuk, gocukFiyat, gocukKazanc, gocukDuzelt, KREDILER, KREDI_ADIM, HACIZ, krediSinir, krediToplam, krediCek, krediKapat, erkenBorc, YIL, TABELALAR, ISIM_EN, BOYA_UCRET, DUVARLAR, YENILEME, isimTemiz, tabelaUcret, tabelaTak, duvarBoya, yenile, cekim, GUNDEM, DENETIM, SIPARIS, KASALAR, siparisUyar, siparisFiyat, teslim, RAKIPLER, MUZ_ARA, lot, sonrakiFiyat, muzTeklif, muzRakip, muzKapat, TIPLER, acikTipler, EKSPER, eksperTut, eksperBirak, eksperVer, EKSPERTIZ, KIRA, YIKAMA, LASTIK, lastikFiyat, yika, lastikTak, HEDEFLER, ENCOK, kira, yerFiyat, yerAc, TAMIR, tamirFiyat, tamir, kazanc, gerekli, MODELLER, HUYLAR, PANELLER, yuvar, deger, emsal, servet, yeni, ekspertiz, PAZAR, teklif, geriCagir, satinAl, saticiGitti, musteriGitti, satisaKoy, sat, gunBitir };
})();
if (typeof module !== 'undefined') module.exports = Oyun;
