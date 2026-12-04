import { SITE_NAME, SITE_URL } from '#lib/config.js';

/**
 * The site as a schema.org WebSite, whose name search results can show for it. The homepage and
 * every reader page put it in their JSON-LD, and their WebPage points at it by `@id`. It has a
 * module of its own so the homepage can use it without meta.ts's imports.
 */
export const WEBSITE = {
	'@type': 'WebSite',
	'@id': `${SITE_URL}/#website`,
	url: `${SITE_URL}/`,
	name: SITE_NAME,
	inLanguage: 'en'
};
