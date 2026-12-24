use oriel_theme::i18n::{Locale, Message};
use oriel_theme::{DARK, LIGHT, Rgba8, icon};

fn main() {
    assert_eq!(LIGHT.action_primary_bg, Rgba8::new(0x1e, 0x42, 0x58, 0xff));
    assert_eq!(DARK.action_primary_bg, Rgba8::new(0xa9, 0xd0, 0xe3, 0xff));
    assert!(icon("item.login").is_some());
    assert_eq!(
        Message::AgentFillNotice.format(Locale::En, &[]),
        "Filled by agent via Oriel"
    );
}
