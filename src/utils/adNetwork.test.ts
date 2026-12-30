import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALWAYS_BLOCKED_AD_DOMAINS,
  buildSandboxedAdIframeHtml,
  createDefaultAdNetworkConfig,
  isAllowedAdsterraScriptHost,
  isBlockedAdUrl,
  normalizeAdNetworkConfig,
  parseAdsterraEmbedSnippet,
  validateAdUnitScriptUrl,
  validateAffiliateUrl,
} from './adNetwork';
import {
  isValidStatsDate,
  parsePositiveIntParam,
  sanitizeGroupBy,
  summarizeAdStats,
} from '../server/adsterraService';
import { isSafeExternalUrl } from './validation';

test('default ad network config contains zero fake ads, zero Amazon cards, and starts disabled', () => {
  const cfg = createDefaultAdNetworkConfig('owner-1');
  assert.equal(cfg.globalEnabled, false);
  assert.equal(cfg.requireMarketingConsent, true);
  assert.equal(cfg.blockIntrusiveFormatsLocally, true);
  assert.equal(cfg.units.length, 0);
  assert.equal(cfg.affiliateLinks.length, 0);
  assert.equal(cfg.boostCpmStatus, 'unknown');
});

test('isBlockedAdUrl and isSafeExternalUrl block legacy popunders, gambling, betting, and adult URLs', () => {
  const badUrls = [
    'https://abscloud.org/1/e882e068dfd696bbd9fc563914537167',
    'https://bauval.org/22/45446cd8a6590f380dc8da17184d3568',
    'https://asiafilm.org/4/b0a9e64d7764f4d28251439454b6847d',
    'https://1xbet.com/ar',
    'https://melbet.com/promo',
    'https://example-ad.com/popunder/redirect',
    'https://offers.example.com/casino/bonus',
    'https://offers.example.com/smartlink/go',
    'https://site.example.com/adult/video',
  ];
  for (const url of badUrls) {
    assert.equal(isBlockedAdUrl(url), true, `Expected blocked: ${url}`);
    assert.equal(isSafeExternalUrl(url), false, `Expected unsafe external URL: ${url}`);
  }
  assert.ok(ALWAYS_BLOCKED_AD_DOMAINS.includes('abscloud.org'));
  assert.ok(ALWAYS_BLOCKED_AD_DOMAINS.includes('bauval.org'));
  assert.ok(ALWAYS_BLOCKED_AD_DOMAINS.includes('asiafilm.org'));
});

test('validateAdUnitScriptUrl accepts genuine HTTPS Adsterra banner hosts and rejects unsafe scripts', () => {
  const good = validateAdUnitScriptUrl(
    '//www.highperformanceformat.com/1234567890abcdef1234567890abcdef/invoke.js'
  );
  assert.equal(good.valid, true);
  assert.equal(
    good.normalized,
    'https://www.highperformanceformat.com/1234567890abcdef1234567890abcdef/invoke.js'
  );
  assert.equal(isAllowedAdsterraScriptHost('www.highperformanceformat.com'), true);
  assert.equal(isAllowedAdsterraScriptHost('evil-redirect.example.com'), false);

  assert.equal(validateAdUnitScriptUrl('https://evil.com/invoke.js').valid, false);
  assert.equal(validateAdUnitScriptUrl('http://www.highperformanceformat.com/abc/invoke.js').valid, false);
  assert.equal(validateAdUnitScriptUrl('javascript:alert(1)').valid, false);
  assert.equal(validateAdUnitScriptUrl('https://abscloud.org/1/abc.js').valid, false);
  assert.equal(validateAdUnitScriptUrl('https://www.highperformanceformat.com/smartlink/go').valid, false);
});

