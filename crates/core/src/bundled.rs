//! Public-domain translations compiled into the binary (see `LICENSES/` for provenance).
//!
//! Only the compressed `.bbl` bytes are embedded; a translation is decoded the first time it is
//! used (≈10 ms), so startup only pays for the one being read. Without the `bundled` feature (the
//! web build, which fetches the same files) only the facts about them are here.

#[cfg(feature = "bundled")]
use anyhow::Result;

#[cfg(feature = "bundled")]
use crate::format;
#[cfg(feature = "bundled")]
use crate::model::{Translation, TranslationMeta};

/// The bundled translations, in the order they are offered to the reader: English, then Spanish.
pub const IDS: &[&str] = &["kjv", "web", "bsb", "asv", "ylt", "dby", "wbs", "rv1909", "bes"];

#[cfg(feature = "bundled")]
macro_rules! bbl {
    ($id:literal) => {
        (
            $id,
            include_bytes!(concat!(env!("CARGO_MANIFEST_DIR"), "/../../data/translations/", $id, ".bbl"))
                as &[u8],
        )
    };
}

/// `(id, compressed bytes)`, in the order of [`IDS`].
#[cfg(feature = "bundled")]
pub static BUNDLED: &[(&str, &[u8])] = &[
    bbl!("kjv"),
    bbl!("web"),
    bbl!("bsb"),
    bbl!("asv"),
    bbl!("ylt"),
    bbl!("dby"),
    bbl!("wbs"),
    bbl!("rv1909"),
    bbl!("bes"),
];

pub const DEFAULT_ID: &str = "kjv";

/// The year of the edition a bundled text follows, shown beside its abbreviation.
pub fn year(id: &str) -> Option<u16> {
    Some(match id {
        "kjv" => 1769,
        "web" => 2020,
        "bsb" => 2023,
        "asv" => 1901,
        "ylt" => 1898,
        "dby" => 1890,
        "wbs" => 1833,
        "rv1909" => 1909,
        "bes" => 2026,
        _ => return None,
    })
}

/// A line about each bundled text for the translation library.
pub fn description(id: &str) -> Option<&'static str> {
    Some(match id {
        "kjv" => "Red letters · italics · small-caps LORD",
        "web" => "Red letters · modern English",
        "bsb" => "Section headings · modern English",
        "asv" => "Literal · 1901",
        "ylt" => "Very literal · 1898",
        "dby" => "Literal · 1890",
        "wbs" => "Revision of the KJV · 1833",
        "rv1909" => "Classic Spanish · 1909",
        "bes" => "Simple modern Spanish",
        _ => return None,
    })
}

#[cfg(feature = "bundled")]
pub fn bytes(id: &str) -> Option<&'static [u8]> {
    BUNDLED.iter().find(|(i, _)| *i == id).map(|(_, b)| *b)
}

#[cfg(feature = "bundled")]
pub fn load(id: &str) -> Result<Translation> {
    let b = bytes(id).ok_or_else(|| anyhow::anyhow!("no bundled translation {id:?}"))?;
    format::decode(b)
}

#[cfg(feature = "bundled")]
pub fn metas() -> Vec<TranslationMeta> {
    BUNDLED.iter().filter_map(|(_, b)| format::read_meta(b).ok()).collect()
}

#[cfg(all(test, feature = "bundled"))]
mod tests {
    use super::*;
    use crate::books::{BookId, ChapterIdx, VerseRef};
    use crate::model::Origin;

    #[test]
    fn every_bundled_translation_is_complete_and_public_domain() {
        assert_eq!(BUNDLED.iter().map(|(id, _)| *id).collect::<Vec<_>>(), IDS);
        for (id, _) in BUNDLED {
            let t = load(id).unwrap();
            assert_eq!(t.meta.id, *id);
            assert_eq!(t.meta.origin, Origin::Bundled);
            assert!(t.meta.license.starts_with("Public Domain"), "{id}: {}", t.meta.license);
            assert!(t.verse_count() > 31_000, "{id} has {} verses", t.verse_count());
            for c in ChapterIdx::all() {
                assert!(t.has_chapter(c), "{id} is missing {}", c.display());
            }
            let first = t.find(VerseRef::new(BookId::GENESIS, 1, 1)).unwrap();
            let beginning = if t.meta.language == "es" { "principio" } else { "beginning" };
            assert!(first.text.contains(beginning), "{id}: {}", first.text);
        }
    }

