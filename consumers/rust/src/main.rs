use pk_theme::i18n::{Locale, Message};
use pk_theme::{DARK, LIGHT, Rgba8, icon};

fn main() {
    assert_eq!(LIGHT.action_primary_bg, Rgba8::new(0x15, 0x80, 0x3d, 0xff));
    assert_eq!(DARK.action_primary_bg, Rgba8::new(0x22, 0xc5, 0x5e, 0xff));
    assert!(icon("item.login").is_some());
    assert_eq!(
        Message::AgentFillNotice.format(Locale::En, &[]),
        "Filled by agent via PK"
    );
}
