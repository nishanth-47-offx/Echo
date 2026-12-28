export interface YouTubePlaylistSummary {
  id: string;
  title: string;
  description: string;
  itemCount: number;
  thumbnailUrl: string;
  channelTitle: string;
  watchUrl: string;
}

export interface YouTubeTrackItem {
  id: string;
  title: string;
  artist: string;
  thumbnailUrl: string;
  videoId: string;
  watchUrl: string;
}

export class YouTubeApiError extends Error {
  public readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'YouTubeApiError';
    this.status = status;
  }
}

async function ytFetch<T>(url: string, accessToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    let reason = `YouTube API request failed (${res.status}).`;
    try {
      const errBody = (await res.json()) as { error?: { message?: string } };
      if (errBody?.error?.message) reason = errBody.error.message;
    } catch {
      // Keep default message
    }
    throw new YouTubeApiError(reason, res.status);
  }

  return (await res.json()) as T;
}

interface YtPlaylistsResponse {
  items?: Array<{
    id?: string;
    snippet?: {
      title?: string;
      description?: string;
      channelTitle?: string;
      thumbnails?: {
        high?: { url?: string };
        medium?: { url?: string };
        default?: { url?: string };
      };
    };
    contentDetails?: { itemCount?: number };
  }>;
}

export async function fetchUserYouTubePlaylists(
  accessToken: string
): Promise<YouTubePlaylistSummary[]> {
  const params = new URLSearchParams({
    part: 'snippet,contentDetails',
    mine: 'true',
    maxResults: '25',
  });
  const data = await ytFetch<YtPlaylistsResponse>(
    `https://www.googleapis.com/youtube/v3/playlists?${params.toString()}`,
    accessToken
  );

  return (data.items ?? [])
    .filter((item): item is Required<Pick<typeof item, 'id'>> & typeof item => Boolean(item.id))
    .map((item) => {
      const thumb =
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.medium?.url ||
        item.snippet?.thumbnails?.default?.url ||
        '';
      return {
        id: item.id,
        title: item.snippet?.title?.trim() || 'Untitled Playlist',
        description: item.snippet?.description?.trim() || '',
        itemCount: item.contentDetails?.itemCount ?? 0,
        thumbnailUrl: thumb,
        channelTitle: item.snippet?.channelTitle?.trim() || 'YouTube Music',
        watchUrl: `https://music.youtube.com/playlist?list=${encodeURIComponent(item.id)}`,
      };
    });
}

interface YtPlaylistItemsResponse {
  items?: Array<{
    id?: string;
    snippet?: {
      title?: string;
      videoOwnerChannelTitle?: string;
      channelTitle?: string;
      resourceId?: { videoId?: string };
      thumbnails?: {
        high?: { url?: string };
        medium?: { url?: string };
        default?: { url?: string };
      };
    };
  }>;
}

export async function fetchYouTubePlaylistTracks(
  accessToken: string,
  playlistId: string
): Promise<YouTubeTrackItem[]> {
  const params = new URLSearchParams({
    part: 'snippet',
    playlistId,
    maxResults: '50',
  });
  const data = await ytFetch<YtPlaylistItemsResponse>(
    `https://www.googleapis.com/youtube/v3/playlistItems?${params.toString()}`,
    accessToken
  );

  return (data.items ?? [])
    .map((item, idx) => {
      const videoId = item.snippet?.resourceId?.videoId || '';
      const rawTitle = item.snippet?.title?.trim() || 'Untitled track';
      if (rawTitle === 'Deleted video' || rawTitle === 'Private video') return null;
      const thumb =
        item.snippet?.thumbnails?.medium?.url ||
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.default?.url ||
        '';
      const artist =
        item.snippet?.videoOwnerChannelTitle?.replace(/\s*-\s*Topic$/i, '').trim() ||
        item.snippet?.channelTitle?.trim() ||
        'YouTube Music';
      return {
        id: item.id || `${playlistId}-${idx}`,
        title: rawTitle,
        artist,
        thumbnailUrl: thumb,
        videoId,
        watchUrl: videoId
          ? `https://music.youtube.com/watch?v=${encodeURIComponent(videoId)}`
          : `https://music.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`,
      };
    })
    .filter((t): t is YouTubeTrackItem => t !== null);
}
