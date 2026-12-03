import { notFound } from "next/navigation";
import { getAddress, isAddress, isHash } from "viem";
import { MatchContainer } from "../../../../../../../../../containers/MatchContainer";
import { isNonNegativeSafeInteger } from "../../../../../../../../../lib/searchUtils";

export default async function Page(
    props: PageProps<"/apps/[application]/epochs/[epochIndex]/tournaments/[tournamentAddress]/matches/[idHash]">,
) {
    const params = await props.params;
    if (
        !isNonNegativeSafeInteger(params.epochIndex) ||
        !isAddress(params.tournamentAddress, { strict: false }) ||
        !isHash(params.idHash)
    ) {
        return notFound();
    }

    const application = params.application;
    const epochIndex = BigInt(params.epochIndex);
    const tournamentAddress = getAddress(params.tournamentAddress);

    return (
        <MatchContainer
            application={application}
            epochIndex={epochIndex}
            tournamentAddress={tournamentAddress}
            idHash={params.idHash}
        />
    );
}
