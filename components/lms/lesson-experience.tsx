"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleCheckBig, Clock3, LoaderCircle, Play } from "lucide-react";
import { useRouter } from "next/navigation";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type ProgressState = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
type VideoProvider = "EXTERNAL" | "BUNNY";

type LessonExperienceProps = {
  courseProgressPercent: number;
  durationMin: number;
  lessonId: string;
  lessonTitle: string;
  initialLastPositionSec: number;
  initialStatus: ProgressState;
  videoProvider: VideoProvider;
  videoUrl: string | null;
};

type ProgressPayload = {
  lessonId: string;
  lastPositionSec?: number;
  status?: ProgressState;
  markCompleted?: boolean;
  durationSec?: number;
};

type PlayerJsInstance = {
  on: (event: string, callback: (data?: { seconds?: number; duration?: number }) => void) => void;
  off: (event: string, callback?: (data?: { seconds?: number; duration?: number }) => void) => void;
  getDuration: (callback: (duration: number) => void) => void;
  setCurrentTime: (seconds: number) => void;
};

declare global {
  interface Window {
    playerjs?: {
      Player: new (target: HTMLIFrameElement | string) => PlayerJsInstance;
    };
    __aecBunnyPlayerPromise?: Promise<NonNullable<Window["playerjs"]>>;
  }
}

const AUTOSAVE_INTERVAL_MS = 12_000;
const COMPLETION_THRESHOLD = 0.9;
const MIN_POSITION_DELTA_SEC = 5;

function formatSeconds(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function buildEmbedUrl(videoUrl: string) {
  try {
    const url = new URL(videoUrl);
    url.searchParams.set("playsinline", "true");
    url.searchParams.set("preload", "true");
    url.searchParams.set("responsive", "false");
    return url.toString();
  } catch {
    return videoUrl;
  }
}

function loadBunnyPlayer() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window is not available"));
  }

  if (window.playerjs) {
    return Promise.resolve(window.playerjs);
  }

  if (!window.__aecBunnyPlayerPromise) {
    window.__aecBunnyPlayerPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[data-aec-playerjs="true"]',
      );

      if (existingScript) {
        existingScript.addEventListener("load", () => {
          if (window.playerjs) {
            resolve(window.playerjs);
            return;
          }
          reject(new Error("playerjs script loaded but API is missing"));
        });
        existingScript.addEventListener("error", () => {
          reject(new Error("playerjs script failed to load"));
        });
        return;
      }

      const script = document.createElement("script");
      script.src = "https://assets.mediadelivery.net/playerjs/playerjs-latest.min.js";
      script.async = true;
      script.dataset.aecPlayerjs = "true";
      script.onload = () => {
        if (window.playerjs) {
          resolve(window.playerjs);
          return;
        }
        reject(new Error("playerjs script loaded but API is missing"));
      };
      script.onerror = () => reject(new Error("playerjs script failed to load"));
      document.body.appendChild(script);
    });
  }

  return window.__aecBunnyPlayerPromise;
}

