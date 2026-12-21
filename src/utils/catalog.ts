import type { AppCategory, ApplicationItem, AppStatus } from '../types/ecosystem';

export interface CatalogFilterOptions {
  category: AppCategory | 'all';
  status: AppStatus | 'all';
  query: string;
}

export function filterApplications(
  items: ApplicationItem[],
  options: CatalogFilterOptions
): ApplicationItem[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  return items.filter((item) => {
    if (options.category !== 'all' && item.category !== options.category) {
      return false;
    }

    if (options.status !== 'all' && item.status !== options.status) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableFields = [
      item.name.en,
      item.name.ar,
      item.tagline.en,
      item.tagline.ar,
      item.description.en,
      item.description.ar,
      item.category,
      ...item.features.en,
      ...item.features.ar,
    ];

    return searchableFields.some((field) =>
      field.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function countByStatus(items: ApplicationItem[]): Record<AppStatus, number> {
  return items.reduce<Record<AppStatus, number>>(
    (acc, item) => {
      acc[item.status] += 1;
      return acc;
    },
    { published: 0, in_development: 0, planned: 0 }
  );
}

export function sortApplicationsForShowcase(items: ApplicationItem[]): ApplicationItem[] {
  const statusPriority: Record<AppStatus, number> = {
    published: 0,
    in_development: 1,
    planned: 2,
  };

  return [...items].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) {
      return a.featured ? -1 : 1;
    }
    return statusPriority[a.status] - statusPriority[b.status];
  });
}
