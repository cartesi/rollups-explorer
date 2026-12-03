import type {
    Application,
    Epoch,
    Input,
    Pagination,
    Tournament,
} from "@cartesi/client";
import {
    Anchor,
    Badge,
    Card,
    Center,
    Group,
    Stack,
    Text,
    Title,
    useMantineTheme,
} from "@mantine/core";
import Link from "next/link";
import { isEmpty, isNotNil } from "ramda";
import { Activity, type FC } from "react";
import { TbClockFilled, TbInbox, TbTrophy } from "react-icons/tb";
import { isAddress } from "viem";
import { CycleRangeFormatted } from "../components/CycleRangeFormatted";
import { useEpochStatusColor } from "../components/epoch/useEpochStatusColor";
import { InputList } from "../components/input/InputList";
import {
    inputSearchLimits,
    inputSearchUrlQueryName,
    type InputSearchLimit,
} from "../components/input/lib/inputSearchUtils";
import { ListFetchError } from "../components/ListFetchError";
import { PageSizeSelect } from "../components/PageSizeSelect";
import { isRefundableEpoch } from "../components/refund/lib/refundUtils";
import PageTitle from "../components/layout/PageTitle";
import { NextPagination } from "../components/navigation/NextPagination";
import useUpdateQueryString from "../hooks/useUpdateQueryString";
import { getTournamentCycleRange } from "../lib/prtUtils";

type Props = {
    application: Application;
    epoch: Epoch;
    inputs: Input[];
    /** Shown in place of the inputs when they could not be fetched. */
    inputsError?: string;
    /** Inputs per page, from the URL. */
    limit: InputSearchLimit;
    pagination?: Pagination;
    tournament?: Tournament;
};

const NoInputs = () => (
    <Card shadow="md">
        <Center>
            <Text c="dimmed" size="xl" tt="uppercase">
                no inputs.
            </Text>
        </Center>
    </Card>
);

export const EpochPage: FC<Props> = ({
    epoch,
    inputs,
    inputsError,
    limit,
    pagination,
    application,
    tournament,
}) => {
    const theme = useMantineTheme();
    const [updateUrlQueryString] = useUpdateQueryString();
    const epochStatusColor = useEpochStatusColor(epoch);
    const tournamentAddress = epoch.tournamentAddress;
    const tournamentUrl = isAddress(tournamentAddress ?? "0x")
        ? `${epoch.index}/tournaments/${tournamentAddress}`
        : null;
    const inDispute = tournament?.snapshot.standing === "MATCHES_ACTIVE";
    const tournamentColor = inDispute ? epochStatusColor : "";

    return (
        <Stack>
            <PageTitle Icon={TbClockFilled} title="Epoch" />
            <Group>
                <Text>Status</Text>
                <Badge color={epochStatusColor}>{epoch.status}</Badge>
                {inDispute && (
                    <Badge variant="outline" color={epochStatusColor}>
                        disputed
                    </Badge>
                )}
            </Group>

            <Activity
                mode={
                    application.consensusType === "PRT" ? "visible" : "hidden"
                }
            >
                {isNotNil(tournamentUrl) ? (
                    <Anchor
                        component={Link}
                        href={tournamentUrl!}
                        variant="text"
                        c={tournamentColor}
                    >
                        <Group gap="xs">
                            <Group gap="sm">
                                <TbTrophy
                                    size={theme.other.mdIconSize}
                                    color={tournamentColor}
                                />
                                <Text c={tournamentColor}>Tournament</Text>
                            </Group>
                            {tournament && (
                                <CycleRangeFormatted
                                    size="md"
                                    range={getTournamentCycleRange(tournament)}
                                />
                            )}
                        </Group>
                    </Anchor>
                ) : (
                    <Group gap="sm">
                        <TbTrophy size={theme.other.mdIconSize} />
                        <Text>No Tournament Yet</Text>
                    </Group>
                )}
            </Activity>

            <Group justify="space-between">
                <Group gap="xs">
                    <TbInbox size={theme.other.mdIconSize} />
                    <Title order={3}>Inputs</Title>
                </Group>
                <PageSizeSelect
                    limits={inputSearchLimits}
                    value={limit}
                    onChange={(value) =>
                        updateUrlQueryString([
                            {
                                name: inputSearchUrlQueryName.limitValue,
                                value: value.toString(),
                            },
                            {
                                name: inputSearchUrlQueryName.offsetValue,
                                value: "0",
                            },
                        ])
                    }
                />
            </Group>
            {inputsError && <ListFetchError message={inputsError} />}
            {!inputsError && inputs.length > 0 && (
                <InputList
                    inputs={inputs}
                    application={application}
                    refundableFromEpoch={
                        isRefundableEpoch(epoch.status)
                            ? epoch.index
                            : undefined
                    }
                />
            )}
            {!inputsError && isEmpty(inputs) && <NoInputs />}
            {pagination && <NextPagination pagination={pagination} />}
        </Stack>
    );
};
