import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  DraftingCompass,
  GraduationCap,
  HardHat,
  LayoutDashboard,
  ListFilter,
  LogIn,
  LogOut,
  MonitorPlay,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";

import { auth, signOut } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { publicCourseCatalog } from "@/lib/public-course-catalog";

const partnerLogos = ["Autodesk", "Revit", "Tekla", "Primavera", "Bluebeam", "Navisworks"];

const categories = [
  {
    title: "BIM ve Revit",
    count: "42 kurs",
    icon: DraftingCompass,
    tone: "bg-blue-50 text-blue-700 ring-blue-100",
  },
  {
    title: "Statik ve Teknik Tasarim",
    count: "28 kurs",
    icon: Building2,
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  },
  {
    title: "Saha ve Uygulama",
    count: "19 kurs",
    icon: HardHat,
    tone: "bg-amber-50 text-amber-700 ring-amber-100",
  },
  {
    title: "Proje ve Planlama",
    count: "24 kurs",
    icon: ListFilter,
    tone: "bg-slate-100 text-slate-700 ring-slate-200",
  },
];

const featuredCourses = publicCourseCatalog.slice(0, 6);

const learningPaths = [
  {
    title: "BIM Specialist Track",
    description: "Revit, clash coordination, model teslimi ve BIM execution plan akisi.",
    stats: "4 kurs • 28 saat",
    outcomes: ["Model standardi", "Koordinasyon toplantisi rutini", "Teslim paketi disiplini"],
  },
  {
    title: "Field Operations Track",
    description: "Saha planlama, gunluk raporlama, ekip koordinasyonu ve maliyet farkindaligi.",
    stats: "3 kurs • 19 saat",
    outcomes: ["Haftalik lookahead", "Saha raporu", "Risk takip ritmi"],
  },
  {
    title: "Technical Office Track",
    description: "Metraj, kesif, hak edis, shop drawing ve RFI'dan teslime uzanan akis.",
    stats: "5 kurs • 31 saat",
    outcomes: ["Metraj disiplini", "Hak edis mantigi", "Dokuman kontrolu"],
  },
];

const benefits = [
  {
    title: "Role-based ogrenme",
    description: "Mimar, BIM uzmanı, teknik ofis ve saha ekipleri icin farkli rota kurgulari.",
    icon: Users,
  },
  {
    title: "Proje gercegine yakin icerik",
    description: "Teorik sunumdan cok, teslim surecinde kullanilan dokumanlar ve pratik setler.",
    icon: BookOpen,
  },
  {
    title: "Video + dokuman + checklist",
    description: "Sadece video degil; template, checklist ve ofis standardi ciktilari da ayni yerde.",
    icon: MonitorPlay,
  },
  {
    title: "Kurumsal kontrol paneli",
    description: "Takim bazli atama, izleme, onboarding ve teknik standardizasyon akisini yonet.",
    icon: ShieldCheck,
  },
];

