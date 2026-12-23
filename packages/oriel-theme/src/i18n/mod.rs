//! Shared user-facing copy in the thirteen launch languages.

use alloc::string::{String, ToString};

// Descriptions are written for translators, without Markdown.
#[allow(clippy::doc_markdown)]
#[rustfmt::skip]
mod messages;

pub use messages::Message;

/// A launch language.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub enum Locale {
    /// English, the source language.
    #[default]
    En,
    /// Spanish.
    Es,
    /// German.
    De,
    /// French.
    Fr,
    /// Portuguese.
    Pt,
    /// Italian.
    It,
    /// Dutch.
    Nl,
    /// Polish.
    Pl,
    /// Russian.
    Ru,
    /// Japanese.
    Ja,
    /// Chinese, in simplified characters.
    Zh,
    /// Korean.
    Ko,
    /// Turkish.
    Tr,
}

impl Locale {
    /// Reads the language of a tag such as `pt-BR` or `zh_CN.UTF-8`.
    #[must_use]
    pub fn from_tag(tag: &str) -> Option<Self> {
        let language = tag.split(['-', '_', '.']).next()?;
        [
            ("en", Self::En),
            ("es", Self::Es),
            ("de", Self::De),
            ("fr", Self::Fr),
            ("pt", Self::Pt),
            ("it", Self::It),
            ("nl", Self::Nl),
            ("pl", Self::Pl),
            ("ru", Self::Ru),
            ("ja", Self::Ja),
            ("zh", Self::Zh),
            ("ko", Self::Ko),
            ("tr", Self::Tr),
        ]
        .into_iter()
        .find(|(name, _)| language.eq_ignore_ascii_case(name))
        .map(|(_, locale)| locale)
    }

    /// Selects the Unicode CLDR plural category of a whole number.
    fn category(self, count: u64) -> Category {
        let (tens, hundreds) = (count % 10, count % 100);
        let few = (2..=4).contains(&tens) && !(12..=14).contains(&hundreds);
        let millions = count != 0 && count.is_multiple_of(1_000_000);
        let one = match self {
            Self::Ja | Self::Zh | Self::Ko => false,
            Self::Fr | Self::Pt => count <= 1,
            Self::Ru => tens == 1 && hundreds != 11,
            _ => count == 1,
        };
        match self {
            _ if one => Category::One,
            Self::Pl | Self::Ru if few => Category::Few,
            Self::Pl | Self::Ru => Category::Many,
            Self::Es | Self::It | Self::Fr | Self::Pt if millions => Category::Many,
            _ => Category::Other,
        }
    }
}

/// Plural category. Whole numbers never select `zero` or `two` in the launch languages.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum Category {
    One,
    Few,
    Many,
    Other,
}

enum Text {
    /// Text with `{name}` arguments.
    Plain(&'static str),
    /// Name of the counting argument, then one text per category with `#` for the number.
    Plural(&'static str, &'static [(Category, &'static str)]),
}

/// Value of a message argument.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Arg<'a> {
    /// Text that is inserted as it is.
    Text(&'a str),
    /// Number that selects the plural form.
    Count(u64),
}

impl Message {
    /// Returns the message with its arguments filled in.
    ///
    /// An argument that is not in `args` stays visible as `{name}`.
    ///
    /// ```
    /// use oriel_theme::i18n::{Arg, Locale, Message};
    ///
    /// let text = Message::ImportItemsImported.format(Locale::Pl, &[("count", Arg::Count(5))]);
    /// assert_eq!(text, "Zaimportowano 5 elementów");
    /// ```
    #[must_use]
    pub fn format(self, locale: Locale, args: &[(&str, Arg<'_>)]) -> String {
        let value = |name: &str| {
            args.iter()
                .find(|(key, _)| *key == name)
                .map(|(_, arg)| *arg)
        };
        match &messages::CATALOG[locale as usize][self as usize] {
            Text::Plain(text) => fill(text, value, None),
            Text::Plural(name, cases) => {
                let count = match value(name) {
                    Some(Arg::Count(count)) => Some(count),
                    _ => None,
                };
                let category = count.map_or(Category::Other, |count| locale.category(count));
                let text = cases.iter().find(|(name, _)| *name == category);
                // Every plural message ends with its `other` case.
                let text = text.or(cases.last()).map_or("", |(_, text)| text);
                fill(text, value, count)
            }
        }
    }
}

/// Replaces all arguments in one pass, so a value that looks like an argument stays as it is.
fn fill<'a>(text: &str, value: impl Fn(&str) -> Option<Arg<'a>>, count: Option<u64>) -> String {
    let mut output = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(start) = rest.find(['{', '#']) {
        output.push_str(&rest[..start]);
        rest = &rest[start..];
        let argument = rest.strip_prefix('{').and_then(|tail| tail.split_once('}'));
        let (literal, replacement) = match argument {
            Some((name, _)) => (name.len() + 2, value(name)),
            None => (1, count.map(Arg::Count)),
        };
        match replacement {
            Some(Arg::Text(text)) => output.push_str(text),
            Some(Arg::Count(count)) => output.push_str(&count.to_string()),
            None => output.push_str(&rest[..literal]),
        }
        rest = &rest[literal..];
    }
    output.push_str(rest);
    output
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn selects_the_same_plural_category_as_unicode_cldr() {
        for (locale, count, category) in messages::PLURAL_SAMPLES {
            assert_eq!(locale.category(*count), *category, "{locale:?} {count}");
        }
    }

    #[test]
    fn formats_polish_and_russian_plurals() {
        let imported = |locale, count| {
            Message::ImportItemsImported.format(locale, &[("count", Arg::Count(count))])
        };
        assert_eq!(imported(Locale::Pl, 1), "Zaimportowano 1 element");
        assert_eq!(imported(Locale::Pl, 2), "Zaimportowano 2 elementy");
        assert_eq!(imported(Locale::Pl, 5), "Zaimportowano 5 elementów");
        assert_eq!(imported(Locale::Ru, 1), "Импортирована 1 запись");
        assert_eq!(imported(Locale::Ru, 2), "Импортированы 2 записи");
        assert_eq!(imported(Locale::Ru, 5), "Импортировано 5 записей");
    }

    #[test]
    fn keeps_the_agent_notice_as_specified() {
        let notice = Message::AgentFillNotice.format(Locale::En, &[]);
        assert_eq!(notice, "Filled by agent via Oriel");
    }

    #[test]
    fn inserts_values_without_reading_them_as_arguments() {
        let args = [
            ("frameHost", Arg::Text("{topHost}#")),
            ("topHost", Arg::Text("shop.example")),
        ];
        assert_eq!(
            Message::FillConfirmCrossOrigin.format(Locale::En, &args),
            "This form belongs to {topHost}#, but you are on shop.example. \
             Fill it only if you trust {topHost}#."
        );
        let missing = Message::FillWarnInsecure.format(Locale::En, &[]);
        assert!(missing.contains("{host}"));
    }

    #[test]
    fn has_every_message_in_every_locale() {
        for tag in [
            "en",
            "es",
            "de",
            "fr",
            "pt-BR",
            "it",
            "nl",
            "pl",
            "ru",
            "ja",
            "zh_CN.UTF-8",
            "ko",
            "TR",
        ] {
            let locale = Locale::from_tag(tag).unwrap();
            for message in Message::ALL {
                assert_ne!(message.format(locale, &[]), "");
            }
        }
        assert_eq!(Locale::from_tag("sv"), None);
    }
}
