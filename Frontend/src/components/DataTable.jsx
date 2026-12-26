
import { useState, useEffect } from "react";
import styled from "styled-components";

const Wrapper = styled.div`
    width: 100%;
    overflow-x: auto;
    background: var(--surface-color, #111923);
    border: 1px solid var(--outline-color, #2b3545);
    border-radius: 10px;
`;

const Table = styled.table`
    width: 100%;
    min-width: 600px;
    border-collapse: collapse;
    background: var(--surface-color, #111923);
    color: var(--text-color, #e5e7eb);

    th {
        background: var(--surface-high, #222d40);
        color: var(--text-color, #e5e7eb);
        padding: 15px 18px;
        text-align: left;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        border-bottom: 1px solid var(--outline-color, #2b3545);
        white-space: nowrap;
    }

    td {
        padding: 15px 18px;
        font-size: 13px;
        color: var(--text-color, #e5e7eb);
        border-bottom: 1px solid var(--outline-color, #2b3545);
    }

    tbody tr {
        transition: background 0.2s ease;
    }

    tbody tr:hover {
        background: var(--surface-high, #222d40);
    }

    tbody tr:last-child td {
        border-bottom: none;
    }
`;

const EmptyMessage = styled.td`
    text-align: center;
    color: var(--muted-color, #94a3b8) !important;
    padding: 35px 15px !important;
`;

const Footer = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding: 15px 18px;
    border-top: 1px solid var(--outline-color, #2b3545);
    background: var(--surface-color, #111923);
`;

const PageInfo = styled.span`
    color: var(--muted-color, #94a3b8);
    font-size: 12px;

    strong {
        color: var(--text-color, #e5e7eb);
        font-weight: 600;
    }
`;

const ButtonGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

const PageButton = styled.button`
    border: 1px solid var(--outline-color, #2b3545);
    border-radius: 6px;
    padding: 8px 14px;
    background: var(--surface-high, #222d40);
    color: var(--text-color, #e5e7eb);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
        background: var(--primary-color, #16a34a);
        border-color: var(--primary-color, #16a34a);
        color: white;
    }

    &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }
`;

const DataTable = ({
    columns = [],
    rows = [],
    pageSize = 5,
    emptyMessage = "No records found"
}) => {
    const [page, setPage] = useState(0);

    const totalPages = Math.ceil(rows.length / pageSize);
    const start = page * pageSize;

    const visibleRows = rows.slice(start, start + pageSize);

    useEffect(() => {
        setPage(current =>
            Math.min(current, Math.max(totalPages - 1, 0))
        );
    }, [totalPages]);

    return (
        <Wrapper>
            <Table>
                <thead>
                    <tr>
                        {columns.map(column => (
                            <th key={column.key}>
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {visibleRows.length === 0 ? (
                        <tr>
                            <EmptyMessage
                                colSpan={Math.max(columns.length, 1)}
                            >
                                {emptyMessage}
                            </EmptyMessage>
                        </tr>
                    ) : (
                        visibleRows.map((row, index) => (
                            <tr key={row._id || row.id || index}>
                                {columns.map(column => (
                                    <td key={column.key}>
                                        {column.render
                                            ? column.render(row)
                                            : row[column.key]}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>

            <Footer>
                <PageInfo>
                    Showing{" "}
                    <strong>
                        {rows.length === 0 ? 0 : start + 1}
                        {" - "}
                        {Math.min(start + pageSize, rows.length)}
                    </strong>
                    {" "}of{" "}
                    <strong>{rows.length}</strong> records
                </PageInfo>

                <ButtonGroup>
                    <PageButton
                        disabled={page === 0}
                        onClick={() => setPage(p => p - 1)}
                    >
                        Previous
                    </PageButton>

                    <PageButton
                        disabled={page >= totalPages - 1}
                        onClick={() => setPage(p => p + 1)}
                    >
                        Next
                    </PageButton>
                </ButtonGroup>
            </Footer>
        </Wrapper>
    );
};

export default DataTable;