test('parseAdsterraEmbedSnippet parses genuine banner and native banner codes and rejects popunders', () => {
  const bannerSnippet = `
    <script type="text/javascript">
      atOptions = {
        'key' : 'abcdef1234567890abcdef1234567890',
        'format' : 'iframe',
        'height' : 90,
        'width' : 728,
        'params' : {}
      };
    </script>
    <script type="text/javascript" src="//www.highperformanceformat.com/abcdef1234567890abcdef1234567890/invoke.js"></script>
  `;
  const parsedBanner = parseAdsterraEmbedSnippet(bannerSnippet);
  assert.equal(parsedBanner.ok, true);
  assert.equal(parsedBanner.unit?.format, 'banner');
  assert.equal(parsedBanner.unit?.width, 728);
  assert.equal(parsedBanner.unit?.height, 90);

  const iframeHtml = buildSandboxedAdIframeHtml({
    id: 'u1',
    label: 'Top Banner',
    provider: 'adsterra',
    placementId: '12345',
    zoneKey: parsedBanner.unit!.zoneKey,
    scriptUrl: parsedBanner.unit!.scriptUrl,
    containerId: '',
    width: 728,
    height: 90,
    format: 'banner',
    position: 'top',
    enabled: true,
    notes: '',
  });
  assert.ok(iframeHtml?.includes('atOptions'));
  assert.ok(iframeHtml?.includes('https://www.highperformanceformat.com/'));

  const nativeSnippet = `
    <script async="async" data-cfasync="false" src="//pl12345678.profitabledisplaynetwork.com/1234567890abcdef1234567890abcdef/invoke.js"></script>
    <div id="container-1234567890abcdef1234567890abcdef"></div>
  `;
  const parsedNative = parseAdsterraEmbedSnippet(nativeSnippet);
  assert.equal(parsedNative.ok, true);
  assert.equal(parsedNative.unit?.format, 'native_banner');
  assert.equal(parsedNative.unit?.containerId, 'container-1234567890abcdef1234567890abcdef');

  const popunderSnippet = `<script src="//abscloud.org/1/e882e068dfd696bbd9fc563914537167"></script>`;
  assert.equal(parseAdsterraEmbedSnippet(popunderSnippet).ok, false);
  const smartlinkSnippet = `<script src="https://effectivegatecpm.com/smartlink/invoke.js"></script>`;
  assert.equal(parseAdsterraEmbedSnippet(smartlinkSnippet).ok, false);
});

test('normalizeAdNetworkConfig drops unsafe units and affiliate URLs automatically', () => {
  const cfg = normalizeAdNetworkConfig({
    globalEnabled: true,
    units: [
      {
        id: 'bad',
        scriptUrl: 'https://abscloud.org/bad.js',
        zoneKey: '1234567890abcdef',
        format: 'banner',
        position: 'top',
        enabled: true,
      },
      {
        id: 'good',
        scriptUrl: 'https://www.highperformanceformat.com/1234567890abcdef/invoke.js',
        zoneKey: '1234567890abcdef',
        width: 300,
        height: 250,
        format: 'banner',
        position: 'mid',
        enabled: true,
      },
    ],
    affiliateLinks: [
      { id: 'bad-aff', url: 'http://amazon.sa', labelEn: 'Insecure', enabled: true },
      { id: 'good-aff', url: 'https://www.amazon.sa/', labelEn: 'Approved', programName: 'Amazon Associates', enabled: true },
    ],
  });
  assert.equal(cfg.units.length, 1);
  assert.equal(cfg.units[0].id, 'good');
  assert.equal(cfg.affiliateLinks.length, 1);
  assert.equal(cfg.affiliateLinks[0].id, 'good-aff');
  assert.equal(validateAffiliateUrl('https://1xbet.com/').valid, false);
});

test('adsterraService helpers validate params and compute honest stats summaries', () => {
  assert.equal(isValidStatsDate('2026-12-30'), true);
  assert.equal(isValidStatsDate('2026/12/30'), false);
  assert.equal(isValidStatsDate('bad'), false);
  assert.equal(sanitizeGroupBy('placement'), 'placement');
  assert.equal(sanitizeGroupBy('drop_table'), 'date');
  assert.equal(parsePositiveIntParam('12345'), 12345);
  assert.equal(parsePositiveIntParam('-5'), null);
  assert.equal(parsePositiveIntParam('abc'), null);

  const empty = summarizeAdStats([]);
  assert.deepEqual(empty, { impressions: 0, clicks: 0, ctr: 0, cpm: 0, revenue: 0 });

  const sum = summarizeAdStats([
    { impressions: 1000, clicks: 20, ctr: 2, cpm: 1.5, revenue: 1.5 },
    { impressions: 1000, clicks: 30, ctr: 3, cpm: 2.5, revenue: 2.5 },
  ]);
  assert.equal(sum.impressions, 2000);
  assert.equal(sum.clicks, 50);
  assert.equal(sum.ctr, 2.5);
  assert.equal(sum.cpm, 2);
  assert.equal(sum.revenue, 4);
});
