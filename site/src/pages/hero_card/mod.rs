crate::page! {
    title: "Hero card",
    category: Layout,
    summary: "A hero card is the one big card a page is about, such as signing in or accepting an invite. A tinted aside says what to expect, next to somewhere to act on it.",
    examples: [
        basic => "Signing in": "Put the promise in `aside` and the way to act on it in the body. When the card is narrow the halves stack with the aside first, so keep it short enough that the action stays in view on a phone.",
        side => "Aside at the end": "Set `side` to `End` when the action speaks for itself and the aside only supports it. The aside still comes first in reading order and on a narrow screen, so keep links and buttons in the body.",
        neutral => "Neutral, with a picture": "`Neutral` suits a page that already has enough colour. A picture is optional: anything can go in the aside, and its children are spaced evenly.",
        sizing => "Proportions and height": "Set `--yi-hero-card-aside-size` and `--yi-hero-card-main-size` to shares or lengths. A `--yi-hero-card-min-height` keeps the card still when its content changes, and is ignored while the halves are stacked.",
    ],
}
