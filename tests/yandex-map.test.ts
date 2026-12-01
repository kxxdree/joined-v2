import assert from 'node:assert/strict'
import test from 'node:test'
import { parseYandexMapUrl, pointFromYandexMapUrl } from '../src/shared/lib/yandex-map.ts'
import { pointFromYandexMapHtml, resolveYandexMapPoint } from '../server/utils/yandex-map.ts'

const point = (value: string) => pointFromYandexMapUrl(new URL(value))

test('Yandex map links accept supported domains and reject foreign hosts and credentials', () => {
  for (const url of ['https://yandex.ru/maps/-/abc', 'yandex.com/maps/?ll=37,55', 'https://maps.yandex.ru/?ll=37,55', 'https://ya.cc/abc']) {
    assert.ok(parseYandexMapUrl(url), url)
  }
  for (const url of ['https://example.com/maps/', 'https://yandex.ru.evil.com/maps/', 'https://evil.yandex.ru/maps/', 'https://yandex.ru/search/', 'https://user@yandex.ru/maps/', 'https://yandex.ru:8080/maps/', 'javascript:alert(1)']) {
    assert.equal(parseYandexMapUrl(url), undefined, url)
  }
})

test('marker coordinates take precedence over map center and keep longitude/latitude order', () => {
  assert.deepEqual(point('https://yandex.ru/maps/?ll=38,56&whatshere%5Bpoint%5D=37.6385%2C55.7643'), { lat: 55.7643, lng: 37.6385 })
  assert.deepEqual(point('https://yandex.ru/maps/?ll=38,56&pt=37.6385,55.7643,pm2orm'), { lat: 55.7643, lng: 37.6385 })
  assert.deepEqual(point('https://yandex.ru/maps/?text=55.7643%2C%2037.6385&ll=38,56'), { lat: 55.7643, lng: 37.6385 })
  assert.deepEqual(point('https://yandex.ru/maps/?ll=-73.9857,40.7484'), { lat: 40.7484, lng: -73.9857 })
})

test('invalid points and organization or search viewport centers are not used as venue coordinates', () => {
  for (const url of ['?ll=181,55', '?ll=37,91', '?ll=,55', '?ll=37,NaN', '?pt=bad&ll=37,55', '?text=cafe&ll=37,55', '?mode=search&ll=37,55', 'org/cafe/123/?ll=37,55', '?oid=123&ll=37,55']) {
    assert.equal(point(`https://yandex.ru/maps/${url}`), undefined, url)
  }
})

test('organization coordinates are read from structured data, including arrays', () => {
  assert.deepEqual(pointFromYandexMapHtml(`<script type="application/ld+json">invalid</script><script type="application/ld+json">{"@graph":[{"geo":{"@type":"GeoCoordinates","latitude":"55.7643","longitude":37.6385}}]}</script>`), { lat: 55.7643, lng: 37.6385 })
  assert.equal(pointFromYandexMapHtml('<script type="application/ld+json">{"@type":"GeoCoordinates","latitude":null,"longitude":37}</script>'), undefined)
  assert.equal(pointFromYandexMapHtml('<html>Captcha</html>'), undefined)
})

test('organization HTML uses coordinates of the matching organization, not nearby results', () => {
  const html = '<div data-object="search-result" data-id="111" data-coordinates="38,56"></div><div data-object="search-result" data-id="145455900900" data-coordinates="37.618566,55.760242"></div>'
  assert.deepEqual(pointFromYandexMapHtml(html, new URL('https://yandex.ru/maps/org/bolshoi_theatre/145455900900/')), { lat: 55.760242, lng: 37.618566 })
  assert.equal(pointFromYandexMapHtml(html, new URL('https://yandex.ru/maps/org/missing/222/')), undefined)
})

test('short links follow validated redirects and resolve the final marker', async () => {
  const requests: string[] = []
  const fetchPage: typeof fetch = async (url) => {
    requests.push(String(url))
    return new Response(null, { status: 302, headers: { location: 'https://yandex.ru/maps/?whatshere%5Bpoint%5D=37.6385,55.7643' } })
  }
  assert.deepEqual(await resolveYandexMapPoint('https://yandex.ru/maps/-/abc', fetchPage), { lat: 55.7643, lng: 37.6385 })
  assert.equal(requests.length, 1)
})

test('redirects to foreign hosts are never fetched and redirect loops are bounded', async () => {
  let requests = 0
  const fetchPage: typeof fetch = async () => {
    requests++
    return new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/private' } })
  }
  assert.equal(await resolveYandexMapPoint('https://ya.cc/abc', fetchPage), undefined)
  assert.equal(requests, 1)
  const loop: typeof fetch = async () => {
    requests++
    return new Response(null, { status: 302, headers: { location: '/maps/-/abc' } })
  }
  assert.equal(await resolveYandexMapPoint('https://yandex.ru/maps/-/abc', loop), undefined)
  assert.equal(requests, 7)
})
