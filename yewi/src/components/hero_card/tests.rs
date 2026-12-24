use yewi_test::render;

use super::*;
use crate::attrs;

#[test]
fn the_aside_is_read_before_the_body_on_either_side() {
    for side in HeroCardSide::ALL {
        let html = render(move || html! { <HeroCard {side} aside={html! { "What to expect" }}>{ "Sign in" }</HeroCard> });
        let aside = html.find("What to expect").expect("the aside");
        let body = html.find("Sign in").expect("the body");
        assert!(aside < body, "{side:?}");
    }
}

#[test]
fn every_side_and_fill_is_distinguishable() {
    let mut rendered = Vec::new();
    for side in HeroCardSide::ALL {
        for fill in HeroCardFill::ALL {
            rendered.push(render(move || html! { <HeroCard {side} {fill} aside={html! { "Aside" }} /> }));
        }
    }
    for (i, a) in rendered.iter().enumerate() {
        for b in &rendered[i + 1..] {
            assert_ne!(a, b);
        }
    }
}

#[test]
fn id_class_and_attrs_reach_the_root_element() {
    let html = render(|| {
        html! {
            <HeroCard id="welcome" class="mine" attrs={attrs! { "aria-label" => "Welcome" }} aside={html! { "Aside" }}>
                { "Body" }
            </HeroCard>
        }
    });
    let root = &html[..html.find('>').unwrap()];
    assert!(root.contains(r#"id="welcome""#));
    assert!(root.contains("mine"));
    assert!(root.contains(r#"aria-label="Welcome""#));
}
