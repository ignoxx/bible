/**
 * What a built-in translation is, for its page (/read/kjv): the "About this translation" section,
 * whose first sentence starts the page's description too. Every fact is one the repository
 * states: the edition, the translators and the licence from LICENSES/README.md and eBible.org's
 * statements in LICENSES/bibles.md, the year from the core (crates/core/src/bundled.rs). No claim
 * about how good or how literal a translation is. translation.test.ts checks the years against
 * LICENSES/README.md.
 */
import { SITE_NAME } from '#lib/config.js';
import type { TranslationInfo } from '../core';
import type { TRANSLATIONS } from './browse';

/** What the site offers, the same for every translation; it ends the description. */
const OFFER = 'Read all 66 books free online, chapter by chapter.';

/** Each translation in a few sentences. The first says what it is and opens the description. */
const FACTS: Record<(typeof TRANSLATIONS)[number]['id'], string[]> = {
	kjv: [
		'The King James Version (KJV), or Authorized Version, is an English translation of the Bible.',
		'The text here is the standardized text of 1769.',
		"It is in the public domain outside the United Kingdom. In the UK, printing it needs permission under the Crown's letters patent."
	],
	web: [
		'The World English Bible (WEB) is a modern English translation of the Bible.',
		'The text here is its 2020 stable text of 66 books.',
		'Its translators dedicated it to the public domain. "World English Bible" is a trademark of eBible.org.'
	],
	bsb: [
		'The Berean Standard Bible (BSB) is a modern English translation of the Bible, with section headings.',
		'BSB Publishing and the Berean Bible Translation Committee dedicated it to the public domain on April 30, 2023.'
	],
	asv: [
		'The American Standard Version (ASV) is an English translation of the Bible, first published in 1901.',
		'Its copyright has long expired, so it is in the public domain.'
	],
	ylt: [
		"Young's Literal Translation (YLT) is Robert Young's English translation of the Bible.",
		'It was published in 1862 and 1898, and the text here is the 1898 edition.',
		'It is in the public domain.'
	],
	dby: [
		"The Darby Translation (DBY) is J. N. Darby's English translation of the Bible.",
		'Its full title is "The Holy Scriptures, a New Translation from the Original Languages".',
		'It was published in 1867 and 1890, and the text here is the 1890 edition. It is in the public domain.'
	],
	wbs: [
		"The Webster Bible (WBS) is Noah Webster's 1833 revision of the King James Version.",
		'Its full title is "The Holy Bible, Containing the Old and New Testaments, in the Common Version, with Amendments of the Language".',
		'It is in the public domain.'
	],
	rv1909: [
		'The Reina-Valera 1909 (RV1909) is the 1909 edition of the Reina-Valera Spanish translation of the Bible.',
		'eBible.org titles it "Santa Biblia — Reina Valera 1909" and credits the translation to Reina y Valera.',
		'It is in the public domain (dominio público).'
	],
	bes: [
		'La Biblia en Español Sencillo (BES) is a translation of the Bible into Spanish from AudioBiblia.org.',
		'Irma Flores translated and edited it, and the text here is its 2026 edition.',
		'It is in the public domain.'
	]
};

/**
 * The page's "About this translation" paragraphs, what the translation is and then what the site
 * has of it, and the page's description: the first sentence of each.
 */
export function translationAbout(info: TranslationInfo): { paragraphs: string[]; description: string } {
	const facts = FACTS[info.id as keyof typeof FACTS];
	if (!facts) throw new Error(`Nothing written about the translation ${info.id}`);
	const site = [
		OFFER,
		// The reader's default; Settings › Reading turns it off.
		...(info.redLetters ? ['The reader shows the words of Christ in red.'] : []),
		`The text is eBible.org's edition. ${SITE_NAME} leaves out its footnotes, cross-references and introductions, and keeps the verse text as it is.`,
		`The other translations on ${SITE_NAME} are at the end of this page.`
	];
	return { paragraphs: [facts.join(' '), site.join(' ')], description: `${facts[0]} ${OFFER}` };
}
