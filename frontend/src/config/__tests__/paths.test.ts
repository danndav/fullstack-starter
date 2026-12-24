import { paths, safeRedirect } from '../paths';

describe('safeRedirect', () => {
  it('keeps paths inside the app', () => {
    expect(safeRedirect('/app/notes?page=2')).toBe('/app/notes?page=2');
  });

  it('refuses other sites and falls back to the dashboard', () => {
    for (const target of [
      'https://evil.example',
      '//evil.example',
      'javascript:alert(1)',
      '',
      null,
    ]) {
      expect(safeRedirect(target)).toBe(paths.app.dashboard.getHref());
    }
  });
});
