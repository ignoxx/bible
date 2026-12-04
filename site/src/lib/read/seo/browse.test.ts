import { describe, expect, it } from 'vitest';
import { BOOKS, bookPath } from '../books';
import { core, DEFAULT_TRANSLATION } from '../core';
import { bookLinks, BOOKS_IN, TRANSLATIONS, translationLinks } from './browse';

describe('browse links', () => {
	it("list the core's bundled translations, in its order and with its names", { timeout: 60_000 }, async () => {
		const c = await core();
		const infos = await Promise.all(c.bundled.map((id) => c.load(id)));
		expect(TRANSLATIONS.map(({ id, abbrev, name }) => ({ id, abbrev, name }))).toEqual(
			infos.map(({ id, abbrev, name }) => ({ id, abbrev, name }))
		);
		expect(translationLinks.map((l) => l.href)).toEqual(c.bundled.map((id) => `/read/${id}`));
	});

	it("open the books in the reader's default translation, once each, in the Bible's order", () => {
		expect(BOOKS_IN.id).toBe(DEFAULT_TRANSLATION);
		expect(bookLinks).toHaveLength(12);
		const order = bookLinks.map((l) => BOOKS.findIndex((b) => bookPath(BOOKS_IN.id, b) === l.href));
		expect(order).not.toContain(-1);
		expect(order).toEqual([...new Set(order)].sort((a, b) => a - b));
	});
});
