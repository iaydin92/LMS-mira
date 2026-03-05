# Kurs Platformu MVP (Tek Repo, Backend Next.js İçinde)

Bu doküman, **admin kontrollü** bir kurs platformu MVP’si için uygulanabilir bir teknik plan/spec içerir. Hedef, bu metni doğrudan **Codex / AI codegen** araçlarına verip proje iskeletini hızlıca üretmektir.

---

## 1) Ürün Tanımı

* Platformda iki rol vardır:

  * **ADMIN:** Kullanıcı oluşturur, şifre resetler, kurs ekler/düzenler, modül/lesson yönetir, kullanıcıya kurs atar.
  * **STUDENT:** Sadece **atanmış kursları** görür ve izler. Kurs ekleyemez/yazamaz.

* Video içerikleri **Next.js sunucusundan stream edilmez**. Video hosting harici bir sağlayıcıdan gelir (MVP için en hızlı: **Vimeo URL**; sonra Mux/Cloudflare Stream’e geçilebilir).

---

## 2) MVP Hedefleri

### Student

* Giriş yapabilme (username + şifre)
* Sadece kendisine atanmış kursları listeleyebilme
* Kurs içeriğini (modül/lesson) görebilme
* Video izleme
* İlerleme kaydı (kaldığı saniye + tamamlandı)

### Admin

* Kullanıcı oluşturma / aktif-pasif yapma / şifre resetleme
* Kurs oluşturma / düzenleme / silme
* Modül ve lesson ekleme / sıralama / düzenleme
* Kullanıcıya kurs atama / kaldırma
* Basit ilerleme görüntüleme (kullanıcı-kurs bazında %)

---

## 3) MVP Dışı (Sonraya)

* Ödeme / abonelik
* Sertifika, quiz/sınav
* Çoklu admin/eğitmen rolleri
* Yorumlar, forum
* Multi-tenant (birden fazla şirket/organizasyon)
* Offline izleme

---

## 4) Tech Stack (Öneri)

* **Next.js (App Router) + TypeScript**
* Backend: **Next.js Route Handlers** (`app/api/**/route.ts`)
* Auth: **Auth.js (NextAuth)** + Credentials provider
* DB: **PostgreSQL** (Neon / Supabase / Railway)
* ORM: **Prisma**
* Şifre hash: **argon2**
* UI: **Tailwind CSS + shadcn/ui**
* Form: **React Hook Form + Zod**
* Video: MVP’de **Vimeo embed URL** (DB’de `videoUrl`)

---

## 5) Mimari Kararlar

* **Tek repo**: UI + API aynı Next.js projesinde.
* **RBAC (Role Based Access Control)**:

  * `/admin/**` sadece `ADMIN`
  * `/app/**` login zorunlu (STUDENT + ADMIN görebilir; istersen admin’i de student UI’dan çıkar)
* **Video erişimi**:

  * Öğrenci sayfa açarken API üzerinden "bu kullanıcı bu lesson’ı izleyebilir mi?" kontrolü yapılır.
  * Video stream harici sağlayıcıdan gelir.
* **Progress yazımı**:

  * Client tarafında **10–15 saniyede bir** debounced progress update.

---

## 6) Veri Modeli (Prisma)

> Minimum tablolar (MVP için yeterli).

### 6.1 User

* `id` (uuid)
* `username` (unique)
* `passwordHash`
* `role` (`ADMIN` | `STUDENT`)
* `isActive` (boolean)
* `createdAt`, `updatedAt`

### 6.2 Course

* `id` (uuid)
* `title`
* `description`
* `published` (boolean)
* `createdAt`, `updatedAt`

### 6.3 Module

* `id` (uuid)
* `courseId` (FK)
* `title`
* `order` (int)

### 6.4 Lesson

* `id` (uuid)
* `moduleId` (FK)
* `title`
* `order` (int)
* `videoUrl` (string)

  * Örnek: Vimeo embed URL / Mux playbackId vb.
* `durationSec` (optional int)

### 6.5 Enrollment (CourseAssignment)

* `id` (uuid)
* `userId` (FK)
* `courseId` (FK)
* `assignedAt`
* Unique: `(userId, courseId)`

### 6.6 LessonProgress

* `id` (uuid)
* `userId` (FK)
* `lessonId` (FK)
* `status` (`NOT_STARTED` | `IN_PROGRESS` | `COMPLETED`)
* `lastPositionSec` (int)
* `updatedAt`
* Unique: `(userId, lessonId)`

---

## 7) Route Yapısı (Sayfalar)

### Auth

* `/(auth)/login`

  * username + password form

### Student UI

* `/app`

  * Atanan kurslar listesi
* `/app/course/[courseId]`

  * Modül + lesson listesi, ilerleme yüzdesi
* `/app/lesson/[lessonId]`

  * Video player + progress

### Admin UI

* `/admin`

  * Dashboard (kullanıcı/kurs/atama sayıları)
* `/admin/users`

  * Kullanıcı listesi, yeni kullanıcı oluşturma
* `/admin/users/[userId]`

  * Kullanıcı detay, kurs atama/kaldırma, reset password
* `/admin/courses`

  * Kurs listesi, kurs oluşturma
* `/admin/courses/[courseId]`

  * Kurs düzenleme
* `/admin/courses/[courseId]/content`

  * Modül/lesson ekleme ve sıralama

---

## 8) API Endpoints (Next.js Route Handlers)

> Path önerileri. Hepsi `app/api/**/route.ts` altında.

### 8.1 Auth

* `POST /api/auth/*` (Auth.js otomatik)

### 8.2 Admin (ADMIN zorunlu)

