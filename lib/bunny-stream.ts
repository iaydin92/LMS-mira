const BUNNY_STREAM_BASE_URL = "https://video.bunnycdn.com";
const BUNNY_EMBED_BASE_URL = "https://iframe.mediadelivery.net/embed";

type BunnyCreateVideoResponse = {
  guid: string;
  title: string;
  status?: number;
};

function getBunnyEnv() {
  const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
  const apiKey = process.env.BUNNY_STREAM_API_KEY;
  const cdnHostname = process.env.BUNNY_STREAM_CDN_HOSTNAME;

  if (!libraryId || !apiKey) {
    throw new Error("Bunny Stream is not configured. Set BUNNY_STREAM_LIBRARY_ID and BUNNY_STREAM_API_KEY.");
  }

  return { libraryId, apiKey, cdnHostname };
}

async function bunnyJsonRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const { apiKey } = getBunnyEnv();
  const response = await fetch(`${BUNNY_STREAM_BASE_URL}${path}`, {
    ...init,
    headers: {
      AccessKey: apiKey,
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(errorText || `Bunny API request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function createBunnyVideo(title: string) {
  const { libraryId } = getBunnyEnv();

  return bunnyJsonRequest<BunnyCreateVideoResponse>(`/library/${libraryId}/videos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });
}

export async function uploadBunnyVideoBinary(videoId: string, file: File) {
  const { libraryId, apiKey } = getBunnyEnv();
  const buffer = Buffer.from(await file.arrayBuffer());

  const response = await fetch(`${BUNNY_STREAM_BASE_URL}/library/${libraryId}/videos/${videoId}`, {
    method: "PUT",
    headers: {
      AccessKey: apiKey,
      "Content-Type": file.type || "application/octet-stream",
    },
    body: buffer,
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(errorText || `Bunny upload failed with ${response.status}`);
  }
}

export function buildBunnyEmbedUrl(videoId: string) {
  const { libraryId } = getBunnyEnv();
  return `${BUNNY_EMBED_BASE_URL}/${libraryId}/${videoId}`;
}

export function buildBunnyThumbnailUrl(videoId: string) {
  const { libraryId, cdnHostname } = getBunnyEnv();
  if (cdnHostname) {
    return `https://${cdnHostname}/${videoId}/thumbnail.jpg`;
  }
  return `https://vz-${libraryId}.b-cdn.net/${videoId}/thumbnail.jpg`;
}
