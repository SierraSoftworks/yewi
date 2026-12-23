use yew::prelude::*;
use yewi::prelude::*;

fn promise(icon: IconData, text: &'static str) -> Html {
    html! {
        <Cluster nowrap=true align={Align::Start} gap={Space::Md}>
            <Text color={TextColor::Accent}><Icon {icon} /></Text>
            <Text>{ text }</Text>
        </Cluster>
    }
}

#[function_component]
pub fn Example() -> Html {
    let mode = use_state(|| AttrValue::from("in"));
    let on_change = {
        let mode = mode.clone();
        Callback::from(move |value| mode.set(value))
    };
    let joining = *mode == "new";

    let aside = html! {
        <>
            <Heading level={HeadingLevel::H2} size={TextSize::Xxl}>{ "Every host, one rollout" }</Heading>
            <Stack>
                { promise(icons::KEY_ROUND, "No password to remember") }
                { promise(icons::SHIELD_CHECK, "You approve every change") }
                { promise(icons::HISTORY, "Every rollout can be rolled back") }
            </Stack>
        </>
    };

    html! {
        <HeroCard {aside} attrs={attrs! { "style" => "max-inline-size: 56rem" }}>
            <Heading level={HeadingLevel::H1} size={TextSize::Xxxl}>{ "Welcome" }</Heading>
            <SegmentedControl label="Sign in or create an account" value={(*mode).clone()} {on_change} block=true>
                <Segment value="in">{ "Sign in" }</Segment>
                <Segment value="new">{ "Create an account" }</Segment>
            </SegmentedControl>
            <Button variant={ButtonVariant::Primary} size={Size::Large} icon={icons::FINGERPRINT_PATTERN}>
                { if joining { "Create my account" } else { "Use a passkey" } }
            </Button>
            <Text size={TextSize::Sm} color={TextColor::Muted} attrs={attrs! { "role" => "status" }}>
                { if joining {
                    "Your device will ask for your face, fingerprint or PIN."
                } else {
                    "Use the passkey you made when you joined."
                } }
            </Text>
        </HeroCard>
    }
}
