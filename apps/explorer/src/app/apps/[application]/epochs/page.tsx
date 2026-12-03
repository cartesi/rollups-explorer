import { EpochsContainer } from "../../../../containers/EpochsContainer";

export default async function Page(
    props: PageProps<"/apps/[application]/epochs">,
) {
    const params = await props.params;
    return <EpochsContainer application={params.application} />;
}
