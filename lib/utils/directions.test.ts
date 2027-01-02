import assert from 'node:assert/strict'
import test from 'node:test'
import { about } from '@/content/about'
import { getMapsAppUrl } from '@/lib/utils/directions'

const ADDRESS = about.address
const ENCODED = encodeURIComponent(ADDRESS)
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'

test('opens Apple Maps on iPhones, also from inside Facebook', () => {
    assert.equal(getMapsAppUrl(ADDRESS, IPHONE), `https://maps.apple.com/?daddr=${ENCODED}`)
    assert.equal(getMapsAppUrl(ADDRESS, `${IPHONE} [FBAN/FBIOS;FBAV/500.0]`), `https://maps.apple.com/?daddr=${ENCODED}`)
})

test('opens the default maps app on Android', () => {
    assert.equal(getMapsAppUrl(ADDRESS, ANDROID), `geo:0,0?q=${ENCODED}`)
})

test('leaves the website link alone on computers and in Android browsers inside other apps', () => {
    assert.equal(getMapsAppUrl(ADDRESS, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0 Safari/537.36'), undefined)
    assert.equal(getMapsAppUrl(ADDRESS, `${ANDROID} [FB_IAB/FB4A;FBAV/500.0;]`), undefined)
    assert.equal(getMapsAppUrl(ADDRESS, ANDROID.replace('; K)', '; K; wv)')), undefined)
})
