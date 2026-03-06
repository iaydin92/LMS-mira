import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CirclePlay,
  Clock3,
  Download,
  FileBadge2,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  MonitorPlay,
  Search,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { notFound } from "next/navigation";

import { auth, signOut } from "@/auth";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getPublicCourseBySlug,
  getPublicCourseStats,
  publicCourseCatalog,
  type PublicCourse,
} from "@/lib/public-course-catalog";

type PublicCoursePageProps = {
  params: Promise<{ slug: string }>;
};

type CoursePresentation = {
  subtitle: string;
  breadcrumbs: string[];
  updatedAt: string;
  languages: string;
  topics: string[];
};

const presentationBySlug: Record<string, CoursePresentation> = {
  "revit-ile-bim-koordinasyonu": {
    subtitle: "Revit modeli, clash coordination ve teslim standardini ekipte uygulanabilir hale getiren pratik program.",
    breadcrumbs: ["BIM", "Diger Tasarim", "Revit ile BIM Koordinasyonu"],
    updatedAt: "02.2026",
    languages: "Turkce, Ingilizce altyazi",
    topics: ["BIM Coordination", "Model QA", "Navisworks", "Revit"],
  },
  "santiye-planlama-haftalik-uretim-takibi": {
    subtitle: "Haftalik plan, lookahead ve saha toplantilarini gercek uretim ritmine baglayan saha odakli egitim.",
    breadcrumbs: ["Saha", "Planlama", "Haftalik Uretim Takibi"],
    updatedAt: "01.2026",
    languages: "Turkce",
    topics: ["Lookahead", "Site Planning", "Weekly Tracking", "Field Ops"],
  },
  "metraj-kesif-ve-hak-edis": {
    subtitle: "Metraj, kesif ve hak edis zincirini teknik ofis standardina uygun sekilde kuran temel program.",
    breadcrumbs: ["Teknik Ofis", "Metraj", "Hak Edis"],
    updatedAt: "12.2025",
    languages: "Turkce",
    topics: ["Quantity Takeoff", "BOQ", "Progress Payment", "Technical Office"],
  },
  "yesil-bina-ve-surdurulebilir-tasarim": {
    subtitle: "Enerji, malzeme ve yesil bina kararlarini tasarim ve koordinasyon akisina yerlestir.",
    breadcrumbs: ["Surdurulebilirlik", "Tasarim", "Yesil Bina"],
    updatedAt: "11.2025",
    languages: "Turkce, Ingilizce altyazi",
    topics: ["LEED", "Sustainability", "Material Decisions", "Green Building"],
  },
  "primavera-p6-zamanlama-ve-gecikme-yonetimi": {
    subtitle: "Zaman cizelgesini raporlama, gecikme analizi ve yonetim karari uretecek sekilde kullanmayi ogren.",
    breadcrumbs: ["Planlama", "Primavera", "Delay Analysis"],
    updatedAt: "02.2026",
    languages: "Turkce",
    topics: ["Primavera P6", "Scheduling", "Delay Management", "Reporting"],
  },
  "detay-cizim-kalite-kontrol-ve-ofis-standardi": {
    subtitle: "Detay cizim, kalite kontrol ve ofis standardini tek akista toplayan teslim odakli program.",
    breadcrumbs: ["Tasarim Ofisi", "Detay Cizim", "QC"],
    updatedAt: "10.2025",
    languages: "Turkce",
    topics: ["Detailing", "Office Standards", "Drawing QA", "Documentation"],
  },
};

function getCoursePresentation(course: PublicCourse): CoursePresentation {
  return (
    presentationBySlug[course.slug] ?? {
      subtitle: course.description,
      breadcrumbs: [course.category, course.level, course.title],
      updatedAt: "01.2026",
      languages: "Turkce",
      topics: [course.category, course.level, "AEC Akademi"],
    }
  );
}

function getFeatureList(course: PublicCourse, lessonCount: number) {
  return [
    `${course.duration} uzunlugunda hazir video icerigi`,
    `${lessonCount} ders ve uygulama walkthrough`,
    "Indirilebilir template ve dokuman paketleri",
    "Mobil ve desktop erisimi",
    "Kurs bitirme sertifikasi",
  ];
}

