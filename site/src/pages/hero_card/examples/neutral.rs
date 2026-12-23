use yew::prelude::*;
use yewi::prelude::*;

#[function_component]
pub fn Example() -> Html {
    let aside = html! {
        <>
            <Text color={TextColor::Accent}><Icon icon={icons::MAIL_OPEN} size="4rem" /></Text>
            <Heading level={HeadingLevel::H2}>{ "Priya invited you to Edge fleet" }</Heading>
            <Text color={TextColor::Muted}>{ "31 hosts in 3 regions" }</Text>
        </>
    };

    html! {
        <HeroCard fill={HeroCardFill::Neutral} {aside} attrs={attrs! { "style" => "max-inline-size: 56rem" }}>
            <Text>{ "You will be able to see every host and approve rollouts. Priya can change that later." }</Text>
            <Cluster>
                <Button variant={ButtonVariant::Primary}>{ "Join the fleet" }</Button>
                <Button>{ "Decline" }</Button>
            </Cluster>
        </HeroCard>
    }
}
