import { notFound } from "next/navigation";
import { getAddress, isAddress } from "viem";
import { TournamentContainer } from "../../../../../../../containers/TournamentContainer";
import { isNonNegativeSafeInteger } from "../../../../../../../lib/searchUtils";

export default async function Page(
    props: PageProps<"/apps/[application]/epochs/[epochIndex]/tournaments/[tournamentAddress]">,
) {
    const params = await props.params;
    if (
        !isNonNegativeSafeInteger(params.epochIndex) ||
        !isAddress(params.tournamentAddress, { strict: false })
    ) {
        return notFound();
    }

    return (
        <TournamentContainer
            application={params.application}
            epochIndex={BigInt(params.epochIndex)}
            tournamentAddress={getAddress(params.tournamentAddress)}
        />
    );
}
