use yew::prelude::*;
use yewi::prelude::*;

#[function_component]
pub fn Example() -> Html {
    let name = use_state(|| AttrValue::from("edge-01"));
    let on_input = {
        let name = name.clone();
        Callback::from(move |value: String| name.set(value.into()))
    };

    let aside = html! {
        <>
            <Heading level={HeadingLevel::H3}>{ "What happens next" }</Heading>
            <Text>{ "You get a command to run on the host. It shows up here within a minute, and joins the next rollout." }</Text>
        </>
    };

    html! {
        <HeroCard side={HeroCardSide::End} {aside} attrs={attrs! { "style" => "max-inline-size: 56rem" }}>
            <Heading level={HeadingLevel::H2}>{ "Add your first host" }</Heading>
            <Field label="Name" hint="Anything you will recognise in a list.">
                <TextInput value={(*name).clone()} {on_input} />
            </Field>
            <Cluster>
                <Button variant={ButtonVariant::Primary}>{ "Get the command" }</Button>
                <Button>{ "Not now" }</Button>
            </Cluster>
        </HeroCard>
    }
}
