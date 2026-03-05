# LMS MVP Master Checklist

Bu dosya, `plan.md`, `design-todo.md` ve `figma-page-yapisi.md` iceriklerini tek checklist'te birlestirir.
Hedef: Tasarimdan deploy'a kadar tum isi tek yerden takip etmek.

## 0) Calisma Kurali

- [x] Bu dosyayi "tek dogru kaynak" olarak kullan.
- [x] `plan.md` teknik kapsam referansi olarak sabit kalsin.
- [x] `design-todo.md` ve `figma-page-yapisi.md` arsiv/referans olarak kalsin.
- [x] MVP disi maddeleri bu checklist'e dahil etme.

## 1) Scope ve Mimari Netlestirme

- [x] Roller net: `ADMIN` ve `STUDENT`.
- [x] Student sadece atanmis kurslari gorur.
- [x] Admin sadece `/admin/**` altini kullanir.
- [x] Video stream Next.js'ten degil, dis provider'dan gelir (MVP: Vimeo URL).
- [x] App route yapisi onayli:
- [x] `/(auth)/login`
- [x] `/app`
- [x] `/app/course/[courseId]`
- [x] `/app/lesson/[lessonId]`
- [x] `/admin`
- [x] `/admin/users`
- [x] `/admin/users/[userId]`
- [x] `/admin/courses`
- [x] `/admin/courses/[courseId]`
- [x] `/admin/courses/[courseId]/content`

## 2) Figma Dosya Kurulumu

- [ ] Figma dosyasi ac: `LMS MVP - Admin + Student`.
- [ ] Page olustur: `00_Readme_Scope`.
- [ ] Page olustur: `01_Foundations`.
- [ ] Page olustur: `02_Component_Library`.
- [ ] Page olustur: `03_Flows`.
- [ ] Page olustur: `04_Wireframes_LowFi`.
- [ ] Page olustur: `05_Screens_HiFi_Student`.
- [ ] Page olustur: `06_Screens_HiFi_Admin`.
- [ ] Page olustur: `07_States_Errors_Responsive`.
- [ ] Page olustur: `08_Prototype`.
- [ ] Page olustur: `09_Handoff_Dev`.

## 3) Tasarim Foundations ve Componentler

- [ ] Color system tanimla.
- [ ] Typography scale tanimla.
- [ ] Spacing/grid tanimla.
- [ ] Semantic colors tanimla (`success/warning/error/info`).
- [ ] Radius/shadow/border tokenlarini tanimla.
- [ ] Component set tamamla: `Button`.
- [ ] Component set tamamla: `Input`.
- [ ] Component set tamamla: `Form blocks`.
- [ ] Component set tamamla: `Card`.
- [ ] Component set tamamla: `Table`.
- [ ] Component set tamamla: `Modal`.
- [ ] Component set tamamla: `Drawer`.
- [ ] Component set tamamla: `Toast/Alert`.
- [ ] Component set tamamla: `Progress`.
- [ ] Component set tamamla: `Video player block`.
- [ ] Tum kritik componentlerde durumlar var: `default/hover/focus/disabled/error`.

## 4) Wireframe ve HiFi Ekranlar