**Users**

* `GET /api/admin/users`
* `POST /api/admin/users` (create user)
* `PATCH /api/admin/users/[id]` (isActive, username vs.)
* `DELETE /api/admin/users/[id]` (opsiyonel: soft delete)
* `POST /api/admin/users/[id]/reset-password`

**Courses**

* `GET /api/admin/courses`
* `POST /api/admin/courses`
* `PATCH /api/admin/courses/[id]`
* `DELETE /api/admin/courses/[id]`

**Modules**

* `POST /api/admin/courses/[courseId]/modules`
* `PATCH /api/admin/modules/[moduleId]` (title/order)
* `DELETE /api/admin/modules/[moduleId]`

**Lessons**

* `POST /api/admin/modules/[moduleId]/lessons`
* `PATCH /api/admin/lessons/[lessonId]` (title/order/videoUrl)
* `DELETE /api/admin/lessons/[lessonId]`

**Assignments**

* `GET /api/admin/assignments?userId=...` (opsiyonel)
* `POST /api/admin/assignments` body: `{ userId, courseId }`
* `DELETE /api/admin/assignments` body: `{ userId, courseId }`

### 8.3 Student (Login zorunlu)

* `GET /api/app/courses` (atanmış kurslar)
* `GET /api/app/courses/[courseId]` (içerik + progress)
* `GET /api/app/lessons/[lessonId]` (yetki kontrolü + lesson)
* `POST /api/app/progress` body: `{ lessonId, lastPositionSec, status }`

---

## 9) Yetkilendirme (RBAC) Kuralları

### 9.1 Genel

* `session.user.role` üzerinden rol kontrol.
* Admin endpoint’leri: `role === 'ADMIN'` şart.
* Student endpoint’leri: login şart, ayrıca **enrollment** kontrolü.

### 9.2 Enrollment kontrolü

* Student bir `courseId/lessonId` erişmek istediğinde:

  * Lesson → Module → Course id bulunur.
  * `Enrollment` tablosunda `(userId, courseId)` var mı kontrol edilir.
  * Yoksa 403.

---

## 10) Progress Mantığı

* Client video oynatırken:

  * Her **10–15 saniyede** bir `POST /api/app/progress` çağır.
  * `lastPositionSec` güncellenir.
  * İzleme başladıysa `IN_PROGRESS`.
* Video %90+ izlenince veya kullanıcı “Tamamlandı” tıklayınca:

  * `status = COMPLETED`.

### Kurs ilerlemesi hesaplama

* `courseProgress = completedLessonCount / totalLessonCount`.

---

## 11) UI/UX Notları

### Student

* Kurs listesinde ilerleme yüzdesi göster.
* Kurs detayda “Devam Et” butonu: en son `IN_PROGRESS` lesson’ı veya ilk tamamlanmamış lesson.

### Admin

* Kullanıcı oluştururken:

  * Admin ekranda **geçici şifreyi** bir kere göster.
  * Kullanıcı ilk girişte şifre değiştirebilsin (opsiyonel ama önerilir).

---

## 12) Güvenlik & Operasyon (MVP Minimum)

* Şifreler argon2 ile hash.
* Login endpoint’e basit rate limit.
* DB bağlantısı için platformun pooling önerisi (Neon/Supabase/Railway).
* Progress update’i debounced (çok sık yazma).

---

## 13) Repo / Klasör Yapısı (Öneri)

```
app/
  (auth)/login/page.tsx
  admin/
    page.tsx
    users/
      page.tsx
      [userId]/page.tsx
    courses/
      page.tsx
      [courseId]/page.tsx
      [courseId]/content/page.tsx
  app/
    page.tsx
    course/[courseId]/page.tsx
    lesson/[lessonId]/page.tsx
  api/
    auth/[...nextauth]/route.ts
    admin/
      users/route.ts
      users/[id]/route.ts
      users/[id]/reset-password/route.ts
      courses/route.ts
      courses/[id]/route.ts
      courses/[courseId]/modules/route.ts
      modules/[moduleId]/route.ts
      modules/[moduleId]/lessons/route.ts
      lessons/[lessonId]/route.ts
      assignments/route.ts
    app/
      courses/route.ts
      courses/[courseId]/route.ts
      lessons/[lessonId]/route.ts
      progress/route.ts
lib/
  auth.ts
  db.ts
  rbac.ts
  validators/
prisma/
  schema.prisma
```

---

## 14) Sprint Planı

### Sprint 1 (Temel)

1. Next.js + Tailwind + shadcn setup
2. Postgres + Prisma schema + migrations
3. Auth.js credentials login
4. RBAC + route guard
5. Admin: user CRUD + reset password
6. Admin: course CRUD

### Sprint 2 (İçerik + İzleme)

7. Admin: module/lesson CRUD + order (sıralama)
8. Admin: assignment (kurs atama)
9. Student: kurs listesi + kurs içerik sayfası
10. Lesson video sayfası + progress (debounce)
11. Kurs ilerlemesi hesaplama ve gösterim
12. Deploy (Vercel + DB) + env

---

## 15) MVP Kabul Kriterleri (Definition of Done)

* Admin kullanıcı oluşturabiliyor, şifre resetleyebiliyor.
* Admin kurs/modül/lesson ekleyebiliyor, videoUrl bağlayabiliyor.
* Admin kullanıcıya kurs atayıp kaldırabiliyor.
* Student login olup sadece atanmış kurslarını görebiliyor.
* Student kurs içeriğini açıp video izleyebiliyor.
* Student kaldığı yer kaydoluyor ve ilerleme yüzdesi görülebiliyor.
