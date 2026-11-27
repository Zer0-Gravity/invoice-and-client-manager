import {
    cellSelectionFeature,
    columnFilteringFeature,
    createFilteredRowModel,
    createPaginatedRowModel,
    filterFn_equalsString,
    filterFn_includesString,
    globalFilteringFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    tableFeatures,
} from "@tanstack/react-table";

export const features = tableFeatures({
    rowSelectionFeature,
    cellSelectionFeature,
    rowPaginationFeature,
    globalFilteringFeature,
    columnFilteringFeature,
    filteredRowModel: createFilteredRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    filterFns: {
        includeString: filterFn_includesString,
        equalsString: filterFn_equalsString,
    },
});
