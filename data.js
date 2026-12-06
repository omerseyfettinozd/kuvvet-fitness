// KUVVET veri katmanı. Kaynaklar ve iddia karşılaştırması kaynaklar.js içinde.
(function () {
  // Hareket kalıbı -> kas katkısı. Ana kas 1, belirgin yardımcı kas 0.5 ("kesirli set", Pelland 2026).
  const P = {
    press: { gogus: 1, triceps: 0.5 }, fly: { gogus: 1 }, ohp: { yanomuz: 0.5, triceps: 0.5 },
    lateral: { yanomuz: 1 }, rear: { arkaomuz: 1, ustsirt: 0.5 },
    vpull: { lat: 1, biceps: 0.5 }, row: { lat: 1, ustsirt: 0.5, biceps: 0.5 }, wrow: { ustsirt: 1, lat: 0.5, arkaomuz: 0.5, biceps: 0.5 },
    pullover: { lat: 1 }, shrug: { ustsirt: 1 }, curl: { biceps: 1 }, hammer: { biceps: 1 }, tri: { triceps: 1 },
    squat: { quad: 1, kalca: 0.5 }, ext: { quad: 1 }, legcurl: { hamstring: 1 }, hinge: { hamstring: 1, kalca: 0.5 },
    back: { kalca: 1, hamstring: 0.5 }, glute: { kalca: 1 }, calf: { kalf: 1 }, abs: { karin: 1 }, fore: {}
  };
  // e(ad, set, tekrar, not, kalıp)
  const e = (name, sets, reps, note, p) => ({ name, sets, reps, note, p });

  const programs = [
    {
      id: "fullbody-3", name: "Tüm vücut, 3 gün", days: 3, level: "Yeni başlayan", forWho: "İlk 12-18 ay",
      summary: "A ve B günleri dönüşümlü gider. Her kası haftada bir buçuk kez, teknik gerektiren hareketleri sık tekrar ederek çalışırsın.",
      schedule: "1. hafta A-B-A, 2. hafta B-A-B", rest: "Bileşik 2-4 dk, izole 1,5-2 dk", effort: "İlk ay RIR 2-3, sonra RIR 1-2",
      plan: [
        { title: "A günü", focus: "Quad, göğüs, dikey çekiş", x: 1.5, ex: [
          e("Squat (bar, hack veya goblet)", 3, "6-8", "Kontrol edebildiğin en derin noktaya kadar", "squat"),
          e("Bench press (bar veya makine)", 3, "6-8", "Göğüste kontrollü iniş", "press"),
          e("Lat pulldown, omuz genişliği", 3, "8-12", "Dirsekleri kalçaya doğru çek", "vpull"),
          e("Leg extension", 2, "10-12", "Sırtlığı geriye al, kalça kalkmasın", "ext"),
          e("Lateral raise (kablo veya dambıl)", 3, "12-15", "Kollar hafif önde", "lateral"),
          e("Ayakta calf raise", 3, "10-15", "Diz düz, altta 1 sn bekle", "calf")] },
        { title: "B günü", focus: "Arka bacak, üst göğüs, yatay çekiş", x: 1.5, ex: [
          e("Romanian deadlift", 3, "6-8", "Kalçayı geriye it, sırt düz", "hinge"),
          e("Incline press (dambıl veya makine)", 3, "8-10", "Bench 30 derece civarı", "press"),
          e("Göğüs destekli row", 3, "8-10", "Gövde pede yaslı", "row"),
          e("Oturarak leg curl", 2, "10-12", "Tam aç, kontrollü kapat", "legcurl"),
          e("Baş üstü triceps extension (kablo)", 2, "10-12", "Dirsek sabit", "tri"),
          e("Incline dambıl curl", 2, "10-12", "Altta tam açıl", "curl"),
          e("Reverse pec deck veya face pull", 2, "12-15", "Arka omuz", "rear"),
          e("Kablo crunch veya ab roller", 3, "10-15", "Belini çukurlaştırma", "abs")] }
      ]
    },
    {
      id: "upper-lower-4", name: "Üst / alt, 4 gün", days: 4, level: "Orta", forWho: "Çoğu kişi için iyi denge",
      summary: "Her bölge haftada iki kez çalışır. Seans süresi makul kalır, toparlanma için üç boş gün bırakır.",
      schedule: "Pzt üst, Sal alt, Per üst, Cum alt", rest: "Bileşik 2-4 dk, izole 1,5-2 dk", effort: "Bileşik RIR 1-2, makine RIR 0-1",
      plan: [
        { title: "Üst 1", focus: "Üst göğüs, lat, yan omuz, kol", x: 1, ex: [
          e("Incline press (smith veya makine)", 3, "6-8", "30 derece civarı", "press"),
          e("Göğüs destekli row, dirsek yakın", 3, "8-10", "Gerekirse kayış kullan", "row"),
          e("Pec deck fly", 3, "10-12", "Esnemede kontrol", "fly"),
          e("Lateral raise", 3, "12-15", "Savurmadan", "lateral"),
          e("Baş üstü triceps extension", 3, "8-12", "Uzun baş odaklı", "tri"),
          e("Preacher curl", 3, "8-12", "Altta tam açıl", "curl")] },
        { title: "Alt 1", focus: "Quad, hamstring, kalf", x: 1, ex: [
          e("Hack squat veya squat", 3, "6-8", "Tam derinlik", "squat"),
          e("Oturarak leg curl", 3, "8-12", "Kalça bükülü, kas uzun boyda", "legcurl"),
          e("Leg extension", 3, "10-12", "Sırtlık geride", "ext"),
          e("Ayakta calf raise", 4, "10-15", "Altta 1 sn bekle", "calf"),
          e("Kablo veya makine crunch", 3, "10-15", "Ağırlığı kademeli artır", "abs")] },
        { title: "Üst 2", focus: "Sırt, omuz, arka omuz", x: 1, ex: [
          e("Barfiks veya geniş pulldown", 4, "6-10", "Altta tam açıl", "vpull"),
          e("Göğüs destekli geniş row", 3, "8-12", "Dirsekler yana", "wrow"),
          e("Makine chest press", 3, "8-12", "Esnemede kontrol", "press"),
          e("Yüksek eğimli omuz press", 2, "6-8", "Bench 70-80 derece", "ohp"),
          e("Lateral raise", 3, "12-15", "Son set RIR 0-1", "lateral"),
          e("Reverse pec deck", 3, "12-15", "Kolları dışa aç", "rear"),
          e("Hammer curl", 3, "10-15", "Brachialis ve önkol", "hammer")] },
        { title: "Alt 2", focus: "Arka zincir, kalça, quad", x: 1, ex: [
          e("Romanian deadlift", 3, "6-8", "Kalça menteşesi", "hinge"),
          e("Leg press", 3, "8-10", "Bel pedden kalkmasın", "squat"),
          e("Leg extension", 2, "10-15", "", "ext"),
          e("45 derece back extension", 3, "12-15", "Kalçadan bükül", "back"),
          e("Ayakta calf raise", 4, "10-15", "Diz düz", "calf"),
          e("Ab roller veya asılı bacak kaldırma", 3, "10-15", "Pelvisi kıvır", "abs")] }
      ]
    },
    {
      id: "ppl-ul-5", name: "İt / çek / bacak + üst / alt, 5 gün", days: 5, level: "İleri", forWho: "Haftada 5 gün toparlanabilenler",
      summary: "Her bölgeye haftada iki kez dokunur, hacmi beş güne yayar. Uyku ve beslenme düzenin oturmuşsa tercih et.",
      schedule: "Pzt it, Sal çek, Çar bacak, Per boş, Cum üst, Cmt alt", rest: "Bileşik 2-4 dk, izole 1,5-2 dk", effort: "Bileşik RIR 1-2, izole RIR 0-1",
      plan: [
        { title: "İt", focus: "Göğüs, omuz, triceps", x: 1, ex: [
          e("Incline smith press", 3, "6-8", "30 derece civarı", "press"),
          e("Pec deck fly", 3, "8-12", "Esnemede kontrol", "fly"),
          e("Oturarak omuz press", 2, "6-8", "", "ohp"),
          e("Kablo lateral raise", 3, "12-15", "Makara bilek hizasında", "lateral"),
          e("Dambıl skull crusher", 2, "8-12", "Baş arkasına kontrollü iniş", "tri"),
          e("Triceps pushdown", 2, "10-12", "Gövde sabit", "tri")] },
        { title: "Çek", focus: "Lat, üst sırt, biceps", x: 1, ex: [
          e("Geniş lat pulldown", 3, "8-10", "Kayış kullanabilirsin", "vpull"),
          e("Tek kol göğüs destekli row", 3, "8-10", "Dirsek kalçaya yakın", "row"),
          e("T-bar veya makine geniş row", 2, "10-12", "Dirsekler yana", "wrow"),
          e("Reverse pec deck", 3, "12-15", "", "rear"),
          e("Preacher curl", 3, "8-12", "Altta tam açıl", "curl"),
          e("Hammer curl", 2, "12-15", "", "hammer")] },
        { title: "Bacak", focus: "Quad, hamstring, kalf", x: 1, ex: [
          e("Hack squat veya squat", 3, "6-8", "Tam derinlik", "squat"),
          e("Oturarak leg curl", 3, "8-12", "", "legcurl"),
          e("Leg extension", 3, "10-12", "Sırtlık geride", "ext"),
          e("Ayakta calf raise", 4, "10-15", "Diz düz", "calf"),
          e("Kablo crunch", 3, "12-15", "", "abs")] },
        { title: "Üst", focus: "Göğüs, sırt, omuz, kol", x: 1, ex: [
          e("Makine chest press", 3, "6-8", "", "press"),
          e("Dar tutuş pulldown", 3, "10-12", "", "vpull"),
          e("Lateral raise, göğüs destekli", 3, "12-15", "", "lateral"),
          e("Incline dambıl reverse fly", 3, "12-15", "Göğüs pede yaslı", "rear"),
          e("Baş üstü triceps extension", 3, "10-12", "Uzun baş odaklı", "tri"),
          e("Incline dambıl curl", 3, "10-12", "", "curl")] },
        { title: "Alt", focus: "Arka zincir, kalça, quad", x: 1, ex: [
          e("Romanian deadlift", 3, "6-8", "Bar vücuda yakın", "hinge"),
          e("Leg press", 3, "8-10", "Kontrollü derinlik", "squat"),
          e("Leg extension", 2, "10-12", "", "ext"),
          e("Hip thrust veya back extension", 3, "10-15", "Üstte tam kilitle", "glute"),
          e("Ayakta calf raise", 4, "10-15", "", "calf"),
          e("Asılı bacak kaldırma", 3, "10-15", "Pelvisi kıvır", "abs")] }
      ]
    },
    {
      id: "torso-limbs-4", name: "Gövde / uzuv, 4 gün", days: 4, level: "Orta", forWho: "Kollarını öne almak isteyenler",
      summary: "Kollar sırt ve göğüsten sonra değil, bacak günlerinde dinç çalışır.",
      schedule: "Pzt gövde, Sal uzuv, Per gövde, Cum uzuv", rest: "Bileşik 2-4 dk, kol 1,5-2 dk", effort: "RIR 1-2, kollarda son set RIR 0",
      plan: [
        { title: "Gövde 1", focus: "Üst göğüs, sırt, omuz", x: 1, ex: [
          e("Incline press", 3, "6-10", "", "press"), e("Geniş lat pulldown", 3, "8-12", "", "vpull"),
          e("Göğüs destekli row", 3, "8-12", "Dirsek yakın", "row"), e("Pec deck fly", 2, "10-12", "", "fly"),
          e("Lateral raise", 3, "12-15", "", "lateral"), e("Reverse pec deck", 3, "12-15", "", "rear")] },
        { title: "Uzuv 1", focus: "Önce bacak, sonra kol", x: 1, ex: [
          e("Squat veya leg press", 3, "6-8", "", "squat"), e("Oturarak leg curl", 3, "8-12", "", "legcurl"),
          e("Leg extension", 2, "10-12", "", "ext"), e("Ayakta calf raise", 4, "10-15", "Diz düz", "calf"),
          e("Hip thrust", 2, "8-12", "", "glute"), e("Preacher curl", 3, "8-12", "", "curl"), e("Triceps pushdown", 3, "8-12", "", "tri"), e("Asılı bacak kaldırma", 2, "10-15", "Pelvisi kıvır", "abs")] },
        { title: "Gövde 2", focus: "Orta göğüs, sırt, omuz", x: 1, ex: [
          e("Düz press (bar veya makine)", 3, "6-10", "", "press"), e("Dar tutuş pulldown", 3, "8-12", "", "vpull"),
          e("Geniş row", 3, "8-12", "Dirsekler yana", "wrow"), e("Pec deck fly", 2, "10-12", "", "fly"),
          e("Lateral raise", 3, "12-15", "", "lateral"), e("Reverse pec deck", 3, "12-15", "", "rear")] },
        { title: "Uzuv 2", focus: "Önce kol, sonra arka bacak", x: 1, ex: [
          e("Incline dambıl curl", 3, "8-10", "", "curl"), e("Baş üstü triceps extension", 3, "8-12", "Uzun baş odaklı", "tri"),
          e("Romanian deadlift", 3, "6-8", "", "hinge"), e("Leg press", 3, "8-12", "", "squat"),
          e("Ayakta calf raise", 4, "10-15", "", "calf"), e("Kablo crunch", 4, "12-15", "", "abs")] }
      ]
    },
    {
      id: "ppl-5-bro-alt", name: "İt / çek / bacak / it / çek, 5 gün", days: 5, level: "Orta", forWho: "Bölgesel programdan geçenler",
      summary: "Tek güne tek kas yığan bölgesel programın yerine geçer. Üst vücut haftada iki, bacak bir kez çalışır.",
      caution: "Bacak haftada bir kez ve görece az set alıyor. Bacak önceliğinse İt / çek / bacak + üst / alt programını seç.",
      schedule: "İt 1, çek 1, bacak, it 2, çek 2", rest: "Bileşik 2-3 dk, izole 1,5-2 dk", effort: "Sabit RIR 1-2, piramit yok",
      plan: [
        { title: "İt 1", focus: "Göğüs, yan omuz, triceps", x: 1, ex: [
          e("Bench press", 3, "6-10", "", "press"), e("Incline press", 3, "8-12", "", "press"), e("Lateral raise", 3, "12-15", "", "lateral"),
          e("Triceps pushdown", 3, "8-12", "", "tri"), e("Asılı diz kaldırma", 3, "12-15", "Pelvisi kıvır", "abs")] },
        { title: "Çek 1", focus: "Üst sırt, lat, biceps", x: 1, ex: [
          e("Geniş row", 3, "8-10", "", "wrow"), e("Geniş pulldown", 3, "8-12", "", "vpull"), e("Reverse fly", 3, "12-15", "", "rear"),
          e("Dambıl preacher curl", 3, "8-12", "", "curl"), e("Bilek extension", 2, "12-15", "Önkol", "fore")] },
        { title: "Bacak", focus: "Quad, hamstring, kalça, kalf", x: 1, ex: [
          e("Leg press veya squat", 4, "8-10", "", "squat"), e("Oturarak leg curl", 4, "8-12", "", "legcurl"), e("Leg extension", 3, "10-12", "", "ext"),
          e("Hip thrust", 3, "8-12", "", "glute"), e("Ayakta calf raise", 4, "10-15", "", "calf")] },
        { title: "İt 2", focus: "Omuz, göğüs, triceps", x: 1, ex: [
          e("Omuz press", 3, "6-10", "", "ohp"), e("Pec deck fly", 3, "10-15", "", "fly"), e("Lateral raise", 3, "12-15", "", "lateral"),
          e("Skull crusher", 3, "8-12", "", "tri"), e("Asılı diz kaldırma", 3, "12-15", "", "abs")] },
        { title: "Çek 2", focus: "Lat, trapez, biceps", x: 1, ex: [
          e("Nötr tutuş row", 3, "8-10", "", "row"), e("Pullover (kablo veya makine)", 3, "8-12", "", "pullover"), e("Kelso shrug", 3, "10-15", "", "shrug"),
          e("Dambıl preacher curl", 3, "8-12", "", "curl"), e("Reverse fly", 2, "12-15", "", "rear")] }
      ]
    },
    {
      id: "ekipmansiz-3", name: "Ekipmansız tüm vücut, 3 gün", days: 3, level: "Yeni başlayan", forWho: "Evde, hiç ekipman olmadan başlayanlar",
      summary: "Yalnızca vücut ağırlığı ve dolu bir çanta. A ve B günleri dönüşümlü gider; tekrar aralığının üstüne çıkınca çantaya ağırlık ekle ya da yavaşlat.",
      schedule: "1. hafta A-B-A, 2. hafta B-A-B", rest: "1,5-2 dk", effort: "Son 2-3 tekrar zorlasın (RIR 1-3)",
      plan: [
        { title: "A günü", focus: "Bacak, itiş, sırt", x: 1.5, ex: [
          e("Split squat (çantayla zorlaştır)", 3, "10-15", "Arka diz yere yaklaşsın", "squat"),
          e("Derin şınav", 3, "8-15", "Zorsa dizler yerde", "press"),
          e("Yüzüstü havlu çekişi", 3, "10-15", "Dirsekleri kaburgaya çek", "vpull"),
          e("Havluyla kayan leg curl", 2, "8-12", "Kalça yukarıda", "legcurl"),
          e("Su şişesiyle lateral raise", 2, "15-25", "1,5-5 litre", "lateral"),
          e("Ters crunch", 2, "10-15", "Yavaş indir", "abs")] },
        { title: "B günü", focus: "Kalça, omuz, kol", x: 1.5, ex: [
          e("Tek bacak Romanian deadlift", 3, "8-12", "Gerekirse duvara dokun", "hinge"),
          e("Pike şınav", 3, "6-12", "Kalça yukarıda", "ohp"),
          e("Çantayla tek kol row", 3, "10-15", "Serbest el dizinde", "row"),
          e("Reverse nordic", 2, "6-10", "Gidebildiğin kadar", "ext"),
          e("Yüzüstü Y-T kaldırma", 2, "10-15", "Kürek kemiklerini sık", "rear"),
          e("Elmas şınav", 2, "6-12", "Dirsekler gövdeye yakın", "tri"),
          e("Çantayla curl", 2, "10-15", "Dirsek sabit", "curl"),
          e("Tek bacak calf raise", 3, "12-20", "Basamakta, diz düz", "calf")] }
      ]
    },
    {
      id: "fullbody-2", name: "Tüm vücut, 2 gün", days: 2, level: "Yeni başlayan", forWho: "Haftada yalnızca iki günü olanlar",
      summary: "İki seansla her kas haftada iki kez çalışır. İlk yıllar için yeterli; vakit buldukça üç güne geç.",
      schedule: "Pzt ve Per (ya da aralarında en az bir gün)", rest: "Bileşik 2-3 dk, izole 1,5-2 dk", effort: "İlk ay RIR 2-3, sonra RIR 1-2",
      plan: [
        { title: "A günü", focus: "Squat, yatay itiş, dikey çekiş", x: 1, ex: [
          e("Leg press veya goblet squat", 3, "8-12", "Kontrollü derinlik", "squat"),
          e("Makine chest press veya dambıl press", 3, "8-12", "Esnemede kontrol", "press"),
          e("Lat pulldown", 3, "8-12", "Dirsekleri kalçaya çek", "vpull"),
          e("Oturarak leg curl", 2, "10-12", "Tam aç", "legcurl"),
          e("Lateral raise", 2, "12-15", "Savurmadan", "lateral"),
          e("Ayakta calf raise", 3, "10-15", "Diz düz", "calf")] },
        { title: "B günü", focus: "Menteşe, eğimli itiş, row", x: 1, ex: [
          e("Dambıl Romanian deadlift", 3, "8-12", "Kalçayı geriye it", "hinge"),
          e("Incline dambıl veya makine press", 3, "8-12", "30 derece", "press"),
          e("Göğüs destekli row", 3, "8-12", "Gövde pede yaslı", "row"),
          e("Leg extension", 2, "10-15", "Sırtlık geride", "ext"),
          e("Reverse pec deck", 2, "12-15", "Kolları dışa aç", "rear"),
          e("Triceps pushdown", 2, "10-12", "Dirsek sabit", "tri"),
          e("Dambıl curl", 2, "10-12", "Dirsek sabit", "curl"),
          e("Kablo crunch", 2, "10-15", "Gövdeyi bük", "abs")] }
      ]
    },
    {
      id: "makine-3", name: "Makine ağırlıklı tüm vücut, 3 gün", days: 3, level: "Yeni başlayan", forWho: "Serbest ağırlıkta kendini rahat hissetmeyenler",
      summary: "Sabit yollu makinelerle öğrenmesi kolay, güvenli bir başlangıç. Ağırlığı her hafta küçük adımlarla artır.",
      schedule: "Pzt, Çar, Cum", rest: "1,5-2,5 dk", effort: "RIR 1-3, tekniği bozmadan",
      plan: [
        { title: "A günü", focus: "Bacak, göğüs, sırt", x: 1, ex: [
          e("Leg press", 3, "10-12", "Bel pedden kalkmasın", "squat"), e("Makine chest press", 3, "8-12", "", "press"),
          e("Makine pulldown", 3, "10-12", "", "vpull"), e("Oturarak leg curl", 2, "10-12", "", "legcurl"),
          e("Makine lateral raise", 2, "12-15", "", "lateral"), e("Makine crunch", 2, "10-15", "", "abs")] },
        { title: "B günü", focus: "Kalça, omuz, sırt", x: 1, ex: [
          e("Makine hip thrust", 3, "10-12", "Üstte sık", "glute"), e("Makine omuz press", 3, "8-12", "", "ohp"),
          e("Makine row", 3, "10-12", "Göğüs pede yaslı", "row"), e("Leg extension", 2, "12-15", "", "ext"),
          e("Reverse pec deck", 2, "12-15", "", "rear"), e("Ayakta calf raise", 3, "10-15", "", "calf")] },
        { title: "C günü", focus: "Bacak, göğüs, kol", x: 1, ex: [
          e("Hack squat veya leg press", 3, "8-12", "", "squat"), e("Makine incline press", 3, "8-12", "", "press"),
          e("Dar tutuş pulldown", 3, "10-12", "", "vpull"), e("Oturarak leg curl", 2, "10-12", "", "legcurl"),
          e("Kablo curl", 2, "10-15", "", "curl"), e("Triceps pushdown", 2, "10-15", "", "tri"), e("Ayakta calf raise", 3, "10-15", "", "calf")] }
      ]
    },
    {
      id: "ust-alt-baslangic", name: "Üst / alt, 4 gün (başlangıç)", days: 4, level: "Yeni başlayan", forWho: "Dört günü olan, ilk yılındakiler",
      summary: "Üst / alt düzeninin daha az setli, öğrenmesi kolay hali. Her bölge haftada iki kez; seanslar 45 dakika civarı.",
      schedule: "Pzt üst, Sal alt, Per üst, Cum alt", rest: "Bileşik 2-3 dk, izole 1,5 dk", effort: "RIR 2 civarı, tekniği öğren",
      plan: [
        { title: "Üst 1", focus: "Göğüs, sırt, omuz", x: 1, ex: [
          e("Makine chest press", 3, "8-12", "", "press"), e("Lat pulldown", 3, "8-12", "", "vpull"),
          e("Göğüs destekli row", 2, "10-12", "", "row"), e("Lateral raise", 2, "12-15", "", "lateral"), e("Dambıl curl", 2, "10-12", "", "curl")] },
        { title: "Alt 1", focus: "Quad, hamstring, kalf", x: 1, ex: [
          e("Goblet squat veya leg press", 3, "8-12", "", "squat"), e("Oturarak leg curl", 3, "10-12", "", "legcurl"),
          e("Ayakta calf raise", 3, "10-15", "", "calf"), e("Ters crunch", 2, "10-15", "", "abs")] },
        { title: "Üst 2", focus: "Eğimli itiş, sırt, kol", x: 1, ex: [
          e("Incline dambıl press", 3, "8-12", "", "press"), e("Oturarak kablo row", 3, "10-12", "", "row"),
          e("Makine omuz press", 2, "8-12", "", "ohp"), e("Reverse pec deck", 2, "12-15", "", "rear"), e("Triceps pushdown", 2, "10-12", "", "tri")] },
        { title: "Alt 2", focus: "Kalça, quad, karın", x: 1, ex: [
          e("Dambıl Romanian deadlift", 3, "8-12", "", "hinge"), e("Leg extension", 2, "12-15", "", "ext"),
          e("Makine hip thrust", 2, "10-12", "", "glute"), e("Ayakta calf raise", 3, "10-15", "", "calf"), e("Kablo crunch", 2, "10-15", "", "abs")] }
      ]
    },
    {
      id: "ppl-3-free", name: "İt / çek / bacak, 3 gün", days: 3, level: "Yeni başlayan", forWho: "Makine ağırlıklı çalışmak isteyenler",
      summary: "Makine destekli, öğrenmesi kolay hareketler. Her kas haftada bir kez çalışır.",
      caution: "Üç günün varsa genellikle tüm vücut programı daha iyi bir başlangıçtır; hareketleri daha sık tekrar edersin. Bu programı bölünmüş günleri seviyorsan seç.",
      schedule: "Pzt it, Çar çek, Cum bacak", rest: "Bileşik 2-3 dk, izole 1,5-2 dk", effort: "Tüm setler RIR 1-2",
      plan: [
        { title: "İt", focus: "Göğüs, omuz, triceps", x: 1, ex: [
          e("Makine incline press", 4, "6-10", "", "press"), e("Pec deck fly", 3, "8-12", "", "fly"), e("Makine omuz press", 3, "6-10", "", "ohp"),
          e("Kablo lateral raise", 4, "10-15", "", "lateral"), e("Triceps pushdown", 3, "8-12", "", "tri")] },
        { title: "Çek", focus: "Sırt, arka omuz, biceps", x: 1, ex: [
          e("Göğüs destekli row", 4, "8-10", "", "row"), e("Geniş pulldown", 4, "8-12", "", "vpull"), e("Geniş kablo row", 3, "10-15", "Dirsekler yana", "wrow"),
          e("Reverse pec deck", 3, "12-15", "", "rear"), e("Dambıl preacher curl", 3, "8-12", "", "curl"), e("Hammer curl", 2, "10-15", "", "hammer")] },
        { title: "Bacak", focus: "Bacak, kalf, karın", x: 1, ex: [
          e("Squat veya leg press", 4, "6-10", "", "squat"), e("Oturarak leg curl", 4, "8-12", "", "legcurl"), e("Leg extension", 3, "8-12", "", "ext"),
          e("Back extension", 3, "12-15", "Kalçadan bükül", "back"), e("Calf raise (leg press'te)", 4, "10-15", "Diz düz", "calf"), e("Diz kaldırma", 4, "12-15", "", "abs")] }
      ]
    }
  ];

  // Ev: her yuva için ekipmana göre ilk uyan seçenek. need: gerekli ekipmanlar.
  const h = (need, name, reps, note, id, video) => ({ need, name, reps, note, id, video });
  const home = {
    equip: [["dumbbell", "Ayarlanabilir dambıl"], ["bench", "Ayarlanabilir bench"], ["band", "Direnç bandı"], ["pullup", "Barfiks barı"], ["abroller", "Ab roller"]],
    slots: {
      quad: { p: "squat", sets: 3, opts: [
        h(["dumbbell", "bench"], "Dambıl Bulgarian split squat", "8-10", "Arka ayak bench'te", "", "https://www.youtube.com/watch?v=SkNsa3eBwLA"),
        h(["dumbbell"], "Goblet squat veya split squat", "8-12", "Topuk hafif yüksekte", "", "https://www.youtube.com/watch?v=Mu7aVOjEBdA"),
        h([], "Çantayla split squat", "8-15", "Arka ayak yerde, çanta 5-15 kg", "split-bw", "https://www.youtube.com/watch?v=hXpGSa5HYqY")
      ] },
      rf: { p: "ext", sets: 2, opts: [
        h(["band"], "Bant destekli reverse nordic", "8-12", "Bant inişte yardım eder", "rev-nordic", "https://www.youtube.com/watch?v=PvJDjcfZe1c"),
        h([], "Reverse nordic", "6-12", "Dizler yumuşak zeminde, gidebildiğin kadar", "rev-nordic", "https://www.youtube.com/watch?v=PvJDjcfZe1c")
      ] },
      hinge: { p: "hinge", sets: 3, opts: [
        h(["dumbbell"], "Dambıl Romanian deadlift", "8-12", "Kalçayı geriye it", "", "https://www.youtube.com/watch?v=hQgFixeXdZo"),
        h(["band"], "Bantla Romanian deadlift", "12-20", "Bandı kısa tut", "", "https://www.youtube.com/watch?v=NaKsZos0bIY"),
        h([], "Çantayla tek bacak Romanian deadlift", "10-15", "Duvardan destek al", "sl-rdl", "https://www.youtube.com/watch?v=JQZqPsmeesc")
      ] },
      legcurl: { p: "legcurl", sets: 3, opts: [
        h([], "Havluyla kayan leg curl", "6-12", "Kaygan zemin, kalça yukarıda", "slide-lc", "https://www.youtube.com/watch?v=kkkTfzi2gj4")
      ] },
      push: { p: "press", sets: 3, opts: [
        h(["dumbbell", "bench"], "Incline dambıl press", "8-12", "Bench 30 derece", "", "https://www.youtube.com/watch?v=_NrQUYg7Nlc"),
        h(["dumbbell"], "Dambıl üstünde derin şınav", "8-15", "Dambıllar yuvarlanmasın, altıgen olsun", "pushup", "https://www.youtube.com/watch?v=Yj469b23S70"),
        h(["band"], "Bant dirençli şınav", "8-15", "Bant sırttan geçer", "pushup", "https://www.youtube.com/watch?v=8cTohcawjCM"),
        h([], "Çantalı derin şınav", "6-15", "Eller iki kalın kitapta", "pushup", "https://www.youtube.com/watch?v=Yj469b23S70")
      ] },
      push2: { p: "press", sets: 3, opts: [
        h(["dumbbell", "bench"], "Düz dambıl press", "10-12", "", "", "https://www.youtube.com/watch?v=O7ECGhZj_Hc"),
        h(["dumbbell"], "Yerde dambıl press", "10-15", "", "", "https://www.youtube.com/watch?v=Bx4QPVH-J1g"),
        h(["band"], "Bant dirençli şınav", "10-15", "", "pushup", "https://www.youtube.com/watch?v=8cTohcawjCM"),
        h([], "Ayaklar yüksekte şınav", "8-20", "", "decl-push", "https://www.youtube.com/watch?v=5QFjmotLfW4")
      ] },
      vpull: { p: "vpull", sets: 3, opts: [
        h(["pullup"], "Barfiks", "5-10", "Gerekirse bant desteğiyle", "", "https://www.youtube.com/watch?v=eGo4IYlbE5g"),
        h(["band"], "Kapı ankrajlı bant pulldown", "10-20", "Ankrajı kapının menteşe tarafına kur", "", "https://www.youtube.com/watch?v=wNWP0HBmaqM"),
        h(["dumbbell"], "Dambıl pullover", "10-15", "Yerde veya bench'te", "", "https://www.youtube.com/watch?v=jQjWlIwG4sI"),
        h([], "Yüzüstü havlu çekişi", "10-15", "Havluyu gergin tut, dirsekleri kaburgaya çek", "towel-pd", "https://www.youtube.com/watch?v=GO7aJNPqHKA")
      ] },
      row: { p: "row", sets: 3, opts: [
        h(["dumbbell", "bench"], "Göğüs destekli dambıl row", "8-12", "", "", "https://www.youtube.com/watch?v=ro2vfHfD0DQ"),
        h(["dumbbell"], "Tek kol dambıl row", "8-12", "Serbest el destekte", "", "https://www.youtube.com/watch?v=dFzUjzfih7k"),
        h(["band"], "Oturarak bant row", "12-20", "", "", "https://www.youtube.com/watch?v=ovn27-bSHj4"),
        h([], "Çantayla tek kol row", "10-20", "Serbest el dizinde, sırt düz", "bag-row", "https://www.youtube.com/watch?v=dFzUjzfih7k")
      ] },
      lateral: { p: "lateral", sets: 3, opts: [
        h(["dumbbell"], "Dambıl lateral raise", "12-15", "", "", "https://www.youtube.com/watch?v=PzsMitRdI_8"),
        h(["band"], "Bant lateral raise", "12-20", "", "", "https://www.youtube.com/watch?v=yfNg5sFndbw"),
        h([], "Su şişesiyle lateral raise", "15-25", "1,5-5 litre", "bag-lat", "https://www.youtube.com/watch?v=PzsMitRdI_8")
      ] },
      rear: { p: "rear", sets: 3, opts: [
        h(["band"], "Bant pull-apart", "15-20", "", "", "https://www.youtube.com/watch?v=eZwnwWMkEL4"),
        h(["dumbbell"], "Eğilerek reverse fly", "12-15", "Gövde yere yakın paralel", "", "https://www.youtube.com/watch?v=3MKmYlhxgOo"),
        h([], "Su şişesiyle reverse fly", "15-25", "", "", "https://www.youtube.com/watch?v=3MKmYlhxgOo")
      ] },
      biceps: { p: "curl", sets: 3, opts: [
        h(["dumbbell", "bench"], "Incline dambıl curl", "8-12", "", "", "https://www.youtube.com/watch?v=aG7CXiKxepw"),
        h(["dumbbell"], "Dambıl curl", "8-12", "", "db-curl", "https://www.youtube.com/watch?v=6DeLZ6cbgWQ"),
        h(["band"], "Bant curl", "10-20", "", "", "https://www.youtube.com/watch?v=G-rS3GFslts"),
        h(["pullup"], "Dar chin-up", "5-10", "", "", "https://www.youtube.com/watch?v=e1YSApl-QcM"),
        h([], "Çantayla curl", "10-20", "", "bag-curl", "https://www.youtube.com/watch?v=6DeLZ6cbgWQ")
      ] },
      triceps: { p: "tri", sets: 3, opts: [
        h(["dumbbell"], "Baş üstü dambıl extension", "8-12", "", "", "https://www.youtube.com/watch?v=-Vyt2QdsR7E"),
        h(["band"], "Baş üstü bant extension", "10-20", "", "", "https://www.youtube.com/watch?v=8-q04odgg4M"),
        h([], "Elmas şınav", "6-15", "Dirsekler gövdeye yakın", "diamond", "https://www.youtube.com/watch?v=kGhDnFwMY3E")
      ] },
      calf: { p: "calf", sets: 4, opts: [
        h(["dumbbell"], "Dambılla tek bacak calf raise", "10-15", "Basamakta, diz düz", "calf-bw", "https://www.youtube.com/watch?v=ElcvJ0kjt6c"),
        h([], "Tek bacak calf raise", "12-25", "Basamakta, diz düz", "calf-bw", "https://www.youtube.com/watch?v=ElcvJ0kjt6c")
      ] },
      abs: { p: "abs", sets: 3, opts: [
        h(["abroller"], "Ab roller", "6-15", "Bel çukurlaşmasın", "", "https://www.youtube.com/watch?v=A3uK5TPzHq8"),
        h(["pullup"], "Asılı diz kaldırma", "8-15", "Pelvisi kıvır", "", "https://www.youtube.com/watch?v=l7OroezzX9k"),
        h([], "Ters crunch", "10-20", "", "rev-crunch", "https://www.youtube.com/watch?v=XY8KzdDcMFg")
      ] }
    },
    splits: {
      3: { title: "3 gün tüm vücut", schedule: "1. hafta A-B-A, 2. hafta B-A-B", plan: [
        { title: "A günü", x: 1.5, s: ["quad", "push", "vpull", "legcurl", "lateral", "biceps", "calf"] },
        { title: "B günü", x: 1.5, s: ["hinge", "push2", "row", "rf", "rear", "triceps", "abs"] }] },
      4: { title: "4 gün üst / alt", schedule: "Pzt üst, Sal alt, Per üst, Cum alt", plan: [
        { title: "Üst 1", x: 1, s: ["push", "row", "push2", "lateral", "triceps", "biceps"] },
        { title: "Alt 1", x: 1, s: ["quad", "legcurl", "rf", "calf", "abs"] },
        { title: "Üst 2", x: 1, s: ["vpull", "push", "row", "rear", "lateral", "biceps", "triceps"] },
        { title: "Alt 2", x: 1, s: ["hinge", "quad", "legcurl", "calf", "abs"] }] }
    }
  };

  // ---------- Program oluşturucu ----------
  // Hareket kategorileri. c: bileşik (true) ise dinlenme 2-3 dk, izole 1,5-2 dk varsayılır.
  const cats = {
    yatay: { name: "Yatay itiş", p: "press", c: true }, egimli: { name: "Eğimli itiş", p: "press", c: true }, dikeyit: { name: "Omuz press", p: "ohp", c: true },
    fly: { name: "Göğüs izole", p: "fly" }, dikeycek: { name: "Dikey çekiş", p: "vpull", c: true }, yataycek: { name: "Yatay çekiş", p: "row", c: true },
    latiz: { name: "Lat izole", p: "pullover" }, yan: { name: "Yan omuz", p: "lateral" }, arka: { name: "Arka omuz", p: "rear" }, trap: { name: "Trapez", p: "shrug" },
    diz: { name: "Diz baskın (squat)", p: "squat", c: true }, quad: { name: "Quad izole", p: "ext" }, mentese: { name: "Kalça menteşe", p: "hinge", c: true },
    legcurl: { name: "Leg curl", p: "legcurl" }, kalca: { name: "Kalça", p: "glute" }, kalf: { name: "Kalf", p: "calf" },
    biceps: { name: "Biceps", p: "curl" }, triceps: { name: "Triceps", p: "tri" }, karin: { name: "Karın", p: "abs" }, onkol: { name: "Önkol", p: "fore" }
  };
  const equip = [["bar", "Barbell"], ["dambil", "Dambıl ve bench"], ["makine", "Makine ve smith"], ["kablo", "Kablo istasyonu"], ["ara", "Barfiks barı, paralel bar, ab roller"], ["vucut", "Vücut ağırlığı (ekipmansız)"]];
  // x(id, ad, kategori, kalıp, ekipman, tekrar, not)
  const x = (id, name, cat, p, eq, reps, note = "") => ({ id, name, cat, p, eq, reps, note });
  const lib = [
    x("bench", "Bench press", "yatay", "press", "bar", "5-8", "Göğüste kontrollü iniş"),
    x("db-bench", "Düz dambıl press", "yatay", "press", "dambil", "8-12", "Altta göğüs esnesin"),
    x("m-chest", "Makine chest press", "yatay", "press", "makine", "8-12", "Esnemede kontrol"),
    x("smith-bench", "Smith bench press", "yatay", "press", "makine", "6-10", ""),
    x("pushup", "Derin şınav", "yatay", "press", "vucut", "8-20", "Eller yükseltilmiş, göğüs tam insin"),
    x("dips", "Paralel bar dips", "yatay", "press", "ara", "6-12", "Gövde hafif öne eğik"),
    x("inc-bench", "Incline bench press", "egimli", "press", "bar", "6-10", "Bench 30 derece civarı"),
    x("inc-db", "Incline dambıl press", "egimli", "press", "dambil", "8-12", "Bench 30 derece civarı"),
    x("inc-smith", "Incline smith press", "egimli", "press", "makine", "6-10", "Bench 30 derece civarı"),
    x("m-inc", "Makine incline press", "egimli", "press", "makine", "8-12", ""),
    x("decl-push", "Ayaklar yüksekte şınav", "egimli", "press", "vucut", "8-20", ""),
    x("ohp", "Ayakta overhead press", "dikeyit", "ohp", "bar", "5-8", "Kalçayı sık, beli bükme"),
    x("db-ohp", "Oturarak dambıl omuz press", "dikeyit", "ohp", "dambil", "8-12", "Bench 70-80 derece"),
    x("m-ohp", "Makine omuz press", "dikeyit", "ohp", "makine", "8-12", ""),
    x("pike", "Pike şınav", "dikeyit", "ohp", "vucut", "6-15", "Ayaklar yükseldikçe zorlaşır"),
    x("pecdeck", "Pec deck fly", "fly", "fly", "makine", "10-15", "Esnemede kontrol"),
    x("cable-fly", "Kablo fly", "fly", "fly", "kablo", "10-15", "Makaralar omuz hizasında"),
    x("bw-fly", "Geniş tutuşlu derin şınav", "fly", "fly", "vucut", "8-20", "Eller omuzdan geniş, göğüs esnesin"),
    x("db-fly", "Dambıl fly", "fly", "fly", "dambil", "10-15", "Dirsekler hafif bükük"),
    x("towel-pd", "Yüzüstü havlu çekişi", "dikeycek", "vpull", "vucut", "10-15", "Havluyu gergin tut, dirsekleri kaburgaya çek"),
    x("pullup", "Barfiks", "dikeycek", "vpull", "ara", "5-10", "Altta tam açıl; gerekirse bant desteği"),
    x("chinup", "Chin-up", "dikeycek", "vpull", "ara", "5-10", "Avuç içi sana dönük"),
    x("lpd-wide", "Geniş lat pulldown", "dikeycek", "vpull", "kablo", "8-12", "Dirsekleri kalçaya doğru çek"),
    x("lpd-close", "Dar / nötr tutuş pulldown", "dikeycek", "vpull", "kablo", "8-12", ""),
    x("lpd-single", "Tek kol kablo pulldown", "dikeycek", "vpull", "kablo", "10-15", "Kolu gövdeye yaklaştır"),
    x("m-pulldown", "Makine pulldown", "dikeycek", "vpull", "makine", "8-12", ""),
    x("csr-db", "Göğüs destekli dambıl row", "yataycek", "row", "dambil", "8-12", "Gövde pede yaslı"),
    x("db-row", "Tek kol dambıl row", "yataycek", "row", "dambil", "8-12", "Serbest el destekte, dirsek kalçaya"),
    x("bb-row", "Barbell row", "yataycek", "row", "bar", "6-10", "Gövde sabit, zıplatma"),
    x("tbar-wide", "T-bar row, geniş tutuş", "yataycek", "wrow", "bar", "8-12", "Dirsekler yana"),
    x("cable-row", "Oturarak kablo row", "yataycek", "row", "kablo", "8-12", "Dirsek yakın"),
    x("cable-row-w", "Geniş kablo row", "yataycek", "wrow", "kablo", "10-15", "Dirsekler yana açık"),
    x("m-row", "Makine row (göğüs destekli)", "yataycek", "row", "makine", "8-12", "Kayış kullanabilirsin"),
    x("bag-row", "Çantayla tek kol row", "yataycek", "row", "vucut", "10-20", "Serbest el dizinde, sırt düz"),
    x("inv-row", "Ters row", "yataycek", "row", "ara", "6-15", "Ayaklar uzaklaştıkça zorlaşır"),
    x("cable-po", "Kablo pullover", "latiz", "pullover", "kablo", "10-15", "Kollar hafif bükük, yukarıda esnet"),
    x("db-po", "Dambıl pullover", "latiz", "pullover", "dambil", "10-15", ""),
    x("bag-po", "Çantayla pullover (yerde)", "latiz", "pullover", "vucut", "12-20", "Sırt yerde, çantayı baş arkasına indir"),
    x("m-po", "Makine pullover", "latiz", "pullover", "makine", "10-15", ""),
    x("db-lat", "Dambıl lateral raise", "yan", "lateral", "dambil", "12-20", "Savurmadan, kollar hafif önde"),
    x("cable-lat", "Kablo lateral raise", "yan", "lateral", "kablo", "12-20", "Makara bilek hizasında"),
    x("m-lat", "Makine lateral raise", "yan", "lateral", "makine", "12-20", ""),
    x("bag-lat", "Çanta ya da su şişesiyle lateral raise", "yan", "lateral", "vucut", "15-25", "1,5-5 litre şişe yeterli"),
    x("cs-lat", "Göğüs destekli lateral raise", "yan", "lateral", "dambil", "12-20", "Eğimli bench'e yaslı"),
    x("rev-pec", "Reverse pec deck", "arka", "rear", "makine", "12-20", "Kolları dışa aç"),
    x("facepull", "Face pull", "arka", "rear", "kablo", "12-20", ""),
    x("cable-rf", "Kablo reverse fly", "arka", "rear", "kablo", "12-20", ""),
    x("prone-yt", "Yüzüstü Y-T kaldırma", "arka", "rear", "vucut", "10-15", "Başparmaklar yukarı, kürek kemiklerini sık"),
    x("db-rf", "Eğilerek dambıl reverse fly", "arka", "rear", "dambil", "12-20", "Gövde yere yakın paralel"),
    x("db-shrug", "Dambıl shrug", "trap", "shrug", "dambil", "10-15", "Üstte 1 sn bekle"),
    x("bb-shrug", "Barbell shrug", "trap", "shrug", "bar", "8-12", ""),
    x("bag-shrug", "Çantayla shrug", "trap", "shrug", "vucut", "12-20", "Üstte 1 sn bekle"),
    x("kelso", "Kelso shrug", "trap", "shrug", "makine", "10-15", "Göğüs pede yaslı, kürek kemiklerini sık"),
    x("squat", "Back squat", "diz", "squat", "bar", "5-8", "Kontrol edebildiğin en derin nokta"),
    x("front-sq", "Front squat", "diz", "squat", "bar", "5-8", "Gövde dik"),
    x("hack", "Hack squat", "diz", "squat", "makine", "6-10", "Tam derinlik"),
    x("legpress", "Leg press", "diz", "squat", "makine", "8-12", "Bel pedden kalkmasın"),
    x("smith-sq", "Smith squat", "diz", "squat", "makine", "6-10", ""),
    x("goblet", "Goblet squat", "diz", "squat", "dambil", "8-15", "Topuk hafif yüksekte"),
    x("bss", "Bulgarian split squat", "diz", "squat", "dambil", "8-12", "Arka ayak bench'te"),
    x("split-bw", "Split squat (vücut ağırlığı)", "diz", "squat", "vucut", "10-20", ""),
    x("legext", "Leg extension", "quad", "ext", "makine", "10-15", "Sırtlığı geriye al"),
    x("rev-nordic", "Reverse nordic", "quad", "ext", "vucut", "6-12", "Dizler yumuşak zeminde"),
    x("sissy", "Sissy squat", "quad", "ext", "vucut", "8-15", "Destek tutarak"),
    x("rdl", "Romanian deadlift", "mentese", "hinge", "bar", "6-10", "Kalçayı geriye it, sırt düz"),
    x("db-rdl", "Dambıl Romanian deadlift", "mentese", "hinge", "dambil", "8-12", ""),
    x("sldl", "Stiff-leg deadlift", "mentese", "hinge", "bar", "6-10", ""),
    x("deadlift", "Deadlift", "mentese", "hinge", "bar", "3-6", "Bar bacağa yakın"),
    x("sl-rdl", "Tek bacak Romanian deadlift", "mentese", "hinge", "vucut", "8-15", "Duvardan destek al, çantayla ağırlaştır"),
    x("seated-lc", "Oturarak leg curl", "legcurl", "legcurl", "makine", "8-12", "Kalça bükülü, kas uzun boyda"),
    x("lying-lc", "Yüzüstü leg curl", "legcurl", "legcurl", "makine", "8-12", "Oturarak olanı varsa onu seç"),
    x("nordic", "Nordic curl", "legcurl", "legcurl", "ara", "4-8", "İnişi yavaş yap"),
    x("slide-lc", "Havluyla kayan leg curl", "legcurl", "legcurl", "vucut", "6-12", "Kalça yukarıda"),
    x("hipthrust", "Hip thrust", "kalca", "glute", "bar", "8-12", "Üstte tam kilitle"),
    x("m-thrust", "Makine hip thrust", "kalca", "glute", "makine", "8-12", ""),
    x("backext", "45 derece back extension", "kalca", "back", "makine", "10-15", "Kalçadan bükül"),
    x("kickback", "Kablo glute kickback", "kalca", "glute", "kablo", "12-15", ""),
    x("abductor", "Abduktör makinesi", "kalca", "glute", "makine", "12-20", "Gövde öne eğik"),
    x("bridge", "Tek bacak glute bridge", "kalca", "glute", "vucut", "10-20", ""),
    x("calf-stand", "Ayakta calf raise (makine)", "kalf", "calf", "makine", "10-15", "Diz düz, altta 1 sn bekle"),
    x("calf-lp", "Leg press'te calf raise", "kalf", "calf", "makine", "10-15", "Diz düz"),
    x("calf-db", "Dambılla tek bacak calf raise", "kalf", "calf", "dambil", "10-15", "Basamakta, diz düz"),
    x("calf-bw", "Tek bacak calf raise", "kalf", "calf", "vucut", "12-25", "Basamakta, diz düz"),
    x("calf-seat", "Oturarak calf raise", "kalf", "calf", "makine", "12-20", "Yalnızca soleus için ek"),
    x("bb-curl", "Barbell curl", "biceps", "curl", "bar", "8-12", ""),
    x("ez-preacher", "EZ bar preacher curl", "biceps", "curl", "bar", "8-12", "Altta tam açıl"),
    x("db-curl", "Dambıl curl", "biceps", "curl", "dambil", "8-12", ""),
    x("inc-curl", "Incline dambıl curl", "biceps", "curl", "dambil", "8-12", "Altta tam açıl"),
    x("db-preacher", "Dambıl preacher curl", "biceps", "curl", "dambil", "8-12", ""),
    x("cable-curl", "Kablo curl", "biceps", "curl", "kablo", "10-15", ""),
    x("bayes", "Arkadan kablo curl (Bayesian)", "biceps", "curl", "kablo", "10-15", "Kol gövdenin arkasında"),
    x("m-preacher", "Makine preacher curl", "biceps", "curl", "makine", "8-12", ""),
    x("bag-curl", "Çantayla curl", "biceps", "curl", "vucut", "10-20", "Çantayı iki elden tut, dirsek sabit"),
    x("hammer", "Hammer curl", "biceps", "hammer", "dambil", "10-15", "Brachialis ve önkol"),
    x("rope-hammer", "Halatla hammer curl", "biceps", "hammer", "kablo", "10-15", ""),
    x("oh-cable", "Baş üstü kablo triceps extension", "triceps", "tri", "kablo", "8-12", "Uzun baş odaklı"),
    x("oh-db", "Baş üstü dambıl triceps extension", "triceps", "tri", "dambil", "8-12", "Uzun baş odaklı"),
    x("pushdown", "Triceps pushdown", "triceps", "tri", "kablo", "10-15", "Gövde sabit"),
    x("skull", "EZ bar skull crusher", "triceps", "tri", "bar", "8-12", "Baş arkasına kontrollü iniş"),
    x("db-skull", "Dambıl skull crusher", "triceps", "tri", "dambil", "8-12", ""),
    x("cgbp", "Dar tutuş bench press", "triceps", "cgbp", "bar", "6-10", "Eller omuz genişliği"),
    x("diamond", "Elmas şınav", "triceps", "tri", "vucut", "6-15", "Eller göğüs altında birleşik, dirsekler gövdeye yakın"),
    x("bench-dip", "Bench'te triceps dip", "triceps", "tri", "dambil", "10-20", ""),
    x("cable-crunch", "Kablo crunch", "karin", "abs", "kablo", "10-15", "Ağırlığı kademeli artır"),
    x("m-crunch", "Makine crunch", "karin", "abs", "makine", "10-15", ""),
    x("abroller", "Ab roller", "karin", "abs", "ara", "6-15", "Bel çukurlaşmasın"),
    x("hlr", "Asılı bacak kaldırma", "karin", "abs", "ara", "8-15", "Pelvisi kıvır"),
    x("rev-crunch", "Ters crunch", "karin", "abs", "vucut", "10-20", ""),
    x("w-crunch", "Ağırlıklı decline crunch", "karin", "abs", "dambil", "10-15", ""),
    x("wrist-curl", "Bilek curl", "onkol", "fore", "dambil", "12-20", ""),
    x("wrist-ext", "Bilek extension", "onkol", "fore", "dambil", "12-20", ""),
    x("bag-wrist", "Çantayla bilek curl", "onkol", "fore", "vucut", "15-25", "Önkol dizde")
  ];
  P.cgbp = { triceps: 1, gogus: 0.5 };

  // Şablon: her gün kategori yuvalarından oluşur. s(kategori, set, tercih edilen hareket)
  // Hareket başına teknik ipuçları (uygulama önerisi; antrenör pratiği).
  const tech = {
    "towel-pd": ["Yüzüstü yat, havluyu iki elle gergin tut", "Kolları ileri uzat, dirsekleri kaburgaya çek", "Kürek kemiklerini aşağı ve geriye sık"],
    "bag-row": ["Bir el ve diz kendi bacağında, sırt düz", "Çantayı kalçaya doğru çek", "Gövdeyi döndürme"],
    "diamond": ["Başparmak ve işaret parmakları üçgen yapsın", "Dirsekler gövdeye yakın insin", "Gövde tek parça, kalça düşmesin"],
    "bw-fly": ["Eller omuz genişliğinin dışında", "Göğüs yere yakın insin", "Dirsekler hafif bükük"],
    "bag-po": ["Sırt yerde, dizler bükük", "Çantayı baş arkasına kontrollü indir", "Kollar hafif bükük ve sabit"],
    "bag-lat": ["Kollar gövdenin hafif önünde", "Omuz hizasına kadar kaldır", "Savurma"],
    "prone-yt": ["Yüzüstü yat, alın havlu üstünde", "Kolları Y sonra T şeklinde kaldır", "Kürek kemiklerini sık, beli bükme"],
    "bag-shrug": ["Çantayı iki elden tut", "Omuzları kulaklara doğru kaldır", "Üstte bekle"],
    "bag-curl": ["Dirsekler gövde yanında", "Çantayı göğse doğru kıvır", "Yavaş indir"],
    "sl-rdl": ["Gerekirse bir elle duvara dokun", "Kalçayı geriye it, sırt düz", "Arka bacak gövdeyle aynı çizgide"],
    "bag-wrist": ["Önkol dizin üstünde", "Bileği tam aç ve kapat", "Hafif yükle başla"],
    "bench": ["Kürek kemiklerini sık, ayaklar yerde", "Bar göğsün alt kısmına insin", "Dirsekler gövdeye 45-70 derece"],
    "db-bench": ["Dambıllar göğüs hizasına kadar insin", "Bilekler dirseklerin üstünde", "Üstte dambılları çarpıştırma"],
    "m-chest": ["Kollar göğüs ortası hizasında", "İnişte göğüs esnesin, sırt pedde", "Kilitlemeden ritmi koru"],
    "smith-bench": ["Bar göğsün alt kısmına insin", "Bench'i barın altına göre ayarla", "Kürek kemikleri sıkılı"],
    "dips": ["Gövde hafif öne eğik", "Omuz dirsek hizasına kadar in", "Omuz ağrıyorsa derinliği azalt"],
    "pushup": ["Gövde tek parça, kalça düşmesin", "Göğüs yere ya da kitaba değsin", "Dirsekler gövdeye 45 derece"],
    "inc-bench": ["Bench 30 derece civarı", "Bar köprücük kemiğinin altına insin", "Kürek kemikleri sıkılı"],
    "inc-db": ["Bench 30 derece civarı", "Dambıllar göğsün üst kısmına insin", "Bilekler dirseklerin üstünde"],
    "inc-smith": ["Bench 30 derece, bar üst göğse insin", "Kalçayı pedden kaldırma", "Kilitlemeden devam et"],
    "m-inc": ["Koltuğu tutamaklar üst göğüs hizasında olacak şekilde ayarla", "İnişte göğüs esnesin", "Kontrollü tempo"],
    "decl-push": ["Ayaklar merdivenin ilk basamağında, gövde düz", "Göğüs tam insin", "Ayak yükseldikçe zorlaşır"],
    "ohp": ["Kalçayı ve karnı sık, beli bükme", "Bar yüzünün önünden geçsin", "Üstte baş barın altına girsin"],
    "db-ohp": ["Bench 70-80 derece", "Dambıllar kulak hizasına insin", "Beli bench'ten ayırma"],
    "m-ohp": ["Tutamaklar omuz hizasından başlasın", "Bel pedde", "Kontrollü iniş"],
    "pike": ["Kalça yukarıda, gövde ters V", "Baş ellerin önüne insin", "Ayaklar yükseldikçe zorlaşır"],
    "pecdeck": ["Kollar omuz hizasında", "Geride esnemeyi kontrol et", "Önde sıkmak için kolları üst üste geçirme"],
    "cable-fly": ["Makaralar omuz hizasında", "Dirsekler hafif bükük ve sabit", "Esnemede yavaşla"],
    "db-fly": ["Dirsekler hafif bükük ve sabit", "Omuz hizasının altına inme", "Üstte dambıllar değmesin"],
    "pullup": ["Tam asılıdan başla", "Dirsekleri kalçaya doğru çek", "Gerekirse bant desteği"],
    "chinup": ["Avuç içi sana dönük, omuz genişliği", "Çene barı geçsin", "Altta tam açıl"],
    "lpd-wide": ["Bar köprücük kemiğine insin", "Gövde hafif geride, sallanma", "Üstte kollar tam açılsın"],
    "lpd-close": ["Dirsekler gövdeye yakın", "Tutamak göğse insin", "Üstte omuzlar yükselsin"],
    "lpd-single": ["Makara kolun hizasında", "Dirseği kalçaya getir", "Üstte lat esnesin"],
    "m-pulldown": ["Diz pedini sıkı ayarla", "Dirsekleri aşağı çek", "Kontrollü bırak"],
    "csr-db": ["Göğüs pede yaslı kalsın", "Dirsekleri kalçaya doğru çek", "Altta kollar tam açılsın"],
    "db-row": ["Serbest el ve diz bench'te, sırt düz", "Dambılı kalçaya doğru çek", "Gövdeyi döndürme"],
    "bb-row": ["Gövde 30-45 derece öne eğik, sırt düz", "Barı karın üstüne çek", "Gövdeyle zıplatma"],
    "tbar-wide": ["Göğüs destekli ise pede yaslan", "Dirsekler yana açık", "Kürek kemiklerini sık"],
    "cable-row": ["Gövde dik, sallanma", "Tutamağı karına çek", "Önde kürek kemikleri açılsın"],
    "cable-row-w": ["Geniş tutamak, dirsekler yana", "Göğüs hizasına çek", "Arka omuz ve üst sırt hisset"],
    "m-row": ["Göğüs pede yaslı", "Dirsekleri arkaya çek", "Kayış kullanabilirsin"],
    "inv-row": ["Gövde tek parça", "Göğsü bara çek", "Ayaklar ileri gittikçe zorlaşır"],
    "cable-po": ["Kollar hafif bükük ve sabit", "Tutamağı kalçaya indir", "Üstte lat esnesin"],
    "db-po": ["Sırt bench'te, kalça aşağıda", "Dambılı baş arkasına kontrollü indir", "Dirsekleri sabit tut"],
    "m-po": ["Dirsekler pedde", "Tam hareket açıklığı", "Kontrollü tempo"],
    "db-lat": ["Kollar gövdenin hafif önünde", "Dirsekleri yana kaldır, omuz hizası yeter", "Savurma"],
    "cable-lat": ["Makara bilek hizasında", "Kolu gövdenin önünden çapraz başlat", "Altta da gerilim kalsın"],
    "m-lat": ["Omuz eklemi makine ekseninde", "Dirseklerle it", "Kontrollü iniş"],
    "cs-lat": ["Eğimli bench'e göğüsle yaslan", "Kolları yana kaldır", "Gövdeyle hile yapma"],
    "rev-pec": ["Kollar omuz hizasında", "Kolları dışa aç, dirsekler hafif bükük", "Kürek kemiklerini fazla sıkma"],
    "facepull": ["Makara yüz hizasında, halat", "Ellerini kulaklara doğru çek", "Dirsekler yüksek"],
    "cable-rf": ["Kablolar çapraz, omuz hizasında", "Kolları geniş yay çizerek aç", "Gövde sabit"],
    "db-rf": ["Gövde yere yakın paralel, sırt düz", "Kolları yana aç", "Hafif ağırlık, kontrol"],
    "db-shrug": ["Omuzları kulaklara doğru kaldır", "Üstte 1 sn bekle", "Omuzları döndürme"],
    "bb-shrug": ["Bar uyluk önünde", "Düz yukarı kaldır", "Zıplatma"],
    "kelso": ["Göğüs pede yaslı", "Kolları düz tut, kürek kemiklerini birbirine sık", "Üstte bekle"],
    "squat": ["Ayaklar omuz genişliği, uçlar hafif dışa", "Dizler ayak ucu yönünde", "Kontrol edebildiğin en derin noktaya in"],
    "front-sq": ["Dirsekler yüksek, bar ön omuzda", "Gövde dik", "Derin in"],
    "hack": ["Sırt pedde, ayaklar orta", "Derin in, dizler öne gidebilir", "Kalça pedden kalkmasın"],
    "legpress": ["Bel pedden kalkmasın", "Dizler ayak yönünde", "Altta kontrol, kilitleme"],
    "smith-sq": ["Ayaklar barın hafif önünde", "Derin in", "Gövde dik"],
    "goblet": ["Dambıl göğüste", "Dirsekler dizlerin arasına insin", "Topuk hafif yüksekte olabilir"],
    "bss": ["Arka ayak bench'te", "Ön diz ayak yönünde", "Gövde hafif öne: kalça; dik: quad"],
    "split-bw": ["Adımı geniş al", "Arka diz yere yaklaşsın", "Gövde dik"],
    "legext": ["Sırtlığı geriye al", "Üstte 1 sn sık", "Kalça koltuktan kalkmasın"],
    "rev-nordic": ["Dizler yumuşak zeminde", "Kalça açık, gövde tek parça", "Gidebildiğin kadar geriye"],
    "sissy": ["Bir yere tutun", "Dizler öne, topuklar kalksın", "Kalça açık kalsın"],
    "rdl": ["Dizler hafif bükük ve sabit", "Kalçayı geriye it, bar bacağa yakın", "Sırt düz; hamstring gerilince dur"],
    "db-rdl": ["Dambıllar bacağa yakın", "Kalçayı geriye it", "Sırt düz"],
    "sldl": ["Dizler neredeyse düz", "Bar bacağa yakın", "Sırt düz kalırken in"],
    "deadlift": ["Bar ayak ortasının üstünde", "Barı bacağa yakın tut, sırt düz", "Kalça ve omuz birlikte yükselsin"],
    "seated-lc": ["Uyluk pedini sıkı ayarla", "Tam aç, kontrollü kapat", "Kalça bükülü kalsın"],
    "lying-lc": ["Kalça pedde kalsın", "Tam aç", "Savurma"],
    "nordic": ["Dizler sabit, ayaklar tutulu", "İnişi olabildiğince yavaş yap", "Ellerle yerden it"],
    "slide-lc": ["Kalça yukarıda", "Topukları kalçaya çek", "Yavaş uzat"],
    "hipthrust": ["Sırtın üst kısmı bench'te", "Üstte kalçayı tam kilitle, beli bükme", "Çene hafif içeride"],
    "m-thrust": ["Kemer kalçada", "Üstte tam kilitle", "Kontrollü iniş"],
    "backext": ["Pedi kalça kemiğinin altına ayarla", "Kalçadan bükül", "Üstte beli aşırı bükme"],
    "kickback": ["Gövde öne eğik ve sabit", "Bacağı geriye it", "Beli bükme"],
    "abductor": ["Gövde öne eğik", "Dizleri dışa it", "Kontrollü dönüş"],
    "bridge": ["Topuk kalçaya yakın", "Tek bacakla kalçayı kaldır", "Üstte sık"],
    "calf-stand": ["Diz düz", "Altta 1 sn esne", "Üstte tam yüksel"],
    "calf-lp": ["Diz düz", "Parmak ucu platform kenarında", "Altta esne"],
    "calf-db": ["Basamakta, diz düz", "Altta esne", "Duvardan destek al"],
    "calf-bw": ["Basamakta, diz düz", "Altta esne, üstte bekle", "Tek bacak"],
    "calf-seat": ["Diz bükülü: soleus çalışır", "Altta esne", "Ayakta çalışmaya ek olarak"],
    "bb-curl": ["Dirsekler gövde yanında sabit", "Gövdeyle savurma", "Altta tam aç"],
    "ez-preacher": ["Koltuk kol pedi koltuk altında", "Altta tam aç ama kontrollü", "Omzu öne getirme"],
    "db-curl": ["Dirsek sabit", "Yukarıda bileği hafif dışa çevir", "Altta tam aç"],
    "inc-curl": ["Bench 45-60 derece", "Kollar gövdenin arkasında asılı", "Altta tam esne"],
    "db-preacher": ["Tek kol, kol pedde", "Altta tam aç", "Kontrollü"],
    "cable-curl": ["Dirsekler sabit", "Makara alçakta", "Sürekli gerilim"],
    "bayes": ["Makaranın önünde dur, kol gövdenin arkasında", "Dirsek sabit", "Altta biceps esnesin"],
    "m-preacher": ["Kol pedde, omuz sabit", "Altta tam aç", "Kontrollü"],
    "hammer": ["Avuç içleri birbirine dönük", "Dirsek sabit", "Savurma"],
    "rope-hammer": ["Halat, avuçlar karşılıklı", "Dirsekler gövde yanında", "Üstte sık"],
    "oh-cable": ["Makaraya sırtını dön, kollar baş üstünde", "Dirsekler sabit, altta tam esne", "Kilitle"],
    "oh-db": ["Dambılı iki elle tut", "Baş arkasına derin in", "Dirsekler dar"],
    "pushdown": ["Dirsekler gövde yanında sabit", "Altta tam kilitle", "Gövdeyle bastırma"],
    "skull": ["Bar alına ya da baş arkasına insin", "Dirsekler sabit", "Kontrollü iniş"],
    "db-skull": ["Dambıllar başın yanına insin", "Dirsekler sabit", "Kontrollü"],
    "cgbp": ["Eller omuz genişliği", "Dirsekler gövdeye yakın", "Bar göğsün altına insin"],
    "bench-dip": ["Eller bench'te, kalça bench'e yakın", "Dirsekleri geriye bük", "Omuz ağrıyorsa yapma"],
    "cable-crunch": ["Diz çök, halat baş yanında", "Kalçayı değil gövdeyi bük", "Kaburgaları kalçaya getir"],
    "m-crunch": ["Gövdeyi bük, kollarla çekme", "Altta esne", "Ağırlığı kademeli artır"],
    "abroller": ["Kalçayı sık, beli çukurlaştırma", "Gidebildiğin kadar ileri", "Dizden başla"],
    "hlr": ["Pelvisi yukarı kıvır", "Sallanma", "Diz bükük başla, sonra düz bacak"],
    "rev-crunch": ["Kalçayı yerden kaldır", "Bacakları savurma", "Yavaş indir"],
    "w-crunch": ["Ağırlık göğüste", "Gövdeyi bük, boyundan çekme", "Kontrollü"],
    "wrist-curl": ["Önkol bench'te", "Bileği tam aç ve kapat", "Hafif ağırlık"],
    "wrist-ext": ["Önkol bench'te, avuç aşağı", "Bileği yukarı kaldır", "Hafif ağırlık"]
  };
  // Ağrıyan bölgede sık sorun çıkaran hareketler. Ağrıyı artırmayan seçeneği seç.
  const injury = {
    omuz: { name: "Omuz", ids: ["bench", "dips", "ohp", "pike", "db-fly", "skull", "bench-dip", "bb-row", "pullup", "lpd-wide", "db-ohp", "inc-bench", "smith-bench", "db-po", "oh-db"] },
    bel: { name: "Bel", ids: ["squat", "front-sq", "deadlift", "rdl", "sldl", "bb-row", "ohp", "smith-sq", "backext", "db-rdl", "tbar-wide", "hipthrust", "goblet", "abroller"] },
    diz: { name: "Diz", ids: ["squat", "front-sq", "hack", "smith-sq", "goblet", "bss", "split-bw", "legext", "rev-nordic", "sissy", "legpress"] },
    dirsek: { name: "Dirsek", ids: ["skull", "db-skull", "cgbp", "dips", "bench-dip", "oh-db", "bb-curl", "chinup", "ez-preacher", "db-preacher", "m-preacher"] },
    bilek: { name: "Bilek", ids: ["bench", "front-sq", "bb-curl", "pushup", "decl-push", "pike", "dips", "wrist-curl", "wrist-ext", "skull"] }
  };

  // s(kategori, set, tercih edilen hareket, tekrar aralığı)
  const s = (cat, sets, pref, reps) => ({ cat, sets, pref, reps });
  const templates = [
    { id: "fb3", name: "Tüm vücut, 3 gün", days: 3, level: "Yeni başlayan", desc: "Her kas haftada üç kez, az setle. Hareketleri sık tekrar ettiğin için teknik hızlı oturur.", schedule: "Pzt, Çar, Cum", plan: [
      { title: "A günü", ex: [s("diz", 3, "squat"), s("yatay", 3, "bench"), s("dikeycek", 3, "lpd-wide"), s("legcurl", 2), s("yan", 2), s("triceps", 2, "oh-cable")] },
      { title: "B günü", ex: [s("mentese", 3, "rdl"), s("egimli", 3, "inc-db"), s("yataycek", 3, "cable-row-w"), s("quad", 2), s("arka", 2), s("biceps", 2, "inc-curl"), s("kalf", 3)] },
      { title: "C günü", ex: [s("diz", 3, "legpress"), s("dikeyit", 2, "db-ohp"), s("dikeycek", 3, "lpd-close"), s("legcurl", 2), s("yan", 2), s("karin", 3), s("kalf", 3)] }] },
    { id: "fb2", name: "Tüm vücut, 2 gün", days: 2, level: "Yeni başlayan", desc: "Haftada iki seansla her kasa iki kez dokunur. İlk yıllar ve yoğun dönemler için yeterli; ilerledikçe 3-4 güne geç.", schedule: "Pzt, Per", plan: [
      { title: "A günü", ex: [s("diz", 3, "squat"), s("yatay", 3, "bench"), s("dikeycek", 3, "lpd-wide"), s("legcurl", 3), s("yan", 3), s("triceps", 2, "oh-cable"), s("kalf", 4)] },
      { title: "B günü", ex: [s("mentese", 3, "rdl"), s("egimli", 3, "inc-db"), s("yataycek", 3, "cable-row-w"), s("quad", 3), s("arka", 2), s("biceps", 3, "inc-curl"), s("karin", 3)] }] },
    { id: "ul4", name: "Üst / alt, 4 gün", days: 4, level: "Orta", desc: "Her bölge haftada iki kez. Seans süresi makul, toparlanma için üç boş gün.", schedule: "Pzt üst, Sal alt, Per üst, Cum alt", plan: [
      { title: "Üst 1", ex: [s("yatay", 3, "bench"), s("yataycek", 3, "csr-db"), s("dikeyit", 2, "db-ohp"), s("dikeycek", 3, "lpd-wide"), s("yan", 3), s("triceps", 2, "oh-cable"), s("biceps", 2, "inc-curl")] },
      { title: "Alt 1", ex: [s("diz", 3, "squat"), s("legcurl", 3), s("quad", 2), s("kalca", 2, "hipthrust"), s("kalf", 4), s("karin", 3)] },
      { title: "Üst 2", ex: [s("egimli", 3, "inc-smith"), s("dikeycek", 3, "pullup"), s("yataycek", 3, "cable-row-w"), s("fly", 2), s("yan", 3), s("arka", 3), s("biceps", 2, "ez-preacher"), s("triceps", 2, "pushdown")] },
      { title: "Alt 2", ex: [s("mentese", 3, "rdl"), s("diz", 3, "legpress"), s("legcurl", 2), s("quad", 2), s("kalf", 4), s("karin", 3, "hlr")] }] },
    { id: "tl4", name: "Gövde / uzuv, 4 gün", days: 4, level: "Orta", desc: "Kollar, sırt ve göğüsten sonra değil bacak günlerinde dinç çalışır. Kollarını öne almak isteyenler için.", schedule: "Pzt gövde, Sal uzuv, Per gövde, Cum uzuv", plan: [
      { title: "Gövde 1", ex: [s("egimli", 3, "inc-db"), s("dikeycek", 3, "lpd-wide"), s("yataycek", 3, "csr-db"), s("fly", 2), s("yan", 3), s("arka", 2)] },
      { title: "Uzuv 1", ex: [s("diz", 3, "hack"), s("legcurl", 3), s("quad", 2), s("kalf", 4), s("biceps", 3, "ez-preacher"), s("triceps", 3, "pushdown"), s("karin", 3)] },
      { title: "Gövde 2", ex: [s("yatay", 3, "m-chest"), s("dikeycek", 3, "lpd-close"), s("yataycek", 3, "cable-row-w"), s("dikeyit", 2, "m-ohp"), s("yan", 3), s("arka", 2)] },
      { title: "Uzuv 2", ex: [s("biceps", 3, "inc-curl"), s("triceps", 3, "oh-cable"), s("mentese", 3, "rdl"), s("diz", 3, "legpress"), s("kalca", 2, "hipthrust"), s("kalf", 4), s("karin", 3)] }] },
    { id: "pplul5", name: "İt / çek / bacak + üst / alt, 5 gün", days: 5, level: "İleri", desc: "Her bölgeye haftada iki kez dokunur, hacmi beş güne yayar. Uyku ve beslenme düzenin oturmuşsa.", schedule: "Pzt it, Sal çek, Çar bacak, Cum üst, Cmt alt", plan: [
      { title: "İt", ex: [s("egimli", 3, "inc-smith"), s("fly", 3), s("dikeyit", 2, "db-ohp"), s("yan", 3, "cable-lat"), s("triceps", 3, "oh-cable")] },
      { title: "Çek", ex: [s("dikeycek", 3, "lpd-wide"), s("yataycek", 3, "csr-db"), s("yataycek", 2, "tbar-wide"), s("arka", 3), s("biceps", 3, "ez-preacher")] },
      { title: "Bacak", ex: [s("diz", 3, "hack"), s("legcurl", 3), s("quad", 3), s("kalf", 4), s("karin", 3)] },
      { title: "Üst", ex: [s("yatay", 3, "m-chest"), s("dikeycek", 3, "lpd-close"), s("yan", 3), s("arka", 2, "cable-rf"), s("triceps", 2, "pushdown"), s("biceps", 2, "inc-curl")] },
      { title: "Alt", ex: [s("mentese", 3, "rdl"), s("diz", 3, "legpress"), s("legcurl", 2), s("kalca", 3, "hipthrust"), s("kalf", 4), s("karin", 3, "hlr")] }] },
    { id: "ppl6", name: "İt / çek / bacak, 6 gün", days: 6, level: "İleri", desc: "İki farklı it, çek ve bacak günü; her kas haftada iki kez. Seanslar kısa, ama toparlanma talebi yüksek.", schedule: "İt A, çek A, bacak A, it B, çek B, bacak B, 1 boş gün", plan: [
      { title: "İt A", ex: [s("yatay", 3, "bench"), s("egimli", 2, "inc-db"), s("yan", 3), s("triceps", 3, "oh-cable")] },
      { title: "Çek A", ex: [s("dikeycek", 3, "pullup"), s("yataycek", 3, "csr-db"), s("arka", 3), s("biceps", 3, "inc-curl")] },
      { title: "Bacak A", ex: [s("diz", 3, "squat"), s("legcurl", 3), s("quad", 2), s("kalf", 4), s("karin", 3)] },
      { title: "İt B", ex: [s("dikeyit", 3, "db-ohp"), s("egimli", 3, "m-inc"), s("fly", 2), s("yan", 3, "cable-lat"), s("triceps", 2, "pushdown")] },
      { title: "Çek B", ex: [s("dikeycek", 3, "lpd-wide"), s("yataycek", 3, "cable-row-w"), s("latiz", 2), s("trap", 2), s("biceps", 3, "ez-preacher")] },
      { title: "Bacak B", ex: [s("mentese", 3, "rdl"), s("diz", 3, "legpress"), s("legcurl", 2), s("kalca", 2, "hipthrust"), s("kalf", 4), s("karin", 3, "hlr")] }] },
    { id: "ekipmansiz3", name: "Ekipmansız tüm vücut, 3 gün", days: 3, level: "Yeni başlayan", desc: "Hiç ekipman olmadan, yalnızca vücut ağırlığı ve dolu bir çantayla. Ekipman seçiminde yalnız \"Vücut ağırlığı\"nı işaretle.", schedule: "Pzt, Çar, Cum", plan: [
      { title: "A günü", ex: [s("diz", 3, "split-bw", "10-15"), s("yatay", 3, "pushup"), s("dikeycek", 3, "towel-pd"), s("legcurl", 2, "slide-lc"), s("yan", 2, "bag-lat"), s("karin", 3, "rev-crunch")] },
      { title: "B günü", ex: [s("mentese", 3, "sl-rdl"), s("dikeyit", 3, "pike"), s("yataycek", 3, "bag-row"), s("quad", 2, "rev-nordic"), s("arka", 2, "prone-yt"), s("triceps", 2, "diamond"), s("kalf", 3, "calf-bw")] },
      { title: "C günü", ex: [s("diz", 3, "split-bw", "12-20"), s("egimli", 3, "decl-push"), s("dikeycek", 3, "towel-pd"), s("kalca", 2, "bridge"), s("yan", 2, "bag-lat"), s("biceps", 2, "bag-curl"), s("trap", 2, "bag-shrug")] }] },
    { id: "ul4b", name: "Üst / alt, 4 gün (başlangıç)", days: 4, level: "Yeni başlayan", desc: "Daha az set ve öğrenmesi kolay hareketlerle üst / alt düzeni. Seanslar 45 dakika civarı.", schedule: "Pzt üst, Sal alt, Per üst, Cum alt", plan: [
      { title: "Üst 1", ex: [s("yatay", 3, "m-chest"), s("dikeycek", 3, "lpd-wide"), s("yataycek", 2, "csr-db"), s("yan", 2), s("biceps", 2, "db-curl")] },
      { title: "Alt 1", ex: [s("diz", 3, "goblet"), s("legcurl", 3), s("kalf", 3), s("karin", 2, "rev-crunch")] },
      { title: "Üst 2", ex: [s("egimli", 3, "inc-db"), s("yataycek", 3, "cable-row"), s("dikeyit", 2, "m-ohp"), s("arka", 2), s("triceps", 2, "pushdown")] },
      { title: "Alt 2", ex: [s("mentese", 3, "db-rdl"), s("quad", 2), s("kalca", 2, "m-thrust"), s("kalf", 3), s("karin", 2, "cable-crunch")] }] },
    { id: "kuvvet4", name: "Kuvvet odaklı, 4 gün", days: 4, level: "Orta", desc: "Squat, bench, deadlift ve overhead press düşük tekrarla ve sık çalışılır; yardımcı hareketler kas hacmini korur. Bileşiklerde 3-5 dk dinlen.", schedule: "Pzt, Sal, Per, Cum", plan: [
      { title: "Squat + bench", ex: [s("diz", 4, "squat", "3-5"), s("yatay", 4, "bench", "3-5"), s("yataycek", 3, "csr-db"), s("legcurl", 3), s("yan", 3), s("triceps", 2, "oh-cable")] },
      { title: "Deadlift + press", ex: [s("mentese", 3, "deadlift", "3-5"), s("dikeyit", 3, "ohp", "4-6"), s("dikeycek", 3, "pullup", "6-10"), s("diz", 2, "legpress"), s("kalf", 4), s("karin", 3)] },
      { title: "Bench + squat", ex: [s("yatay", 4, "bench", "5-7"), s("diz", 3, "squat", "5-7"), s("yataycek", 3, "cable-row-w"), s("arka", 3), s("yan", 2), s("biceps", 3, "inc-curl"), s("triceps", 2, "pushdown")] },
      { title: "Yardımcı gün", ex: [s("mentese", 3, "rdl", "6-8"), s("egimli", 3, "inc-bench", "6-8"), s("dikeycek", 3, "lpd-close"), s("quad", 2), s("kalca", 2, "hipthrust"), s("kalf", 4), s("karin", 3, "hlr")] }] },
    { id: "kalca4", name: "Kalça öncelikli, 4 gün", days: 4, level: "Orta", desc: "Alt vücut günleri kalçayla başlar; hip thrust, split squat ve abdüktör kalçaya ek hacim verir. Üst vücut korunur.", schedule: "Pzt alt, Sal üst, Per alt, Cum üst", plan: [
      { title: "Alt A", ex: [s("kalca", 3, "hipthrust"), s("diz", 3, "bss"), s("mentese", 3, "rdl"), s("kalca", 2, "abductor"), s("kalf", 4)] },
      { title: "Üst A", ex: [s("egimli", 3, "inc-db"), s("dikeycek", 3, "lpd-wide"), s("yataycek", 3, "csr-db"), s("yan", 3), s("triceps", 2, "oh-cable"), s("biceps", 2, "inc-curl")] },
      { title: "Alt B", ex: [s("diz", 3, "squat"), s("kalca", 2, "backext"), s("legcurl", 3), s("quad", 2), s("karin", 3), s("kalf", 4)] },
      { title: "Üst B", ex: [s("yatay", 3, "m-chest"), s("yataycek", 3, "cable-row-w"), s("dikeycek", 3, "lpd-close"), s("arka", 3), s("yan", 3), s("biceps", 2, "ez-preacher"), s("triceps", 2, "pushdown"), s("karin", 3, "hlr")] }] },
    { id: "eklem3", name: "Kısa ve eklem dostu, 3 gün", days: 3, level: "Yeni başlayan", desc: "Makine ağırlıklı, sabit yollu hareketler; seanslar 45-50 dakika. Uzun aradan dönenler, 40 yaş üstü başlayanlar ve serbest ağırlıkta zorlananlar için.", schedule: "Pzt, Çar, Cum", plan: [
      { title: "A günü", ex: [s("diz", 3, "legpress"), s("yatay", 3, "m-chest"), s("dikeycek", 3, "m-pulldown"), s("legcurl", 2), s("yan", 2, "m-lat"), s("karin", 3, "m-crunch")] },
      { title: "B günü", ex: [s("kalca", 3, "m-thrust"), s("egimli", 3, "m-inc"), s("yataycek", 3, "m-row"), s("quad", 2), s("arka", 3, "rev-pec"), s("kalf", 3, "calf-stand")] },
      { title: "C günü", ex: [s("diz", 3, "legpress"), s("dikeyit", 2, "m-ohp"), s("dikeycek", 3, "lpd-close"), s("legcurl", 2), s("biceps", 2, "cable-curl"), s("triceps", 2, "pushdown"), s("kalf", 3, "calf-stand")] }] },
    { id: "bos", name: "Boş şablon", days: 0, level: "Kendin kur", desc: "Gün ekle, kategoriyi seç, hareketi seç. Hacim grafiği her değişiklikte güncellenir.", schedule: "Kendi takvimin", plan: [
      { title: "1. gün", ex: [] }] }
  ];

  const videos = {"bench": "https://www.youtube.com/watch?v=4Y2ZdHCOXok", "db-bench": "https://www.youtube.com/watch?v=O7ECGhZj_Hc", "m-chest": "https://www.youtube.com/watch?v=VesHgJR14E8", "smith-bench": "https://www.youtube.com/watch?v=jjYdpy5qECk", "pushup": "https://www.youtube.com/watch?v=Yj469b23S70", "dips": "https://www.youtube.com/watch?v=2z8JmcrW-As", "inc-bench": "https://www.youtube.com/watch?v=DutO2wEtqaw", "inc-db": "https://www.youtube.com/watch?v=IP4oeKh1Sd4", "inc-smith": "https://www.youtube.com/watch?v=8urE8Z8AMQ4", "m-inc": "https://www.youtube.com/watch?v=VesHgJR14E8", "decl-push": "https://www.youtube.com/watch?v=5QFjmotLfW4", "ohp": "https://www.youtube.com/watch?v=KP1sYz2VICk", "db-ohp": "https://www.youtube.com/watch?v=TsduLWuhlFM", "m-ohp": "https://www.youtube.com/watch?v=3R14MnZbcpw", "pike": "https://www.youtube.com/watch?v=lIZ_C4VJnmc", "pecdeck": "https://www.youtube.com/watch?v=3jYo5cMU3d4", "cable-fly": "https://www.youtube.com/watch?v=PRw7ieDBLl4", "bw-fly": "https://www.youtube.com/watch?v=QwTW7DXBw5w", "db-fly": "https://www.youtube.com/watch?v=QENKPHhQVi4", "towel-pd": "https://www.youtube.com/watch?v=GO7aJNPqHKA", "pullup": "https://www.youtube.com/watch?v=eGo4IYlbE5g", "chinup": "https://www.youtube.com/watch?v=e1YSApl-QcM", "lpd-wide": "https://www.youtube.com/watch?v=SALxEARiMkw", "lpd-close": "https://www.youtube.com/watch?v=8hzVLzu-RJk", "lpd-single": "https://www.youtube.com/watch?v=HBC5s98wXko", "m-pulldown": "https://www.youtube.com/watch?v=SALxEARiMkw", "csr-db": "https://www.youtube.com/watch?v=ro2vfHfD0DQ", "db-row": "https://www.youtube.com/watch?v=DMo3HJoawrU", "bb-row": "https://www.youtube.com/watch?v=qXrTDQG1oUQ", "tbar-wide": "https://www.youtube.com/watch?v=TyLoy3n_a10", "cable-row": "https://www.youtube.com/watch?v=vwHG9Jfu4sw", "cable-row-w": "https://www.youtube.com/watch?v=vwHG9Jfu4sw", "m-row": "https://www.youtube.com/watch?v=TyLoy3n_a10", "bag-row": "https://www.youtube.com/watch?v=dFzUjzfih7k", "inv-row": "https://www.youtube.com/watch?v=5W8F6MzZ8Rk", "cable-po": "https://www.youtube.com/watch?v=32auHIqgEoM", "db-po": "https://www.youtube.com/watch?v=ieFKuQAGYIA", "bag-po": "https://www.youtube.com/watch?v=jQjWlIwG4sI", "m-po": "https://www.youtube.com/watch?v=oxpAl14EYyc", "db-lat": "https://www.youtube.com/watch?v=PzsMitRdI_8", "cable-lat": "https://www.youtube.com/watch?v=BGw_YA3KiHs", "m-lat": "https://www.youtube.com/watch?v=NNAs8jx_zJI", "bag-lat": "https://www.youtube.com/watch?v=XPPfnSEATJA", "cs-lat": "https://www.youtube.com/watch?v=-vSB3OGnLhY", "rev-pec": "https://www.youtube.com/watch?v=v0rJuhEa59c", "facepull": "https://www.youtube.com/watch?v=0Po47vvj9g4", "cable-rf": "https://www.youtube.com/watch?v=IloCYmYWayM", "prone-yt": "https://www.youtube.com/watch?v=QdGTI4Lshg4", "db-rf": "https://www.youtube.com/watch?v=evXOlgLTPCw", "db-shrug": "https://www.youtube.com/watch?v=E3b2de3xPME", "bb-shrug": "https://www.youtube.com/watch?v=M_MjF5Nm_h4", "bag-shrug": "https://www.youtube.com/watch?v=E3b2de3xPME", "kelso": "https://www.youtube.com/watch?v=Qq1xT2Vs_SY", "squat": "https://www.youtube.com/watch?v=9PV96eMj_m4", "front-sq": "https://www.youtube.com/watch?v=nmUof3vszxM", "hack": "https://www.youtube.com/watch?v=0tn5K9NlCfo", "legpress": "https://www.youtube.com/watch?v=ETOAyWM6i6A", "smith-sq": "https://www.youtube.com/watch?v=gcNh17Ckjgg", "goblet": "https://www.youtube.com/watch?v=Mu7aVOjEBdA", "bss": "https://www.youtube.com/watch?v=Fmjj7wFJWRE", "split-bw": "https://www.youtube.com/watch?v=hXpGSa5HYqY", "legext": "https://www.youtube.com/watch?v=ljO4jkwv8wQ", "rev-nordic": "https://www.youtube.com/watch?v=JX4bA2rT10M", "sissy": "https://www.youtube.com/watch?v=JGD_aMeKBJY", "rdl": "https://www.youtube.com/watch?v=3VXmecChYYM", "db-rdl": "https://www.youtube.com/watch?v=hQgFixeXdZo", "sldl": "https://www.youtube.com/watch?v=CN_7cz3P-1U", "deadlift": "https://www.youtube.com/watch?v=XxWcirHIwVo", "sl-rdl": "https://www.youtube.com/watch?v=JQZqPsmeesc", "seated-lc": "https://www.youtube.com/watch?v=t9sTSr-JYSs", "lying-lc": "https://www.youtube.com/watch?v=q1cKTmaeQWo", "nordic": "https://www.youtube.com/watch?v=3-4pKUhkzoQ", "slide-lc": "https://www.youtube.com/watch?v=kkkTfzi2gj4", "hipthrust": "https://www.youtube.com/watch?v=pF17m_CXfL0", "m-thrust": "https://www.youtube.com/watch?v=dkf8iq4sh8k", "backext": "https://www.youtube.com/watch?v=H8Swl1N-uis", "kickback": "https://www.youtube.com/watch?v=SqO-VUEak2M", "abductor": "https://www.youtube.com/watch?v=OjI5OpV6IWA", "bridge": "https://www.youtube.com/watch?v=AVAXhy6pl7o", "calf-stand": "https://www.youtube.com/watch?v=g_E7_q1z2bo", "calf-lp": "https://www.youtube.com/watch?v=dhRz1Ns60Zg", "calf-db": "https://www.youtube.com/watch?v=ElcvJ0kjt6c", "calf-bw": "https://www.youtube.com/watch?v=ElcvJ0kjt6c", "calf-seat": "https://www.youtube.com/watch?v=BxfKOyI8sUg", "bb-curl": "https://www.youtube.com/watch?v=ZQWL7omZh94", "ez-preacher": "https://www.youtube.com/watch?v=sxA__DoLsgo", "db-curl": "https://www.youtube.com/watch?v=6DeLZ6cbgWQ", "inc-curl": "https://www.youtube.com/watch?v=DCe8f6vMe9A", "db-preacher": "https://www.youtube.com/watch?v=vngli9UR6Hw", "cable-curl": "https://www.youtube.com/watch?v=2MUEL4nL6hA", "bayes": "https://www.youtube.com/watch?v=8PXe7YNOfb4", "m-preacher": "https://www.youtube.com/watch?v=AR-oARBkYxI", "bag-curl": "https://www.youtube.com/watch?v=av7-8igSXTs", "hammer": "https://www.youtube.com/watch?v=8XLxfXROrTo", "rope-hammer": "https://www.youtube.com/watch?v=VY4walmoM-I", "oh-cable": "https://www.youtube.com/watch?v=u4sEGN7FlzQ", "oh-db": "https://www.youtube.com/watch?v=-Vyt2QdsR7E", "pushdown": "https://www.youtube.com/watch?v=-xa-6cQaZKY", "skull": "https://www.youtube.com/watch?v=S0fmDR60X-o", "db-skull": "https://www.youtube.com/watch?v=ir5PsbniVSc", "cgbp": "https://www.youtube.com/watch?v=UYJsFzqdgK4", "diamond": "https://www.youtube.com/watch?v=kGhDnFwMY3E", "bench-dip": "https://www.youtube.com/watch?v=0326dy_-CzM", "cable-crunch": "https://www.youtube.com/watch?v=b9FJ4hIK3pI", "m-crunch": "https://www.youtube.com/watch?v=_O1xunCfYEM", "abroller": "https://www.youtube.com/watch?v=A3uK5TPzHq8", "hlr": "https://www.youtube.com/watch?v=Pr1ieGZ5atk", "rev-crunch": "https://www.youtube.com/watch?v=XY8KzdDcMFg", "w-crunch": "https://www.youtube.com/watch?v=4TyLQJsIDY4", "wrist-curl": "https://www.youtube.com/watch?v=u61QWKYgbxI", "wrist-ext": "https://www.youtube.com/watch?v=krZ6pWGZ8xo", "bag-wrist": "https://www.youtube.com/watch?v=u61QWKYgbxI"};
  window.KUVVET = { P, programs, home, builder: { cats, equip, lib, templates, tech, injury, videos } };
})();
