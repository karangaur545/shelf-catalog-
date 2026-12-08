import { describe, expect, it } from 'vitest';
import type { ApiProduct } from '../types/api';
import { finalPrice, roundRating, stockInfo, toProductCardVM, toProductDetailVM, visibleDiscount } from './mappers';
import { getPageItems } from './pagination';
import { parseCatalogQuery, toSearchParams } from './urlState';

const base: ApiProduct = {
  id: 1,
  title: 'Lamp',
  description: 'A lamp',
  category: 'home-decoration',
  price: 14.99,
  discountPercentage: 15,
  rating: 4.556,
  stock: 12,
  tags: [],
  images: [],
  thumbnail: 't.webp',
};

describe('mappers', () => {
  it('computes the final price after discount, rounded to cents', () => {
    expect(finalPrice(14.99, 15)).toBe(12.74);
    expect(finalPrice(10, 0)).toBe(10);
  });

  it('hides discounts that would show as 0%', () => {
    expect(visibleDiscount(0.4)).toBeNull();
    expect(visibleDiscount(14.6)).toBe(15);
  });

  it('builds stock labels at the edges', () => {
    expect(stockInfo(0)).toEqual({ level: 'out', label: 'Out of stock' });
    expect(stockInfo(5)).toEqual({ level: 'low', label: 'Only 5 left' });
    expect(stockInfo(6)).toEqual({ level: 'in', label: 'In stock (6 left)' });
  });

  it('rounds rating to one decimal', () => {
    expect(roundRating(4.556)).toBe(4.6);
  });

  it('maps a card VM', () => {
    expect(toProductCardVM(base)).toEqual({
      id: 1,
      title: 'Lamp',
      thumbnail: 't.webp',
      price: 12.74,
      originalPrice: 14.99,
      discountPercent: 15,
      rating: 4.6,
      stock: { level: 'in', label: 'In stock (12 left)' },
    });
  });

  it('handles missing optional fields on the detail VM', () => {
    const vm = toProductDetailVM(base);
    expect(vm.brand).toBeNull();
    expect(vm.reviews).toEqual([]);
    expect(vm.images).toEqual(['t.webp']); // falls back to thumbnail
    expect(vm.categoryLabel).toBe('Home Decoration');
  });
});

describe('url state', () => {
  it('falls back to defaults for bad values', () => {
    expect(parseCatalogQuery(new URLSearchParams('page=-2&sort=nope'))).toEqual({
      q: '',
      category: '',
      sort: 'relevance',
      page: 1,
    });
  });

  it('round-trips and omits defaults', () => {
    const q = parseCatalogQuery(new URLSearchParams('category=laptops&sort=price-asc&page=2'));
    expect(toSearchParams(q).toString()).toBe('category=laptops&sort=price-asc&page=2');
    expect(toSearchParams({ q: '', category: '', sort: 'relevance', page: 1 }).toString()).toBe('');
  });
});

describe('pagination', () => {
  it('shows first, last and neighbours with ellipses', () => {
    expect(getPageItems(3, 17)).toEqual([1, 2, 3, 4, 'ellipsis-end', 17]);
    expect(getPageItems(9, 17)).toEqual([1, 'ellipsis-start', 8, 9, 10, 'ellipsis-end', 17]);
    expect(getPageItems(2, 4)).toEqual([1, 2, 3, 4]);
  });
});
