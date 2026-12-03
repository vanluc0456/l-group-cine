import type { MediaItemDTO } from '@cineflow/shared-types';
import { API_BASE_URL } from '@/lib/api';
import { HomeClient, type HomeCatalogData } from '@/components/HomeClient';

export const revalidate = 180;

async function fetchInitialHome(): Promise<{
  initialData: HomeCatalogData | null;
  initialLiveChannels: MediaItemDTO[];
}> {
  try {
    const [homeRes, liveRes] = await Promise.allSettled([
      fetch(`${API_BASE_URL}/api/catalog/home`, {
        next: { revalidate: 180 },
        signal: AbortSignal.timeout(8000),
      }),
      fetch(
        `${API_BASE_URL}/api/catalog?genre=${encodeURIComponent('Truyền hình trực tuyến')}&limit=12`,
        {
          next: { revalidate: 180 },
          signal: AbortSignal.timeout(8000),
        }
      ),
    ]);

    const initialData =
      homeRes.status === 'fulfilled' && homeRes.value.ok
        ? ((await homeRes.value.json()) as HomeCatalogData)
        : null;

    const initialLiveChannels =
      liveRes.status === 'fulfilled' && liveRes.value.ok
        ? (((await liveRes.value.json()) as { items?: MediaItemDTO[] }).items ?? [])
        : [];

    return { initialData, initialLiveChannels };
  } catch {
    return { initialData: null, initialLiveChannels: [] };
  }
}

export default async function HomePage() {
  const { initialData, initialLiveChannels } = await fetchInitialHome();
  return <HomeClient initialData={initialData} initialLiveChannels={initialLiveChannels} />;
}
