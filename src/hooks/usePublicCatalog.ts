import { useEffect, useState } from 'react';

export interface PublicCatalogResult<T> {
  source: 'firebase' | 'baseline';
  items: T[];
}

export function usePublicCatalog<T>(
  load: () => Promise<PublicCatalogResult<T>>,
  fallback: T[]
): T[] {
  const [items, setItems] = useState(fallback);

  useEffect(() => {
    let active = true;
    void load()
      .then((result) => {
        if (active) setItems(result.items);
      })
      .catch((error: unknown) => {
        if (active) console.error('[Public catalog] Could not load Firestore data.', error);
      });

    return () => {
      active = false;
    };
  }, [fallback, load]);

  return items;
}