    #[test]
    fn english_texts_keep_the_english_book_names_and_abbreviations() {
        for id in ["kjv", "web", "bsb", "asv", "ylt", "dby", "wbs"] {
            let m = load(id).unwrap().meta;
            assert_eq!(m.language, "en", "{id}");
            assert!(!m.names_books(), "{id}");
            for b in BookId::all() {
                assert_eq!(m.book_abbrev(b), b.info().abbrev, "{id} {}", b.name());
            }
        }
    }

    #[test]
    fn spanish_texts_load_with_their_own_book_names() {
        let john = BookId::from_code("JHN").unwrap();
        let rev = BookId::REVELATION;
        let rv = load("rv1909").unwrap();
        assert_eq!((rv.meta.abbrev.as_str(), rv.meta.name.as_str()), ("RV1909", "Reina-Valera 1909"));
        assert_eq!(rv.meta.language, "es");
        assert!(rv.meta.names_books());
        assert_eq!(rv.meta.book_short(john), "Juan");
        assert_eq!(rv.meta.book_short(rev), "Apocalipsis");
        // The source's own spelling, saint included.
        assert_eq!(rv.meta.book_short(BookId::from_code("MAT").unwrap()), "San Mateo");
        assert_eq!(rv.meta.book_short(BookId::GENESIS), "Génesis");
        assert_eq!(rv.meta.ref_name(BookId::PSALMS), "Salmos");
        assert_eq!(rv.meta.book_abbrev(john), "Jn");
        assert_eq!(rv.meta.book_abbrev(rev), "Ap");
        assert_eq!(rv.meta.book_abbrev(BookId::from_code("1CO").unwrap()), "1 Co");
        assert_eq!(
            rv.find(VerseRef::new(john, 3, 16)).unwrap().text,
            "Porque de tal manera amó Dios al mundo, que ha dado á su Hijo unigénito, para que todo aquel que \
             en él cree, no se pierda, mas tenga vida eterna."
        );

        let bes = load("bes").unwrap();
        assert_eq!((bes.meta.abbrev.as_str(), bes.meta.language.as_str()), ("BES", "es"));
        assert_eq!(bes.meta.book_short(john), "Juan");
        assert_eq!(bes.meta.book_abbrev(rev), "Ap");
        assert_eq!(
            bes.find(VerseRef::new(BookId::PSALMS, 23, 1)).unwrap().text,
            "El Señor es mi pastor; no me faltará ningún bien."
        );
    }

    #[test]
    fn spanish_search_ignores_accents() {
        use crate::search::{Scope, run};
        let t = load("rv1909").unwrap();
        let refs = |q: &str, scope: Scope| -> Vec<String> {
            run(&t, q, scope, false)
                .verses
                .iter()
                .map(|&i| t.verse_view(i).unwrap().reference().to_string())
                .collect()
        };
        let john = BookId::from_code("JHN").unwrap();
        // "á su Hijo unigénito", typed without accents.
        assert_eq!(refs("\"a su hijo unigenito\"", Scope::Book(john)), ["John 3:16"]);
        // Accented or not, the same verses.
        let corazon = refs("corazon", Scope::All);
        assert!(corazon.len() > 100, "{}", corazon.len());
        assert_eq!(refs("corazón", Scope::All), corazon);
        assert!(refs("jehova pastor", Scope::Book(BookId::PSALMS)).contains(&"Psalm 23:1".to_string()));
    }

    #[test]
    fn red_letters_where_the_source_has_them() {
        let kjv = load("kjv").unwrap();
        assert!(kjv.meta.red_letters);
        let v = kjv.find(VerseRef::new(BookId(42), 3, 16)).unwrap();
        assert!(v.spans.iter().any(|s| s.style == crate::model::Style::WordsOfJesus));
        assert_eq!(
            v.text,
            "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."
        );
    }
}