export function LessonExperience({
  courseProgressPercent,
  durationMin,
  lessonId,
  lessonTitle,
  initialLastPositionSec,
  initialStatus,
  videoProvider,
  videoUrl,
}: LessonExperienceProps) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const hasAutoTracking = videoProvider === "BUNNY" && Boolean(videoUrl);
  const [status, setStatus] = useState<ProgressState>(initialStatus);
  const [lastSavedPositionSec, setLastSavedPositionSec] = useState(initialLastPositionSec);
  const [currentPositionSec, setCurrentPositionSec] = useState(initialLastPositionSec);
  const [durationSec, setDurationSec] = useState(durationMin * 60);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(
    hasAutoTracking
      ? "Oynatma sirasinda ilerleme otomatik kaydedilir."
      : "Bu player icin otomatik takip kapali. Manuel kaydet veya tamamla kullan.",
  );

  const isCompletedRef = useRef(initialStatus === "COMPLETED");
  const statusRef = useRef<ProgressState>(initialStatus);
  const isPlayingRef = useRef(false);
  const latestPositionRef = useRef(initialLastPositionSec);
  const latestDurationRef = useRef(durationMin * 60);
  const lastSyncedPositionRef = useRef(initialLastPositionSec);
  const pendingPayloadRef = useRef<ProgressPayload | null>(null);
  const isRequestInFlightRef = useRef(false);
  const didRefreshAfterCompleteRef = useRef(false);
  const hasResumedOnceRef = useRef(false);

  const embedUrl = useMemo(() => {
    if (!videoUrl) {
      return null;
    }
    if (videoProvider !== "BUNNY") {
      return videoUrl;
    }
    return buildEmbedUrl(videoUrl);
  }, [videoProvider, videoUrl]);

  const queueProgressUpdate = useCallback(
    async (
      payload: ProgressPayload,
      options?: {
        force?: boolean;
        refreshOnSuccess?: boolean;
        successMessage?: string;
      },
    ) => {
      const normalizedPosition = Math.max(
        payload.lastPositionSec ?? 0,
        lastSyncedPositionRef.current,
      );
      const normalizedDuration = Math.max(payload.durationSec ?? latestDurationRef.current, 0);
      const shouldComplete =
        payload.markCompleted ||
        payload.status === "COMPLETED" ||
        (normalizedDuration > 0 && normalizedPosition / normalizedDuration >= COMPLETION_THRESHOLD);
      const nextStatus: ProgressState | undefined = shouldComplete
        ? "COMPLETED"
        : normalizedPosition > 0 || payload.status === "IN_PROGRESS"
          ? "IN_PROGRESS"
          : payload.status;

      if (
        !options?.force &&
        !shouldComplete &&
        Math.abs(normalizedPosition - lastSyncedPositionRef.current) < MIN_POSITION_DELTA_SEC
      ) {
        return;
      }

      const mergedPayload: ProgressPayload = {
        lessonId,
        lastPositionSec: normalizedPosition,
        durationSec: normalizedDuration || undefined,
        status: nextStatus,
        markCompleted: shouldComplete ? true : undefined,
      };

      pendingPayloadRef.current = mergedPayload;
      if (isRequestInFlightRef.current) {
        return;
      }

      isRequestInFlightRef.current = true;
      setIsSaving(true);

      while (pendingPayloadRef.current) {
        const nextPayload = pendingPayloadRef.current;
        pendingPayloadRef.current = null;

        try {
          const response = await fetch("/api/app/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nextPayload),
            keepalive: options?.force,
          });

          if (!response.ok) {
            setSaveMessage("Progress kaydi basarisiz oldu.");
            continue;
          }

          const body = (await response.json()) as {
            data?: {
              lastPositionSec: number;
              status: ProgressState;
            };
          };

          const savedStatus =
            body.data?.status ??
            nextPayload.status ??
            (isCompletedRef.current ? "COMPLETED" : statusRef.current);
          const savedPosition = body.data?.lastPositionSec ?? nextPayload.lastPositionSec ?? 0;

          setStatus(savedStatus);
          statusRef.current = savedStatus;
          setLastSavedPositionSec(savedPosition);
          lastSyncedPositionRef.current = savedPosition;
          latestPositionRef.current = Math.max(latestPositionRef.current, savedPosition);

          if (savedStatus === "COMPLETED") {
            isCompletedRef.current = true;
            setSaveMessage(options?.successMessage ?? "Ders tamamlandi.");
            if (!didRefreshAfterCompleteRef.current) {
              didRefreshAfterCompleteRef.current = true;
              router.refresh();
            }
          } else {
            setSaveMessage(options?.successMessage ?? "Ilerleme kaydedildi.");
          }
        } catch {
          setSaveMessage("Progress kaydi basarisiz oldu.");
        }
      }

      isRequestInFlightRef.current = false;
      setIsSaving(false);
    },
    [lessonId, router],
  );

  useEffect(() => {
    latestPositionRef.current = currentPositionSec;
  }, [currentPositionSec]);

  useEffect(() => {
      latestDurationRef.current = durationSec;
  }, [durationSec]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (!hasAutoTracking || !iframeRef.current || !embedUrl) {
      return;
    }

    let cancelled = false;
    let player: PlayerJsInstance | null = null;

    const handleTimeUpdate = (event?: { seconds?: number; duration?: number }) => {
      const nextSeconds = Math.max(0, Math.floor(event?.seconds ?? 0));
      const nextDuration = Math.max(
        Math.floor(event?.duration ?? latestDurationRef.current),
        durationMin * 60,
      );

      latestPositionRef.current = nextSeconds;
      latestDurationRef.current = nextDuration;
      setCurrentPositionSec(nextSeconds);
      setDurationSec(nextDuration);

      if (isCompletedRef.current) {
        return;
      }

      if (nextSeconds > 0) {
        setStatus((current) => (current === "NOT_STARTED" ? "IN_PROGRESS" : current));
      }

      if (nextDuration > 0 && nextSeconds / nextDuration >= COMPLETION_THRESHOLD) {
        void queueProgressUpdate(
          {
            lessonId,
            lastPositionSec: nextSeconds,
            durationSec: nextDuration,
            status: "COMPLETED",
            markCompleted: true,
          },
          {
            force: true,
            refreshOnSuccess: true,
            successMessage: "Ders %90 izlendi ve tamamlandi.",
          },
        );
      }
    };

    const handlePlay = () => {
      isPlayingRef.current = true;
      setSaveMessage("Oynatma aktif. Ilerleme otomatik kaydedilecek.");
    };

    const handlePause = () => {
      isPlayingRef.current = false;
      void queueProgressUpdate(
        {
          lessonId,
          lastPositionSec: latestPositionRef.current,
          durationSec: latestDurationRef.current,
          status: isCompletedRef.current ? "COMPLETED" : "IN_PROGRESS",
        },
        { force: true, successMessage: "Duraklatildi. Son pozisyon kaydedildi." },
      );
    };

    const handleSeeked = () => {
      void queueProgressUpdate(
        {
          lessonId,
          lastPositionSec: latestPositionRef.current,
          durationSec: latestDurationRef.current,
          status: isCompletedRef.current ? "COMPLETED" : "IN_PROGRESS",
        },
        { force: true, successMessage: "Yeni izleme noktasi kaydedildi." },
      );
    };

    const handleEnded = () => {
      isPlayingRef.current = false;
      void queueProgressUpdate(
        {
          lessonId,
          lastPositionSec: latestDurationRef.current,
          durationSec: latestDurationRef.current,
          status: "COMPLETED",
          markCompleted: true,
        },
        {
          force: true,
          refreshOnSuccess: true,
          successMessage: "Video bitti. Ders tamamlandi.",
        },
      );
    };

    loadBunnyPlayer()
      .then((playerjs) => {
        if (cancelled || !iframeRef.current) {
          return;
        }

        player = new playerjs.Player(iframeRef.current);
        player.on("ready", () => {
          if (cancelled || !player) {
            return;
          }

          player.getDuration((value) => {
            const nextDuration = Math.max(Math.floor(value || 0), durationMin * 60);
            latestDurationRef.current = nextDuration;
            setDurationSec(nextDuration);

            if (
              initialLastPositionSec > 0 &&
              initialLastPositionSec < Math.max(nextDuration - 5, 5) &&
              !hasResumedOnceRef.current
            ) {
              hasResumedOnceRef.current = true;
              player?.setCurrentTime(initialLastPositionSec);
              latestPositionRef.current = initialLastPositionSec;
              setCurrentPositionSec(initialLastPositionSec);
            }
          });
        });
        player.on("timeupdate", handleTimeUpdate);
        player.on("play", handlePlay);
        player.on("pause", handlePause);
        player.on("seeked", handleSeeked);
        player.on("ended", handleEnded);
      })
      .catch(() => {
        setSaveMessage("Bunny player API yuklenemedi. Manuel kaydetme kullan.");
      });

    const autosaveInterval = window.setInterval(() => {
      if (!isPlayingRef.current || isCompletedRef.current) {
        return;
      }

      void queueProgressUpdate(
        {
          lessonId,
          lastPositionSec: latestPositionRef.current,
          durationSec: latestDurationRef.current,
          status: "IN_PROGRESS",
        },
        { successMessage: "Ilerleme otomatik kaydedildi." },
      );
    }, AUTOSAVE_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        void queueProgressUpdate(
          {
            lessonId,
            lastPositionSec: latestPositionRef.current,
            durationSec: latestDurationRef.current,
            status: isCompletedRef.current ? "COMPLETED" : "IN_PROGRESS",
          },
          { force: true, successMessage: "Sayfa arka plana alindi. Ilerleme kaydedildi." },
        );
      }
    };

    const handlePageHide = () => {
      void queueProgressUpdate(
        {
          lessonId,
          lastPositionSec: latestPositionRef.current,
          durationSec: latestDurationRef.current,
          status: isCompletedRef.current ? "COMPLETED" : "IN_PROGRESS",
        },
        { force: true, successMessage: "Cikmadan once ilerleme kaydedildi." },
      );
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      cancelled = true;
      window.clearInterval(autosaveInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
      player?.off("timeupdate", handleTimeUpdate);
      player?.off("play", handlePlay);
      player?.off("pause", handlePause);
      player?.off("seeked", handleSeeked);
      player?.off("ended", handleEnded);
      void queueProgressUpdate(
        {
          lessonId,
          lastPositionSec: latestPositionRef.current,
          durationSec: latestDurationRef.current,
          status: isCompletedRef.current ? "COMPLETED" : "IN_PROGRESS",
        },
        { force: true },
      );
    };
  }, [
    durationMin,
    embedUrl,
    hasAutoTracking,
    initialLastPositionSec,
    lessonId,
    queueProgressUpdate,
  ]);

  const watchedPercent =
    durationSec > 0 ? Math.min(100, Math.round((currentPositionSec / durationSec) * 100)) : 0;

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
        {embedUrl ? (
          <div className="flex aspect-video items-center justify-center">
            <iframe
              ref={iframeRef}
              title={lessonTitle}
              src={embedUrl}
              className="h-full w-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex aspect-video items-center justify-center p-8 text-center text-slate-300">
            This lesson does not have a video yet. Ask an admin to upload one from the course content screen.
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardContent className="space-y-4 p-4">
            <p className="text-muted-foreground text-sm">Course progress</p>
            <Progress value={courseProgressPercent} />
            <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-4 w-4" /> Duration: {durationMin} min
              </span>
              <span className="inline-flex items-center gap-1">
                <Play className="h-4 w-4" /> Status: {status}
              </span>
              <span className="inline-flex items-center gap-1">
                Watched: {watchedPercent}% ({formatSeconds(currentPositionSec)})
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3 p-4">
            <p className="font-medium text-slate-800">Actions</p>
            <Button
              className="w-full"
              disabled={isSaving}
              onClick={() =>
                void queueProgressUpdate(
                  {
                    lessonId,
                    lastPositionSec: Math.max(currentPositionSec, lastSavedPositionSec, 1),
                    durationSec,
                    status: "IN_PROGRESS",
                  },
                  { force: true, successMessage: "Ilerleme manuel olarak kaydedildi." },
                )
              }
            >
              {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              Save progress
            </Button>
            <Button
              className="w-full"
              variant="secondary"
              disabled={isSaving || status === "COMPLETED"}
              onClick={() =>
                void queueProgressUpdate(
                  {
                    lessonId,
                    lastPositionSec: Math.max(currentPositionSec, durationSec, lastSavedPositionSec),
                    durationSec,
                    status: "COMPLETED",
                    markCompleted: true,
                  },
                  {
                    force: true,
                    refreshOnSuccess: true,
                    successMessage: "Ders manuel olarak tamamlandi.",
                  },
                )
              }
            >
              {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              Mark as completed
            </Button>
            <p className="text-muted-foreground text-xs">{saveMessage}</p>
            <p className="text-muted-foreground text-xs">
              Son kayit: {formatSeconds(lastSavedPositionSec)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Alert>
        <CircleCheckBig className="h-4 w-4" />
        <AlertTitle>{hasAutoTracking ? "Auto progress aktif" : "Manuel progress modu"}</AlertTitle>
        <AlertDescription>
          {hasAutoTracking
            ? "Bunny player timeupdate event'leri ile ilerleme 12 saniyede bir kaydedilir. %90 ve uzeri izleme otomatik tamamlanir."
            : "Bu video tipi otomatik olay yaymiyor. Save progress veya Mark as completed ile devam et."}
        </AlertDescription>
      </Alert>
    </div>
  );
}
