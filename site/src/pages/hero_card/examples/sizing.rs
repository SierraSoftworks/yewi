use yew::prelude::*;
use yewi::prelude::*;

#[function_component]
pub fn Example() -> Html {
    let style = "max-inline-size: 56rem; --yi-hero-card-aside-size: 16rem; --yi-hero-card-main-size: 1fr; \
                 --yi-hero-card-min-height: 20rem";

    html! {
        <HeroCard
            aside={html! { <Heading level={HeadingLevel::H2}>{ "Set up your fleet" }</Heading> }}
            attrs={attrs! { "style" => style }}
        >
            <Field label="Setup code" hint="It is in the file called setup-token on the server.">
                <TextInput mono=true autocomplete="off" />
            </Field>
            <Cluster>
                <Button variant={ButtonVariant::Primary}>{ "Continue" }</Button>
            </Cluster>
        </HeroCard>
    }
}
