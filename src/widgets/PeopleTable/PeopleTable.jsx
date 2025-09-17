import { useEffect, useMemo, useState } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    flexRender,
    createColumnHelper,
} from '@tanstack/react-table';
import { Link, useNavigate } from 'react-router-dom';
import { TableVirtuoso } from 'react-virtuoso';
import { fio, age } from '@entities/citizen';
import { loadLS, saveLS } from '@shared/utils/storage';

const column = createColumnHelper();
const LS_KEY = 'table:people:v1';
const getPersonId = (r) => r?.id ?? r?.personId ?? r?.uuid ?? r?._id ?? null;

export default function PeopleTable({ rows = [], sort, setSort }) {
    const navigate = useNavigate();

    const [colSizing, setColSizing] = useState(() => {
        try {
            const s = loadLS?.(LS_KEY);
            return s && typeof s.colSizing === 'object' ? s.colSizing : {};
        } catch { return {}; }
    });

    const [colVisibility, setColVisibility] = useState(() => {
        try {
            const s = loadLS?.(LS_KEY);
            return s && typeof s.colVisibility === 'object' ? s.colVisibility : {};
        } catch { return {}; }
    });

    useEffect(() => {
        try {
            const state = loadLS?.(LS_KEY) || {};
            saveLS?.(LS_KEY, { ...state, colSizing, colVisibility });
        } catch {}
    }, [colSizing, colVisibility]);

    const sortingState = useMemo(() => {
        if (!sort) return [];
        try {
            const [id, dir] = String(sort).split(':');
            if (!id) return [];
            return [{ id, desc: dir === 'desc' }];
        } catch { return []; }
    }, [sort]);

    const columns = useMemo(
        () => [
            column.accessor((r) => fio(r), {
                id: 'fio',
                header: () => 'ФИО',
                cell: (info) => {
                    const row = info.row.original;
                    const personId = getPersonId(row);
                    const label = info.getValue();
                    return personId ? (
                        <Link
                            to={`/person/${encodeURIComponent(personId)}`}
                            title="Открыть карточку"
                            style={{ color: 'var(--primary)', textDecoration: 'underline' }}
                        >
                            {label}
                        </Link>
                    ) : (
                        <span>{label}</span>
                    );
                },
                sortingFn: 'alphanumeric',
                size: 260,
            }),
            column.accessor('city', { header: () => 'Город', cell: (i) => i.getValue(), size: 160 }),
            column.accessor((r) => age(r), {
                id: 'age',
                header: () => 'Возраст',
                cell: (i) => i.getValue(),
                sortingFn: 'basic',
                size: 100,
            }),
            column.accessor('gender', { header: () => 'Пол', size: 90 }),
            column.accessor('status', { header: () => 'Статус', size: 120 }),
            column.accessor('updatedAt', {
                header: () => 'Обновлён',
                cell: (i) => {
                    const v = i.getValue?.();
                    return v ? new Date(v).toLocaleDateString() : '—';
                },
                sortingFn: 'datetime',
                size: 150,
            }),
        ],
        []
    );

    const table = useReactTable({
        data: rows,
        columns,
        state: {
            sorting: sortingState,
            columnSizing: colSizing,
            columnVisibility: colVisibility,
        },
        onSortingChange: (updater) => {
            const current = table.getState().sorting;
            const s = Array.isArray(updater) ? updater : updater(current);
            const first = s[0];
            setSort?.(first ? `${first.id}:${first.desc ? 'desc' : 'asc'}` : null);
        },
        onColumnSizingChange: setColSizing,
        onColumnVisibilityChange: setColVisibility,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        manualSorting: true,
        enableSortingRemoval: true,
        columnResizeMode: 'onChange',
    });

    const headerGroups = table.getHeaderGroups();
    const flatRows = table.getRowModel()?.rows ?? [];

    const handleRowActivate = (entityId) => {
        if (!entityId) return;
        navigate(`/person/${encodeURIComponent(entityId)}`);
    };

    const thBase = {
        padding: 8,
        color: 'var(--fg-muted)',
        fontWeight: 600,
        position: 'relative',
        userSelect: 'none',
        background: 'var(--surface)',
    };
    const tdBase = { padding: '8px', color: 'var(--fg)' };

    return (
        <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: 'var(--surface)' }}>
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                <div style={{ minWidth: 720 }}>
                    <TableVirtuoso
                        data={flatRows}
                        fixedHeaderContent={() => (
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                {headerGroups.map((hg) =>
                                    hg.headers.map((h) => (
                                        <th
                                            key={h.id}
                                            style={{ ...thBase, width: h.getSize(), cursor: h.column.getCanSort() ? 'pointer' : 'default' }}
                                            onClick={h.column.getCanSort() ? h.column.getToggleSortingHandler() : undefined}
                                            title="Сортировать"
                                        >
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                                {flexRender(h.column.columnDef.header, h.getContext())}
                                                {{ asc: '▲', desc: '▼' }[h.column.getIsSorted()] || ''}
                                            </div>
                                            <div
                                                onMouseDown={h.getResizeHandler()}
                                                onTouchStart={h.getResizeHandler()}
                                                style={{ position: 'absolute', right: 0, top: 0, height: '100%', width: 4, cursor: 'col-resize' }}
                                            />
                                        </th>
                                    ))
                                )}
                            </tr>
                        )}
                        itemContent={(index, row) => {
                            const entityId = getPersonId(row?.original);
                            return row.getVisibleCells().map((cell) => (
                                <td
                                    key={cell.id}
                                    style={{ ...tdBase, width: cell.column.getSize(), textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}
                                >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ));
                        }}
                        components={{
                            Table: (p) => <table {...p} style={{ width: '100%', tableLayout: 'fixed', fontSize: 14, color: 'var(--fg)' }} />,
                            TableHead: (p) => <thead {...p} />,
                            TableBody: (p) => <tbody {...p} />,
                            TableRow: (p) => (
                                <tr
                                    {...p}
                                    onDoubleClick={() => {
                                        const idx = Number(p['data-index']);
                                        const r = flatRows[idx];
                                        handleRowActivate(getPersonId(r?.original));
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            const idx = Number(p['data-index']);
                                            const r = flatRows[idx];
                                            handleRowActivate(getPersonId(r?.original));
                                        }
                                    }}
                                    tabIndex={0}
                                    title="Открыть карточку (двойной клик)"
                                    style={{ borderBottom: '1px solid var(--border)' }}
                                />
                            ),
                        }}
                        style={{ height: 560 }}
                    />
                </div>
            </div>
        </div>
    );
}
