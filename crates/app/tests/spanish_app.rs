//! The Spanish translations in the running app: reading John 3 in the Reina-Valera 1909 names the
//! chapter "Juan 3", the Translations page lists both Spanish texts as Spanish and public domain,
//! and the book picker names the books in Spanish, with Spanish abbreviations for the long names.
//! Its own test binary because it sets `BIBLE_RS_OFFSCREEN` (see `book_picker_app.rs`).

use std::sync::Arc;
use std::time::{Duration, Instant};

use bible_core::books::{BookId, ChapterIdx};
use bible_rs::app::{BibleApp, Startup, initialize, online_counter};
use bible_rs::pages::Page;
use bible_rs::theme;
use eframe::egui::{self, Shape};
use egui_kittest::Harness;

const JOHN: BookId = BookId(42);

/// Every piece of text painted this frame.
fn painted(h: &Harness<'_, BibleApp>) -> Vec<String> {
    fn walk(shape: &Shape, out: &mut Vec<String>) {
        match shape {
            Shape::Vec(v) => v.iter().for_each(|s| walk(s, out)),
            Shape::Text(t) => out.push(t.galley.text().to_string()),
            _ => {}
        }
    }
    let mut out = Vec::new();
    for c in &h.output().shapes {
        walk(&c.shape, &mut out);
    }
    out
}

fn shows(h: &Harness<'_, BibleApp>, text: &str) -> bool {
    painted(h).iter().any(|t| t == text)
}

fn shows_within(h: &Harness<'_, BibleApp>, text: &str) -> bool {
    painted(h).iter().any(|t| t.contains(text))
}

#[test]
fn reading_and_listing_the_spanish_translations() {
    // SAFETY: the only test in this binary, so nothing else reads the environment meanwhile.
    unsafe { std::env::set_var("BIBLE_RS_OFFSCREEN", "1") };
    let dir = std::env::temp_dir().join(format!("bible-rs-spanish-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let mut init = initialize(dir.clone(), Arc::new(|| {})).expect("loading data");
    init.settings.onboarded = true;
    init.settings.translation = "rv1909".into();
    init.settings.chapter = ChapterIdx::new(JOHN, 3).unwrap().0;
    let startup =
        Startup { t0: Instant::now(), probe: false, init: Duration::ZERO, first_ui: None, frames: 0 };
    let mut h = Harness::builder().with_size(egui::vec2(1280.0, 800.0)).build_eframe(|cc| {
        cc.egui_ctx.set_fonts(theme::font_definitions());
        BibleApp::new(cc, init, online_counter(), startup)
    });
    h.run_steps(6);

    // The library offers both after the English texts, as Spanish.
    let ids: Vec<String> = h.state().library.entries().iter().map(|e| e.meta.id.clone()).collect();
    assert_eq!(ids, ["kjv", "web", "bsb", "asv", "ylt", "dby", "wbs", "rv1909", "bes"]);
    for id in ["rv1909", "bes"] {
        assert_eq!(h.state().library.get(id).unwrap().meta.language, "es");
    }

    // Reading: the toolbar names the chapter as the translation does, and the text is its own.
    assert_eq!(h.state().reader.location.0, ChapterIdx::new(JOHN, 3).unwrap());
    assert!(shows(&h, "Juan 3"), "the toolbar's chapter: {:?}", painted(&h));
    assert!(shows(&h, "RV1909"));
    assert!(shows_within(&h, "Nicodemo"), "John 3:1 in the RV1909");
    assert!(!shows(&h, "John 3"));

    // The Translations page lists them; the inspector says what the selected one is.
    h.state_mut().pages.open(Page::Translations);
    h.state_mut().pages.translations.selected = Some("rv1909".into());
    h.run_steps(4);
    assert!(shows(&h, "Reina-Valera 1909"));
    assert!(shows(&h, "La Biblia en Español Sencillo"));
    assert!(shows(&h, "Classic Spanish · 1909"));
    assert!(shows(&h, "1909 · Spanish · 66 books"), "{:?}", painted(&h));
    assert!(shows(&h, "Public domain"));
    assert!(shows(&h, "9 installed · 9 bundled"));
    // Psalm 23:1 as the sample, in Spanish.
    assert!(shows_within(&h, "JEHOVÁ") || shows_within(&h, "pastor"), "{:?}", painted(&h));

    // The book picker: Spanish names, and the translation's abbreviation where a name is long.
    h.state_mut().pages.open(Page::Reader);
    h.run_steps(2);
    egui::Popup::open_id(&h.ctx, egui::Id::unique("book-picker"));
    h.run_steps(3);
    assert!(bible_rs::book_picker::is_open(&h.ctx));
    for name in ["Génesis", "Éxodo", "Salmos", "San Mateo", "Juan", "Hechos", "Apocalipsis"] {
        assert!(shows(&h, name), "{name} in the picker");
    }
    // "Cantar de los Cantares" and "1 Tesalonicenses" are too long for a cell.
    assert!(shows(&h, "Cnt") && shows(&h, "1 Ts"), "{:?}", painted(&h));
    assert!(!shows(&h, "Song") && !shows(&h, "1 Thess"));
    let _ = std::fs::remove_dir_all(&dir);
}
