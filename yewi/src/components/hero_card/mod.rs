//! [`HeroCard`]: a page's one big card, with a tinted aside that says what to
//! expect next to somewhere to act on it.

use yew::prelude::*;

use crate::Attrs;

/// Which side of a [`HeroCard`] the aside is on when there is room for two.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Hash)]
pub enum HeroCardSide {
    /// The inline start (the left, in left-to-right text): the aside is read
    /// before acting.
    #[default]
    Start,
    /// The inline end: the action leads and the aside supports it.
    End,
}

impl HeroCardSide {
    pub const ALL: [HeroCardSide; 2] = [HeroCardSide::Start, HeroCardSide::End];

    const fn as_str(self) -> &'static str {
        match self {
            HeroCardSide::Start => "start",
            HeroCardSide::End => "end",
        }
    }
}

/// The fill behind a [`HeroCard`]'s aside.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Hash)]
pub enum HeroCardFill {
    /// A soft wash of the app's accent.
    #[default]
    Accent,
    /// The tonal neutral, for a page that already has enough colour.
    Neutral,
}

impl HeroCardFill {
    pub const ALL: [HeroCardFill; 2] = [HeroCardFill::Accent, HeroCardFill::Neutral];

    const fn as_str(self) -> &'static str {
        match self {
            HeroCardFill::Accent => "accent",
            HeroCardFill::Neutral => "neutral",
        }
    }
}

#[derive(Properties, PartialEq)]
pub struct HeroCardProps {
    /// What to expect, on the tinted side. It comes first in reading order,
    /// and so on a narrow screen, whichever `side` it is on.
    pub aside: Html,
    /// Where the reader acts on it: a form, or a choice of buttons.
    #[prop_or_default]
    pub children: Html,
    /// The side the aside is on when the two halves sit next to each other.
    #[prop_or_default]
    pub side: HeroCardSide,
    /// The fill behind the aside.
    #[prop_or_default]
    pub fill: HeroCardFill,
    #[prop_or_default]
    pub class: Classes,
    #[prop_or_default]
    pub id: Option<AttrValue>,
    #[prop_or_default]
    pub attrs: Attrs,
}

/// A card in two halves: what to expect, and somewhere to act on it. The
/// halves stack when the card is narrow.
#[function_component]
pub fn HeroCard(props: &HeroCardProps) -> Html {
    let class = classes!(
        "yi-hero-card",
        format!("yi-hero-card--{}", props.side.as_str()),
        format!("yi-hero-card--{}", props.fill.as_str()),
        props.class.clone(),
    );

    props.attrs.apply(html! {
        <section id={props.id.clone()} {class}>
            <div class="yi-hero-card__layout">
                <div class="yi-hero-card__aside">{ props.aside.clone() }</div>
                <div class="yi-hero-card__main">{ props.children.clone() }</div>
            </div>
        </section>
    })
}

#[cfg(test)]
mod tests;
