import { notFound } from "next/navigation";
import { EpochContainer } from "../../../../../containers/EpochContainer";
import { isNonNegativeSafeInteger } from "../../../../../lib/searchUtils";

export default async function Page(
    props: PageProps<"/apps/[application]/epochs/[epochIndex]">,
) {
    const params = await props.params;
    if (!isNonNegativeSafeInteger(params.epochIndex)) {
        return notFound();
    }

    return (
        <EpochContainer
            application={params.application}
            epochIndex={BigInt(params.epochIndex)}
        />
    );
}