export default async function Home() {
  const session = await auth();
  const dashboardHref = session?.user.role === "ADMIN" ? "/admin" : "/app";
  const primaryHref = session?.user ? dashboardHref : "/login";
  const primaryLabel = session?.user
    ? session.user.role === "ADMIN"
      ? "Admin dashboard'a git"
      : "Ogrenmeye devam et"
    : "Giris yap ve katalogu ac";

  async function logoutAction() {
    "use server";

    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="min-h-screen bg-[#f3f6f8] px-3 py-4 md:px-6 md:py-6">
      <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[32px] border border-slate-200/80 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        <div className="border-b border-slate-200 bg-[linear-gradient(90deg,#0f172a,#1e293b)] px-4 py-3 text-center text-xs font-semibold tracking-[0.18em] text-slate-200 md:px-8">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            AEC Akademi katalogu acildi: BIM, saha operasyonlari ve teknik ofis yetkinlik programlari tek merkezde.
          </span>
        </div>

        <header className="border-b border-slate-200 px-4 py-5 md:px-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-6">
            <Link href="/" className="shrink-0">
              <Image
                src="/aec-akademi-logo.svg"
                alt="AEC Akademi logo"
                width={272}
                height={64}
                priority
                className="h-auto w-[190px] md:w-[220px]"
              />
            </Link>

            <div className="flex flex-1 flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  aria-label="Katalog arama"
                  placeholder="Revit, metraj, saha planlama, BIM koordinasyonu..."
                  className="h-12 rounded-full border-slate-200 bg-slate-50 pl-11 text-sm shadow-none"
                />
              </div>

              <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 xl:flex">
                <Link href="#kurslar" className="text-slate-900">
                  Katalog
                </Link>
                <Link href="#yollar">Ogrenme Yollari</Link>
                <Link href="#kurumsal">Kurumsal</Link>
                <Link href="#sss" className="inline-flex items-center gap-1">
                  Kaynaklar <ChevronDown className="h-4 w-4" />
                </Link>
              </nav>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {session?.user ? (
                <>
                  <Button asChild variant="outline" className="rounded-full border-slate-200 bg-white px-5 text-slate-700">
                    <Link href={dashboardHref}>
                      <LayoutDashboard className="h-4 w-4" />
                      {session.user.role === "ADMIN" ? "Admin Dashboard" : "Ogrenci Dashboard"}
                    </Link>
                  </Button>
                  <form action={logoutAction}>
                    <Button type="submit" className="rounded-full bg-slate-900 px-5 hover:bg-slate-800">
                      <LogOut className="h-4 w-4" />
                      Cikis yap
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" className="rounded-full border-slate-200 bg-white px-5 text-slate-700">
                    <Link href="/login">
                      <LogIn className="h-4 w-4" />
                      Giris yap
                    </Link>
                  </Button>
                  <Button asChild className="rounded-full bg-slate-900 px-5 hover:bg-slate-800">
                    <Link href="/login?callbackUrl=%2Fapp">Platformu dene</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </header>

        <main>
          <section className="px-4 py-8 md:px-8 md:py-10">
            <div className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
              <div className="rounded-[28px] border border-slate-200 bg-[linear-gradient(180deg,#f8fafc_0%,#eef4f7_100%)] p-6 shadow-[0_20px_70px_rgba(15,23,42,0.05)] md:p-8">
                <Badge className="rounded-full border-0 bg-blue-100 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-blue-800 uppercase shadow-none">
                  AEC odakli LMS deneyimi
                </Badge>

                <div className="mt-5 max-w-[720px] space-y-5">
                  <h1 className="font-display text-4xl leading-[1.02] font-semibold tracking-tight text-slate-950 md:text-6xl">
                    Ekiplerin teknik gelisimini
                    <span className="block text-blue-700">kurs katalogu, ogrenme yolu ve dashboard</span>
                    ile tek yerden yonet.
                  </h1>
                  <p className="max-w-[620px] text-base leading-8 text-slate-600 md:text-lg">
                    Udemy benzeri kurs kesfi, rol bazli dashboard, video ilerleme takibi ve AEC ekiplerine ozel
                    egitim rotalari ile onboarding&apos;den saha standardizasyonuna kadar butun ogrenme akisini sadeleştir.
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild className="h-12 rounded-full bg-blue-700 px-6 text-sm hover:bg-blue-800">
                    <Link href={primaryHref}>
                      {primaryLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-12 rounded-full border-slate-300 bg-white px-6 text-sm text-slate-700">
                    <Link href="#kurslar">Kurs katalogunu incele</Link>
                  </Button>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">Aktif ogrenme</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-950">12K+</p>
                    <p className="mt-1 text-sm text-slate-500">AEC profesyoneli</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">Katalog</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-950">110+</p>
                    <p className="mt-1 text-sm text-slate-500">video + dokuman + checklist</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">Kurumsal takim</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-950">38</p>
                    <p className="mt-1 text-sm text-slate-500">aktif sirket hesabi</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4">
                <div className="rounded-[28px] border border-slate-200 bg-slate-950 p-5 text-white shadow-[0_26px_80px_rgba(15,23,42,0.16)] md:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.18em] text-blue-200 uppercase">Bu hafta one cikan program</p>
                      <h2 className="mt-3 max-w-[420px] font-display text-3xl font-semibold tracking-tight text-white">
                        BIM koordinasyonundan saha teslimine uzanan tam rotalar
                      </h2>
                    </div>
                    <Badge className="rounded-full border-0 bg-white/12 text-white shadow-none">Kurumsal favori</Badge>
                  </div>

                  <div className="mt-6 overflow-hidden rounded-[22px] border border-white/10 bg-white/5">
                    <Image
                      src="https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=1400"
                      alt="AEC ekip toplantisi"
                      width={1200}
                      height={800}
                      className="h-[280px] w-full object-cover"
                      priority
                    />
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white/8 p-4">
                      <p className="text-xs text-slate-300">Track</p>
                      <p className="mt-1 font-semibold">BIM Specialist</p>
                    </div>
                    <div className="rounded-2xl bg-white/8 p-4">
                      <p className="text-xs text-slate-300">Format</p>
                      <p className="mt-1 font-semibold">Video + dokuman + assignment</p>
                    </div>
                    <div className="rounded-2xl bg-white/8 p-4">
                      <p className="text-xs text-slate-300">Tamamlama</p>
                      <p className="mt-1 font-semibold">Sertifika + dashboard izleme</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <Card className="rounded-[24px] border-slate-200 bg-white">
                    <CardContent className="space-y-3 p-5">
                      <div className="inline-flex rounded-2xl bg-blue-50 p-3 text-blue-700">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                      <p className="text-lg font-semibold text-slate-950">Ogrenci deneyimi</p>
                      <p className="text-sm leading-6 text-slate-600">
                        Kurs katalogu, devam et mantigi, video progress, tamamlanan ders takibi.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="rounded-[24px] border-slate-200 bg-white">
                    <CardContent className="space-y-3 p-5">
                      <div className="inline-flex rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <p className="text-lg font-semibold text-slate-950">Admin kontrolu</p>
                      <p className="text-sm leading-6 text-slate-600">
                        Kullanici atama, video upload, kurs icerigi yonetimi ve ilerleme takibi.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </section>

          <section className="border-y border-slate-200 bg-slate-50 px-4 py-5 md:px-8">
            <div className="grid gap-3 text-center text-sm font-semibold tracking-[0.12em] text-slate-500 uppercase sm:grid-cols-3 lg:grid-cols-6">
              {partnerLogos.map((partner) => (
                <div key={partner} className="rounded-full border border-slate-200 bg-white px-4 py-3">
                  {partner}
                </div>
              ))}
            </div>
          </section>

          <section id="kategoriler" className="px-4 py-12 md:px-8 md:py-14">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">Kesfet</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
                  Industry-standard LMS kurgusuna uygun kategori gezintisi
                </h2>
                <p className="max-w-[720px] text-sm leading-7 text-slate-600 md:text-base">
                  Kullanici landing&apos;de kurslari gorebilir, kategori bazli gezebilir ve platformun sadece pazarlama sayfasi
                  degil gercek bir ogrenme katalogu oldugunu hemen anlar.
                </p>
              </div>
              <Button variant="outline" className="w-fit rounded-full border-slate-300 px-5 text-slate-700">
                Tum kategoriler <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {categories.map((category) => (
                <Card key={category.title} className="rounded-[24px] border-slate-200 bg-white shadow-none">
                  <CardContent className="space-y-4 p-5">
                    <div className={`inline-flex rounded-2xl p-3 ring-1 ${category.tone}`}>
                      <category.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-slate-950">{category.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{category.count}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section id="kurslar" className="bg-slate-50 px-4 py-12 md:px-8 md:py-14">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">Populer kurslar</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
                  Ogrencinin landing&apos;de gorecegi, inceleyecegi ve satin alma mantigina yakin kurs kartlari
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {['Tum kurslar', 'BIM', 'Saha', 'Teknik Ofis', 'Planlama'].map((filter, index) => (
                  <Badge
                    key={filter}
                    className={`rounded-full border px-4 py-2 text-xs shadow-none ${
                      index === 0
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    {filter}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featuredCourses.map((course) => (
                <Card
                  key={course.title}
                  className="group overflow-hidden rounded-[26px] border-slate-200 bg-white shadow-none transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="relative overflow-hidden border-b border-slate-200">
                    <Image
                      src={course.image}
                      alt={course.title}
                      width={1200}
                      height={760}
                      className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <Badge className="absolute top-4 left-4 rounded-full border-0 bg-white/95 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-none">
                      {course.badge}
                    </Badge>
                  </div>
                  <CardContent className="space-y-4 p-5">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold tracking-[0.14em] text-slate-500 uppercase">{course.category}</p>
                      <h3 className="text-2xl leading-snug font-semibold tracking-tight text-slate-950">{course.title}</h3>
                      <p className="text-sm leading-6 text-slate-600">{course.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        <Star className="h-4 w-4 fill-current" /> {course.rating}
                      </span>
                      <span>{course.students}</span>
                      <span>{course.reviewCount}</span>
                    </div>

                    <div className="grid gap-2 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 sm:grid-cols-2">
                      <span className="inline-flex items-center gap-2">
                        <Clock3 className="h-4 w-4 text-slate-400" /> {course.duration}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-slate-400" /> {course.level}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-slate-500">
                        {course.instructorName}, {course.instructorRole}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-slate-950">{course.price}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button asChild className="flex-1 rounded-full bg-slate-900 hover:bg-slate-800">
                        <Link href={`/courses/${course.slug}`}>
                          Kursa git
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="rounded-full border-slate-300 px-5 text-slate-700">
                        <Link href={`/courses/${course.slug}#curriculum`}>Onizleme</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section id="yollar" className="px-4 py-12 md:px-8 md:py-14">
            <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-4">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">Learning paths</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
                  Tek kurs degil, rol bazli ogrenme rotalari
                </h2>
                <p className="text-sm leading-7 text-slate-600 md:text-base">
                  Ogrencinin bir sonraki kursu dusunmesine gerek kalmadan, hedef role gore paketlenmis yol yapilari.
                  Bu da landing&apos;i modern LMS standardina yaklastirir.
                </p>

                <div className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white">
                  <p className="text-xs font-semibold tracking-[0.16em] text-blue-200 uppercase">Kurumsal paketler</p>
                  <p className="mt-3 text-2xl font-semibold">Departman bazli onboarding ve standardizasyon icin hazir.</p>
                  <ul className="mt-5 space-y-3 text-sm text-slate-300">
                    <li className="inline-flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" /> rol bazli atama</li>
                    <li className="inline-flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" /> yonetici dashboard&apos;u</li>
                    <li className="inline-flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300" /> video, dokuman ve progress takibi</li>
                  </ul>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {learningPaths.map((path) => (
                  <Card key={path.title} className="rounded-[24px] border-slate-200 bg-white shadow-none">
                    <CardContent className="space-y-5 p-5">
                      <div>
                        <p className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">{path.stats}</p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{path.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{path.description}</p>
                      </div>
                      <ul className="space-y-2 text-sm text-slate-700">
                        {path.outcomes.map((outcome) => (
                          <li key={outcome} className="inline-flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 text-blue-600" />
                            {outcome}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          <section id="kurumsal" className="bg-slate-950 px-4 py-12 text-white md:px-8 md:py-14">
            <div className="grid gap-8 xl:grid-cols-[1fr_1fr] xl:items-center">
              <div className="space-y-4">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-blue-200 uppercase">Kurumsal LMS katmani</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                  Sadece kurs vitrini degil, ekip performansini yoneten bir ogrenme altyapisi
                </h2>
                <p className="max-w-[560px] text-sm leading-7 text-slate-300 md:text-base">
                  Admin tarafinda kurs atama, progress izleme, video upload ve kullanici yonetimi aktif. Bu landing de
                  artik o yapinin pazarlama ile urun deneyimi arasindaki koprusu gibi calisiyor.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild className="rounded-full bg-white px-5 text-slate-950 hover:bg-slate-100">
                    <Link href={primaryHref}>Demo dashboard&apos;u ac</Link>
                  </Button>
                  <Button variant="outline" className="rounded-full border-white/20 bg-transparent px-5 text-white hover:bg-white/10">
                    Ekip paketlerini gor
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {benefits.map((benefit) => (
                  <Card key={benefit.title} className="rounded-[24px] border-white/10 bg-white/5 text-white shadow-none">
                    <CardContent className="space-y-4 p-5">
                      <div className="inline-flex rounded-2xl bg-white/10 p-3 text-blue-200">
                        <benefit.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold tracking-tight">{benefit.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-300">{benefit.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>
        </main>

        <footer className="bg-white px-4 py-8 md:px-8">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
            <div className="space-y-4">
              <Image src="/aec-akademi-logo.svg" alt="AEC Akademi" width={220} height={52} className="h-auto w-[190px]" />
              <p className="max-w-[340px] text-sm leading-7 text-slate-600">
                AEC ekipleri icin modern LMS: kurs katalogu, ogrenme yollari, progress takibi ve rol bazli admin paneli.
              </p>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-950">Platform</p>
              <Link href="#kurslar" className="block">Katalog</Link>
              <Link href="#yollar" className="block">Ogrenme yollari</Link>
              <Link href="#kurumsal" className="block">Kurumsal</Link>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-950">Kaynaklar</p>
              <span className="block">Sertifika programlari</span>
              <span className="block">Template kutuphanesi</span>
              <span className="block">Checklist paketleri</span>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-950">Hizli erisim</p>
              <Link href="/login" className="block">Giris yap</Link>
              <Link href={dashboardHref} className="block">Dashboard</Link>
              <span className="block">iletisim@aecakademi.com</span>
            </div>
          </div>
          <Separator className="mt-8 bg-slate-200" />
          <div className="flex flex-col gap-3 pt-5 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
            <p>AEC Akademi landing page, daha katalog-odakli ve LMS standardina yakin hale getirildi.</p>
            <p>Built for architecture, engineering and construction teams.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
