import { DOWNLOAD_URL, MIN_MACOS, NAME, REPO_URL, SITE_NAME, SITE_URL, VERSION } from '#lib/config.js';

/**
 * The site as a schema.org WebSite, whose name search results can show for it. The homepage and
 * every reader page put it in their JSON-LD, and their WebPage points at it by `@id`. These nodes
 * have a module of their own so the homepage can use them without meta.ts's imports.
 */
export const WEBSITE = {
	'@type': 'WebSite',
	'@id': `${SITE_URL}/#website`,
	url: `${SITE_URL}/`,
	name: SITE_NAME,
	inLanguage: 'en'
};

/**
 * The Mac app as a schema.org SoftwareApplication, the main entity of the homepage and of
 * /download. Both pages show each value: the name, the description word for word, the price, the
 * version and macOS, a link to the download and one to the code. There are no ratings or reviews
 * to give.
 */
export const MAC_APP = {
	'@type': 'SoftwareApplication',
	'@id': `${SITE_URL}/#app`,
	name: NAME,
	description: 'A free, very fast, native Bible app for the Mac, with the KJV, BSB, WEB and more built in.',
	url: `${SITE_URL}/`,
	image: `${SITE_URL}/og.jpg`,
	operatingSystem: `macOS ${MIN_MACOS} or later`,
	applicationCategory: 'ReferenceApplication',
	offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
	downloadUrl: DOWNLOAD_URL,
	softwareVersion: VERSION,
	sameAs: REPO_URL
};