- [ ] Low-fi wireframe: `WF_Login`.
- [ ] Low-fi wireframe: `WF_Student_Courses`.
- [ ] Low-fi wireframe: `WF_Student_Course_Detail`.
- [ ] Low-fi wireframe: `WF_Student_Lesson`.
- [ ] Low-fi wireframe: `WF_Admin_Dashboard`.
- [ ] Low-fi wireframe: `WF_Admin_Users`.
- [ ] Low-fi wireframe: `WF_Admin_User_Detail`.
- [ ] Low-fi wireframe: `WF_Admin_Courses`.
- [ ] Low-fi wireframe: `WF_Admin_Course_Edit`.
- [ ] Low-fi wireframe: `WF_Admin_Course_Content`.
- [ ] HiFi Student: `ST_Login`.
- [ ] HiFi Student: `ST_Course_List`.
- [ ] HiFi Student: `ST_Course_Detail_Modules_Lessons`.
- [ ] HiFi Student: `ST_Lesson_Player_Default`.
- [ ] HiFi Student: `ST_Lesson_Player_In_Progress`.
- [ ] HiFi Student: `ST_Lesson_Player_Completed`.
- [ ] HiFi Admin: `AD_Dashboard`.
- [ ] HiFi Admin: `AD_Users_List`.
- [ ] HiFi Admin: `AD_User_Create_Modal`.
- [ ] HiFi Admin: `AD_User_Detail`.
- [ ] HiFi Admin: `AD_User_Reset_Password_Modal`.
- [ ] HiFi Admin: `AD_Courses_List`.
- [ ] HiFi Admin: `AD_Course_Create_Modal`.
- [ ] HiFi Admin: `AD_Course_Edit`.
- [ ] HiFi Admin: `AD_Course_Content_Modules`.
- [ ] HiFi Admin: `AD_Course_Content_Lessons`.
- [ ] HiFi Admin: `AD_Assignment_Add_Remove`.
- [ ] Zorunlu state'ler hazir: `loading/empty/error/403/404`.
- [ ] Responsive frame'ler hazir: `mobile/tablet/desktop`.
- [ ] A11y odak sirasi ve keyboard focus kontrol edildi.

## 5) Teknik Kurulum (Sprint 1 Baslangic)

- [ ] Next.js App Router + TypeScript kurulumu tamam.
- [ ] Tailwind kurulumu tamam.
- [ ] shadcn/ui kurulumu tamam.
- [ ] PostgreSQL ortami hazir (Neon/Supabase/Railway).
- [ ] Prisma kuruldu.
- [ ] `prisma/schema.prisma` MVP modelleri ile yazildi.
- [ ] Migration calisti.
- [ ] `lib/db.ts` baglanti katmani hazir.

## 6) Veri Modeli Checklist (Prisma)

- [ ] `User` modeli tamam.
- [ ] `Course` modeli tamam.
- [ ] `Module` modeli tamam.
- [ ] `Lesson` modeli tamam.
- [ ] `Enrollment` modeli tamam.
- [ ] `LessonProgress` modeli tamam.
- [ ] Unique constraint: `(userId, courseId)` eklendi.
- [ ] Unique constraint: `(userId, lessonId)` eklendi.
- [ ] Relasyonlar ve cascade davranislari kontrol edildi.

## 7) Auth ve RBAC

- [ ] Auth.js Credentials provider aktif.
- [ ] Login formu (`/(auth)/login`) API ile calisiyor.
- [ ] `session.user.role` alani session'a eklendi.
- [ ] `/admin/**` route guard aktif (`ADMIN` zorunlu).
- [ ] `/app/**` login guard aktif.
- [ ] Student endpointlerinde enrollment kontrolu aktif.
- [ ] Yetkisiz erisimde 403 davranisi net.

## 8) Admin API ve Ekranlari

- [ ] `GET /api/admin/users`
- [ ] `POST /api/admin/users`
- [ ] `PATCH /api/admin/users/[id]`
- [ ] `DELETE /api/admin/users/[id]` (opsiyonel/soft delete karari net)
- [ ] `POST /api/admin/users/[id]/reset-password`
- [ ] `GET /api/admin/courses`
- [ ] `POST /api/admin/courses`
- [ ] `PATCH /api/admin/courses/[id]`
- [ ] `DELETE /api/admin/courses/[id]`
- [ ] `POST /api/admin/courses/[courseId]/modules`
- [ ] `PATCH /api/admin/modules/[moduleId]`
- [ ] `DELETE /api/admin/modules/[moduleId]`
- [ ] `POST /api/admin/modules/[moduleId]/lessons`
- [ ] `PATCH /api/admin/lessons/[lessonId]`
- [ ] `DELETE /api/admin/lessons/[lessonId]`
- [ ] `POST /api/admin/assignments`
- [ ] `DELETE /api/admin/assignments`
- [ ] Admin dashboard sayfasi calisiyor.
- [ ] Admin users liste + create + active/passive calisiyor.
- [ ] Admin user detail + assignment yonetimi calisiyor.
- [ ] Admin courses liste + create + edit + delete calisiyor.
- [ ] Admin content sayfasi (module/lesson/order) calisiyor.
- [ ] Gecici sifre bir kez gosterim UX'i eklendi.
- [ ] Silme ve reset islemlerinde onay adimi var.

