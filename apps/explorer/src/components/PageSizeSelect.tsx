import { Select } from "@mantine/core";
import { TbCaretDownFilled } from "react-icons/tb";
import { content } from "../content";

type PageSizeSelectProps<Limit extends number> = {
    limits: readonly Limit[];
    value: Limit;
    onChange: (limit: Limit) => void;
};

/**
 * Choose how many items a list shows per page.
 */
export const PageSizeSelect = <Limit extends number>({
    limits,
    value,
    onChange,
}: PageSizeSelectProps<Limit>) => (
    <Select
        allowDeselect={false}
        aria-label={content.global.pageSize.ariaLabel}
        data={limits.map((limit) => ({
            value: limit.toString(),
            label: content.global.pageSize.optionTxt(limit),
        }))}
        rightSection={<TbCaretDownFilled />}
        value={value.toString()}
        w="13rem"
        onChange={(selected) => {
            const limit = limits.find((allowed) => `${allowed}` === selected);
            if (limit !== undefined) onChange(limit);
        }}
    />
);
