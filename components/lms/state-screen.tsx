import { Ban, CircleAlert, LoaderCircle, SearchX } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { UiState } from "@/lib/ui-state";

type StateScreenProps = {
  state: Exclude<UiState, "default">;
  title?: string;
  description?: string;
};

const defaults: Record<Exclude<UiState, "default">, { title: string; description: string }> = {
  loading: {
    title: "Yukleniyor",
    description: "Icerik hazirlaniyor. Bir kac saniye icinde goruntulenecek.",
  },
  empty: {
    title: "Veri Bulunamadi",
    description: "Bu sayfa icin henuz veri yok. Mock veriyi degistirip tekrar deneyin.",
  },
  error: {
    title: "Beklenmeyen Hata",
    description: "Istek islenirken bir hata olustu. Lutfen tekrar deneyin.",
  },
  "403": {
    title: "Erisim Reddedildi",
    description: "Bu kaynaga erismek icin yetkiniz bulunmuyor.",
  },
  "404": {
    title: "Kayit Bulunamadi",
    description: "Istenen kayit mevcut degil veya silinmis olabilir.",
  },
};

export function StateScreen({ state, title, description }: StateScreenProps) {
  const content = defaults[state];
  const heading = title ?? content.title;
  const detail = description ?? content.description;

  return (
    <Card>
      <CardContent className="flex min-h-[320px] flex-col items-start justify-center gap-5 p-8">
        <div className="bg-secondary text-primary flex h-12 w-12 items-center justify-center rounded-full">
          {state === "loading" && <LoaderCircle className="h-6 w-6 animate-spin" />}
          {state === "empty" && <SearchX className="h-6 w-6" />}
          {state === "error" && <CircleAlert className="h-6 w-6" />}
          {(state === "403" || state === "404") && <Ban className="h-6 w-6" />}
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-slate-800">{heading}</h2>
          <p className="text-muted-foreground max-w-xl">{detail}</p>
        </div>
        {(state === "error" || state === "403") && (
          <Alert className="max-w-xl">
            <AlertTitle>Demo modu</AlertTitle>
            <AlertDescription>
              Route state kontrolu icin URL sonuna <code>?state=default</code> ekleyebilirsin.
            </AlertDescription>
          </Alert>
        )}
        <Button variant="secondary" asChild>
          <a href="?state=default">Varsayilan duruma don</a>
        </Button>
      </CardContent>
    </Card>
  );
}