## 9) Student API ve Ekranlari

- [ ] `GET /api/app/courses`
- [ ] `GET /api/app/courses/[courseId]`
- [ ] `GET /api/app/lessons/[lessonId]`
- [ ] `POST /api/app/progress`
- [ ] Student `/app` sayfasi (atanan kurslar + progress) calisiyor.
- [ ] Student `/app/course/[courseId]` (module/lesson + progress) calisiyor.
- [ ] Student `/app/lesson/[lessonId]` video sayfasi calisiyor.
- [ ] "Devam Et" kurali calisiyor.
- [ ] Student sadece atanmis kurs/lesson goruyor.

## 10) Video ve Progress Mantigi

- [ ] Lesson `videoUrl` ile embed oynatma calisiyor.
- [ ] Progress update 10-15 saniyede bir debounced gonderiliyor.
- [ ] `lastPositionSec` dogru guncelleniyor.
- [ ] Status gecisleri dogru: `NOT_STARTED -> IN_PROGRESS -> COMPLETED`.
- [ ] `%90+` izleme veya manuel tamamla ile `COMPLETED` oluyor.
- [ ] Kurs ilerleme formulu dogru: `completedLessonCount / totalLessonCount`.

## 11) Guvenlik ve Operasyon

- [ ] Sifre hash: `argon2`.
- [ ] Login endpoint rate limit eklendi.
- [ ] Input validation (Zod) kritik endpointlerde aktif.
- [ ] Hata loglama/izleme minimum seviyede hazir.
- [ ] DB pooling ayari kontrol edildi.
- [ ] Env degiskenleri dokumante edildi.

## 12) Test ve QA

- [ ] RBAC testleri: admin/student ayrimi.
- [ ] Enrollment testleri: atanmamis lesson 403 doner.
- [ ] Progress testleri: upsert ve status gecisi.
- [ ] Admin temel CRUD smoke testleri.
- [ ] Student temel akis smoke testleri.
- [ ] Bozuk API cevabi UI hata durumlari test edildi.
- [ ] Responsive kontrol (mobile/tablet/desktop) yapildi.
- [ ] A11y temel kontrol (focus, labels, contrast) yapildi.

## 13) Deploy

- [ ] Vercel proje kurulumu yapildi.
- [ ] Production DB baglandi.
- [ ] Migration production'da calisti.
- [ ] Env degiskenleri production'a girildi.
- [ ] Temel post-deploy smoke test yapildi.

## 14) Definition of Done (Final Isaretleme)

- [ ] Admin kullanici olusturabiliyor ve sifre resetleyebiliyor.
- [ ] Admin kurs/module/lesson ekleyebiliyor ve `videoUrl` baglayabiliyor.
- [ ] Admin kullaniciya kurs atayip kaldirabiliyor.
- [ ] Student login olup sadece atanmis kurslarini gorebiliyor.
- [ ] Student kurs icerigini acip video izleyebiliyor.
- [ ] Student kaldigi yer kaydoluyor ve ilerleme yuzdesi gorulebiliyor.
- [ ] Tum yukaridaki maddeler canli ortamda dogrulandi.

## 15) Haftalik Takip (Opsiyonel)

- [ ] Hafta 1 hedefleri tamamlandi.
- [ ] Hafta 2 hedefleri tamamlandi.
- [ ] Hafta 3 hedefleri tamamlandi.
- [ ] Bloklayicilar kayda alindi ve cozuldu.
