import { pageToSkipTake, toPaginated } from '../paginated.js';

describe('pagination helpers', () => {
  it('turns a page into skip/take', () => {
    expect(pageToSkipTake(1, 20)).toEqual({ skip: 0, take: 20 });
    expect(pageToSkipTake(3, 10)).toEqual({ skip: 20, take: 10 });
  });

  it('counts pages, with at least one page when empty', () => {
    expect(toPaginated(['a'], 41, 1, 20).meta).toEqual({ page: 1, limit: 20, total: 41, totalPages: 3 });
    expect(toPaginated([], 0, 1, 20).meta.totalPages).toBe(1);
  });
});