function getOriginalPrice(price: string) {
  const digits = Number.parseInt(price.replace(/[^0-9]/g, ""), 10);
  if (Number.isNaN(digits)) return null;
  const original = Math.round((digits * 1.28) / 10) * 10;
  return `${original.toLocaleString("tr-TR")} TL`;
}

export async function generateStaticParams() {
  return publicCourseCatalog.map((course) => ({ slug: course.slug }));
}

export default async function PublicCoursePage({ params }: PublicCoursePageProps) {
  const [{ slug }, session] = await Promise.all([params, auth()]);
  const course = getPublicCourseBySlug(slug);

  if (!course) notFound();

  const stats = getPublicCourseStats(course);
  const presentation = getCoursePresentation(course);
  const dashboardHref = session?.user.role === "ADMIN" ? "/admin" : "/app";
  const enrollHref = session?.user ? dashboardHref : `/login?callbackUrl=${encodeURIComponent(`/courses/${course.slug}`)}`;
  const enrollLabel = session?.user
    ? session.user.role === "ADMIN"
      ? "Admin dashboard'a git"
      : "Dashboard'a gec"
    : "Hemen kaydolun";
  const relatedCourses = publicCourseCatalog.filter((item) => item.slug !== course.slug).slice(0, 3);
  const featureList = getFeatureList(course, stats.lessonCount);
  const originalPrice = getOriginalPrice(course.price);

  async function logoutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="min-h-screen bg-[#f7f7fb] text-slate-950">
      <div className="border-b border-[#bde8e5] bg-[#d6f3f0] px-4 py-3 text-center text-sm font-medium text-slate-800">
        Kursunuzu ve kariyer hedeflerinizi yaniniza alin. AEC Akademi deneyimini her cihazdan surdurun.
      </div>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1380px] items-center gap-4 px-4 py-4 md:px-6">
          <Link href="/" className="shrink-0">
            <Image src="/aec-akademi-logo.svg" alt="AEC Akademi" width={194} height={44} className="h-auto w-[172px]" priority />
          </Link>

          <div className="hidden flex-1 md:block">
            <div className="relative max-w-[860px]">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                aria-label="Kurs arama"
                placeholder="Dilediginiz seyi arayin"
                className="h-12 rounded-full border-slate-300 bg-white pl-11 text-base shadow-none"
              />
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {session?.user ? (
              <>
                <Button asChild variant="outline" className="rounded-full border-slate-300 bg-white text-slate-700">
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="h-4 w-4" />
                    {session.user.role === "ADMIN" ? "Admin" : "Dashboard"}
                  </Link>
                </Button>
                <form action={logoutAction}>
                  <Button type="submit" className="rounded-full bg-slate-950 hover:bg-slate-800">
                    <LogOut className="h-4 w-4" />
                    Cikis yap
                  </Button>
                </form>
              </>
            ) : (
              <Button asChild className="rounded-full bg-slate-950 hover:bg-slate-800">
                <Link href="/login">
                  <LogIn className="h-4 w-4" />
                  Giris yap
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#101322] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_24%,rgba(67,97,238,0.18),transparent_30%),radial-gradient(circle_at_66%_18%,rgba(59,130,246,0.12),transparent_26%),linear-gradient(180deg,#121526_0%,#0f1321_100%)]" />
        <div className="relative mx-auto grid max-w-[1380px] gap-10 px-4 py-12 md:px-6 lg:grid-cols-[minmax(0,820px)_420px] lg:py-16">
          <div className="space-y-6">
            <Button
              asChild
              variant="ghost"
              className="-ml-3 w-fit rounded-full px-3 text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Kataloga don
              </Link>
            </Button>

            <div className="flex flex-wrap items-center gap-2 text-[15px] text-[#c4b5fd]">
              {presentation.breadcrumbs.map((item, index) => (
                <div key={item} className="inline-flex items-center gap-2">
                  <span className={index === presentation.breadcrumbs.length - 1 ? "text-[#ddd6fe]" : "text-[#c4b5fd]"}>{item}</span>
                  {index !== presentation.breadcrumbs.length - 1 ? <span className="text-white/35">›</span> : null}
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <h1 className="max-w-[780px] text-4xl leading-[1.08] font-semibold tracking-tight text-white md:text-[58px]">
                {course.title}
              </h1>
              <p className="max-w-[720px] text-xl leading-9 text-slate-300">{presentation.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-base text-slate-200">
              <Badge className="rounded-md border-0 bg-[#d6f3f0] px-3 py-1 text-[15px] font-semibold text-[#0f4c5c] shadow-none">
                {course.badge}
              </Badge>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#fbbf24]">
                <Star className="h-4 w-4 fill-current" />
                {course.rating}
              </span>
              <Link href="#ilgili-kurslar" className="underline decoration-white/35 underline-offset-4 hover:decoration-white">
                {course.reviewCount}
              </Link>
              <span>{course.students}</span>
            </div>

            <p className="text-lg text-slate-300">
              Olusturan <span className="font-semibold text-white">{course.instructorName}</span>
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px] text-slate-300">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-slate-400" />
                Son guncelleme tarihi: {presentation.updatedAt}
              </span>
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-slate-400" />
                {presentation.languages}
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-400" />
                {course.level}
              </span>
            </div>
          </div>

          <div className="hidden lg:block" />
        </div>
      </section>

      <section className="mx-auto grid max-w-[1380px] gap-12 px-4 pb-20 md:px-6 lg:grid-cols-[minmax(0,820px)_420px]">
        <main className="space-y-14 pt-8 lg:pt-10">
          <section className="rounded-2xl border border-[#d6d9e4] bg-white p-8 md:p-10">
            <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Ogrenecekleriniz</h2>
            <div className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
              {course.outcomes.map((item) => (
                <div key={item} className="flex items-start gap-3 text-lg leading-8 text-slate-700">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-slate-900" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <div>
              <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Ilgili konulari kesfedin</h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {presentation.topics.map((topic) => (
                  <span key={topic} className="rounded-2xl border border-[#b9bfd4] bg-white px-5 py-3 text-xl font-semibold text-slate-800">
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Bu kursun icerigi:</h2>
              <div className="mt-6 grid gap-x-10 gap-y-5 md:grid-cols-2">
                {featureList.map((item, index) => {
                  const Icon =
                    index === 0
                      ? MonitorPlay
                      : index === 1
                        ? FileBadge2
                        : index === 2
                          ? Download
                          : index === 3
                            ? LayoutDashboard
                            : GraduationCap;

                  return (
                    <div key={item} className="flex items-start gap-3 text-lg leading-8 text-slate-700">
                      <Icon className="mt-1 h-5 w-5 shrink-0 text-slate-600" />
                      <span>{item}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section id="kurs-icerigi" className="space-y-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Kurs icerigi</h2>
                <p className="mt-4 text-xl text-slate-600">
                  {stats.moduleCount} bolum • {stats.lessonCount} ders • {course.duration} toplam uzunluk
                </p>
              </div>
              <Button variant="link" className="h-auto px-0 text-xl font-semibold text-[#7c3aed]">
                Tum bolumleri genislet
              </Button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#d6d9e4] bg-white">
              <Accordion type="multiple" defaultValue={["module-0"]} className="w-full">
                {course.curriculum.map((module, moduleIndex) => (
                  <AccordionItem key={module.title} value={`module-${moduleIndex}`} className="border-[#d6d9e4]">
                    <AccordionTrigger className="px-6 py-5 text-left hover:no-underline md:px-8">
                      <div className="flex min-w-0 flex-1 flex-col gap-2 pr-4 md:flex-row md:items-center md:justify-between">
                        <span className="text-[30px] leading-tight font-semibold text-slate-900">{module.title}</span>
                        <span className="text-lg text-slate-500">
                          {module.lessons.length} ders • {module.duration}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="border-t border-[#e6e8f1] bg-[#fafafe] px-0 pb-0">
                      <div className="divide-y divide-[#e6e8f1]">
                        {module.lessons.map((lesson) => (
                          <div key={lesson.title} className="grid gap-3 px-6 py-4 md:grid-cols-[minmax(0,1fr)_170px] md:items-center md:px-8">
                            <div className="flex items-start gap-3 text-lg text-slate-700">
                              <CirclePlay className="mt-1 h-5 w-5 shrink-0 text-slate-500" />
                              <div>
                                <p className="font-medium text-slate-900">{lesson.title}</p>
                                {lesson.preview ? (
                                  <p className="mt-1 text-sm font-medium text-[#7c3aed]">Ucretsiz onizleme dersi</p>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-500 md:justify-end">
                              {lesson.preview ? (
                                <Badge className="rounded-md border-0 bg-[#ede9fe] text-[#6d28d9] shadow-none">Onizleme</Badge>
                              ) : null}
                              <span>{lesson.duration}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>

          <section className="space-y-8">
            <div>
              <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Gereksinimler</h2>
              <ul className="mt-5 space-y-4 text-lg leading-8 text-slate-700">
                {course.requirements.map((item) => (
                  <li key={item} className="ml-6 list-disc pl-2">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Aciklama</h2>
              <div className="mt-5 max-w-[780px] space-y-5 text-lg leading-9 text-slate-700">
                <p>{course.overview}</p>
                <p>{course.description}</p>
                <p>{course.instructorBio}</p>
              </div>
            </div>
          </section>

          <section id="ilgili-kurslar" className="space-y-6 pb-6">
            <h2 className="text-[44px] leading-none font-semibold tracking-tight text-slate-900">Ogrencilerin kaydoldugu diger kurslar</h2>
            <div className="space-y-4">
              {relatedCourses.map((item) => (
                <div key={item.slug} className="flex flex-col gap-5 rounded-3xl border border-[#d6d9e4] bg-white p-5 md:flex-row md:items-center md:p-6">
                  <Image src={item.image} alt={item.title} width={220} height={136} className="h-28 w-full rounded-2xl object-cover md:w-40" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/courses/${item.slug}`} className="text-[30px] leading-tight font-semibold tracking-tight text-slate-900 hover:text-[#7c3aed]">
                      {item.title}
                    </Link>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                      <Badge className="rounded-md border-0 bg-[#ede9fe] text-[#6d28d9] shadow-none">{item.level}</Badge>
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1">
                        <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
                        {item.rating}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {item.students}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1">
                        <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                        {item.duration}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1">
                        <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                        Guncelleme: {getCoursePresentation(item).updatedAt}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-3 md:items-end">
                    <p className="text-3xl font-semibold text-slate-950">{item.price}</p>
                    <Button asChild className="rounded-full bg-slate-950 hover:bg-slate-800">
                      <Link href={`/courses/${item.slug}`}>Detaylari gor</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <aside className="relative pb-10 lg:block">
          <div className="mt-8 lg:sticky lg:top-6 lg:-mt-72">
            <div className="overflow-hidden rounded-2xl border border-[#d6d9e4] bg-white shadow-[0_20px_40px_rgba(15,23,42,0.14)]">
              <div className="group relative overflow-hidden border-b border-slate-200 bg-slate-950">
                <Image src={course.image} alt={course.title} width={1200} height={760} className="h-[270px] w-full object-cover opacity-85 transition duration-500 group-hover:scale-[1.03]" priority />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-slate-900 shadow-xl">
                    <CirclePlay className="h-12 w-12 fill-current" />
                  </div>
                </div>
                <p className="absolute right-6 bottom-6 left-6 text-[30px] leading-tight font-semibold text-white">Bu kursu onizle</p>
              </div>

              <div className="space-y-6 p-7">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <p className="text-4xl font-semibold tracking-tight text-slate-950">{course.price}</p>
                    {originalPrice ? <span className="text-xl text-slate-400 line-through">{originalPrice}</span> : null}
                  </div>
                  <p className="text-sm font-medium text-emerald-600">Bu hafta icin kampanyali fiyat</p>
                </div>

                <Button asChild className="h-14 w-full rounded-xl bg-[#7c3aed] text-lg font-semibold hover:bg-[#6d28d9]">
                  <Link href={enrollHref}>{enrollLabel}</Link>
                </Button>

                <div className="space-y-4">
                  <h3 className="text-[18px] font-semibold text-slate-900">Bu kursun icerigi:</h3>
                  <div className="space-y-4 text-[17px] leading-7 text-slate-700">
                    {featureList.map((item, index) => {
                      const Icon =
                        index === 0
                          ? MonitorPlay
                          : index === 1
                            ? FileBadge2
                            : index === 2
                              ? Download
                              : index === 3
                                ? LayoutDashboard
                                : GraduationCap;

                      return (
                        <div key={item} className="flex items-start gap-3">
                          <Icon className="mt-1 h-5 w-5 shrink-0 text-slate-700" />
                          <span>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                  Kayit sonrasi dashboard, video ilerlemesi ve kaynak dosyalari ayni hesap altinda saklanir.
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
