export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
}

export function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export function getImageUrl(imagePath?: string | string[]): string {
  if (!imagePath) return 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop';
  const first = Array.isArray(imagePath) ? imagePath[0] : imagePath;
  if (!first || typeof first !== 'string') {
    return 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop';
  }
  if (first.startsWith('http://') || first.startsWith('https://') || first.startsWith('data:')) {
    return first;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const backendHost = apiBase.replace(/\/api\/?$/, '');
  return `${backendHost}${first.startsWith('/') ? '' : '/'}${first}`;
}

export function deduplicateProducts<T extends { _id?: string; name?: string }>(items: T[]): T[] {
  if (!Array.isArray(items)) return [];
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();

  return items.filter((item) => {
    if (!item) return false;
    const id = item._id ? String(item._id).trim() : '';
    const name = item.name ? String(item.name).toLowerCase().trim() : '';

    if (id && seenIds.has(id)) return false;
    if (name && seenNames.has(name)) return false;

    if (id) seenIds.add(id);
    if (name) seenNames.add(name);
    return true;
  });
}
