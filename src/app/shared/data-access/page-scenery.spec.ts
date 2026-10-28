import { regionScenery, routeScenery } from './page-scenery';
import { REGION_VIEWPOINTS } from '../../features/map/data/region-viewpoints';

describe('page scenery selection', () => {
  it('gives every map region a deterministic background and limits photos to curated localities', () => {
    const regionIds = Object.keys(REGION_VIEWPOINTS);
    const images = regionIds.map(id => regionScenery(id).imageUrl);
    expect(regionIds.length).toBe(95);
    expect(new Set(images).size).toBe(regionIds.length);
    expect(regionScenery('26170').label).toContain('Trị An');
    expect(regionScenery('26122').label).toContain('Cát Tiên');
    expect(regionScenery('26041').label).toContain('Bửu Long');
    expect(regionScenery('25222').sourceUrl).toBeUndefined();
    for (const id of regionIds) expect(regionScenery(id).imageUrl).toBe(regionScenery(id).imageUrl);
  });

  it('selects distinct catalog art, responds to region navigation, and leaves unrelated routes plain', () => {
    const images = ['/lessons', '/books', '/questions', '/games', '/panorama'].map(url => routeScenery(url)!.imageUrl);
    expect(new Set(images).size).toBe(5);
    expect(routeScenery('/lessons?region=26170')?.imageUrl).not.toBe(routeScenery('/lessons?region=26122')?.imageUrl);
    expect(routeScenery('/regions/26170/explore')).toEqual(regionScenery('26170'));
    expect(routeScenery('/regions/26122')).toEqual(regionScenery('26122'));
    for (const url of ['/', '/map', '/teacher', '/books/sample', '/lessons/sample']) expect(routeScenery(url)).toBeNull();
  });
});
