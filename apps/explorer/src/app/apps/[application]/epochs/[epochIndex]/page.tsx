import { EpochContainer } from "../../../../../containers/EpochContainer";

export default async function Page(
    props: PageProps<"/apps/[application]/epochs/[epochIndex]">,
) {
    const params = await props.params;

    return (
        <EpochContainer
            application={params.application}
            epochIndex={BigInt(params.epochIndex)}
        />
    );
}
