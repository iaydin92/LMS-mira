import Image from "next/image";
import Link from "next/link";
import { AuthError } from "next-auth";
import { KeyRound } from "lucide-react";
import { redirect } from "next/navigation";

import { signIn } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
};

const errorMessages: Record<string, string> = {
  CredentialsSignin: "Email veya sifre hatali.",
  default: "Giris basarisiz. Bilgileri kontrol edip tekrar deneyin.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl ?? "/app";
  const errorMessage = params.error ? errorMessages[params.error] ?? errorMessages.default : null;

  async function loginAction(formData: FormData) {
    "use server";

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const redirectTo = String(formData.get("callbackUrl") ?? "/app");

    try {
      await signIn("credentials", {
        email,
        password,
        redirectTo,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        const code = error.type === "CredentialsSignin" ? "CredentialsSignin" : "default";
        redirect(`/login?error=${code}&callbackUrl=${encodeURIComponent(redirectTo)}`);
      }
      throw error;
    }
  }

  return (
    <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1.1fr_1fr]">
      <Card className="hidden border-none bg-gradient-to-br from-[#568dff] via-[#4f83f1] to-[#3f6de0] text-white shadow-xl lg:block">
        <CardContent className="flex h-full flex-col justify-between p-10">
          <div className="space-y-4">
            <Badge className="inline-flex w-fit items-center gap-2 bg-white/20 text-white hover:bg-white/20">
              <Image src="/aec-akademi-mark.svg" alt="AEC Akademi" width={18} height={18} className="h-[18px] w-[18px]" />
              AEC Akademi
            </Badge>
            <h1 className="font-display text-4xl leading-tight font-semibold">
              Learn faster with a clean and structured platform
            </h1>
            <p className="text-white/85">
              Student ve Admin akislari icin Prisma + Auth.js altyapisi, shadcn componentleri
              ve role tabanli route guard aktif.
            </p>
          </div>

          <div className="grid gap-3 text-sm">
            <div className="rounded-xl bg-white/10 p-4">Credentials login + RBAC</div>
            <div className="rounded-xl bg-white/10 p-4">Student progress endpointleri</div>
            <div className="rounded-xl bg-white/10 p-4">Admin panel veri modeli</div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/70 shadow-lg">
        <CardHeader className="space-y-2">
          <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full">
            <Image src="/aec-akademi-mark.svg" alt="AEC Akademi" width={30} height={30} className="h-[30px] w-[30px]" />
          </div>
          <CardTitle className="font-display text-3xl text-slate-800">Sign in</CardTitle>
          <p className="text-muted-foreground text-sm">
            Demo users:
            <br />
            admin@example.com / Admin123!
            <br />
            aylin@example.com / Student123!
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {errorMessage && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage}
            </p>
          )}

          <form action={loginAction} className="space-y-5">
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="admin@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>

            <Button className="w-full" type="submit">
              <KeyRound className="h-4 w-4" />
              Login
            </Button>
          </form>

          <div className="grid gap-2 text-sm">
            <p className="text-muted-foreground">Hizli gecis linkleri:</p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="secondary" size="sm">
                <Link href="/app">Student Dashboard</Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href="/admin">Admin Dashboard</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
