"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, UploadCloud, Video } from "lucide-react";

import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";

type LessonVideoUploadProps = {
  lessonId: string;
  title: string;
  videoProvider?: "EXTERNAL" | "BUNNY";
  videoStatus?: string | null;
  onUploaded?: () => void;
};

export function LessonVideoUpload({
  lessonId,
  title,
  videoProvider = "EXTERNAL",
  videoStatus,
  onUploaded,
}: LessonVideoUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [isPending, startTransition] = useTransition();

  function uploadSelectedFile() {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setMessage("Upload icin once bir video dosyasi sec.");
      return;
    }

    startTransition(async () => {
      setMessage("");
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/admin/lessons/${lessonId}/video`, {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(payload.error ?? "Video upload basarisiz oldu.");
        return;
      }

      toast({
        variant: "success",
        title: "Video upload basladi",
        description: `${title} Bunny Stream'e yollandı. Islenmesi birkaç dakika sürebilir.`,
      });

      setSelectedFileName("");
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      onUploaded?.();
    });
  }

  return (
    <div className="rounded-xl border border-dashed border-violet-200 bg-violet-50/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-800">Bunny video upload</p>
          <p className="text-xs text-slate-500">
            Provider: {videoProvider} {videoStatus ? `• Status: ${videoStatus}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Video className="h-4 w-4" />
          {selectedFileName || "Video secilmedi"}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          onChange={(event) => setSelectedFileName(event.target.files?.[0]?.name ?? "")}
          className="block w-full max-w-xs rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
        />
        <Button type="button" onClick={uploadSelectedFile} disabled={isPending}>
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {videoProvider === "BUNNY" ? "Videoyu degistir" : "Bunny'ye yukle"}
        </Button>
      </div>

      {message ? <p className="mt-2 text-xs font-medium text-red-600">{message}</p> : null}
    </div>
  );
}
