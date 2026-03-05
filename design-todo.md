# MVP Design TODO List

Kaynak: `plan.md`

1. [ ] Kapsami kilitle: sadece MVP ekranlari/ozellikleri, "MVP disi" maddeleri backlog'a tasi.
2. [ ] Bilgi mimarisi cikar: `/(auth)/login`, `/app`, `/app/course/[courseId]`, `/app/lesson/[lessonId]`, `/admin/**`.
3. [ ] 2 ana kullanici akis ciz: `STUDENT` (izleme) ve `ADMIN` (yonetim).
4. [ ] RBAC davranislarini tasarim kurallarina yaz: gorunur menuler, yetkisiz durum mesajlari, 403 ekrani.
5. [ ] Low-fi wireframe seti hazirla (tum route'lar icin).
6. [ ] Tasarim temeli olustur: renk, tipografi, spacing, grid, durum renkleri (success/warning/error).
7. [ ] Component envanteri cikar: tablo, form, modal, drawer, toast, sekme, progress bar, video paneli.
8. [ ] `Login` ekranini tasarla (username+sifre, hata halleri, loading).
9. [ ] Student `kurs listesi` ekranini tasarla (atanan kurslar + ilerleme yuzdesi).
10. [ ] Student `kurs detay` ekranini tasarla (modul/lesson listesi + "Devam Et" kurali).
11. [ ] Student `lesson player` ekranini tasarla (video alani, ilerleme, tamamlandi durumu).
12. [ ] Student icin bos/yukleniyor/hata durumlarini tamamla.
13. [ ] Admin `dashboard` ekranini tasarla (kullanici/kurs/atama ozetleri).
14. [ ] Admin `users` ekranlarini tasarla (liste, kullanici olusturma, aktif-pasif, reset password).
15. [ ] Admin `user detail` ekranini tasarla (kurs atama/kaldirma, mevcut atamalar).
16. [ ] Admin `courses` ekranlarini tasarla (liste, olustur/duzenle/sil).
17. [ ] Admin `course content` ekranini tasarla (modul/lesson ekleme, siralama/duzenleme).
18. [ ] Kritik onay akislarini ekle (silme, reset password, assignment kaldirma).
19. [ ] Responsive + erisilebilirlik gecisi yap (mobil kirilimlar, klavye, kontrast, form label).
20. [ ] Developer handoff hazirla: ekran listesi, component spec, state/error senaryolari, API ile eslesen alanlar.
