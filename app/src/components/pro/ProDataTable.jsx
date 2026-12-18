import React, { useMemo, useState } from 'react';
import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  InputBase,
  MenuItem,
  Popover,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';

function compareValues(a, b, order) {
  const va = a ?? '';
  const vb = b ?? '';
  if (typeof va === 'number' && typeof vb === 'number') {
    return order === 'asc' ? va - vb : vb - va;
  }
  const sa = String(va).toLowerCase();
  const sb = String(vb).toLowerCase();
  if (sa < sb) return order === 'asc' ? -1 : 1;
  if (sa > sb) return order === 'asc' ? 1 : -1;
  return 0;
}

export default function ProDataTable({
  rows = [],
  columns = [],
  getRowId = (row, idx) => row.id ?? row.page_id ?? idx,
  searchPlaceholder = 'Search...',
  getSearchText,
  filterOptions,
  filterFn,
  defaultSortKey = '',
  defaultSortOrder = 'asc',
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActions = null,
  toolbarExtra = null,
  emptyMessage = 'No matching records found.',
  initialRowsPerPage = 10,
}) {
  const [search, setSearch] = useState('');
  const [filterValue, setFilterValue] = useState('all');
  const [sortKey, setSortKey] = useState(defaultSortKey);
  const [sortOrder, setSortOrder] = useState(defaultSortOrder);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [colAnchor, setColAnchor] = useState(null);
  const [hiddenCols, setHiddenCols] = useState(() => new Set());

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenCols.has(col.key)),
    [columns, hiddenCols]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (filterFn && filterValue !== 'all' && !filterFn(row, filterValue)) {
        return false;
      }
      if (!q) return true;
      if (getSearchText) {
        return String(getSearchText(row) || '').toLowerCase().includes(q);
      }
      return columns.some((col) => {
        const val = col.sortValue ? col.sortValue(row) : row[col.key];
        return String(val ?? '').toLowerCase().includes(q);
      });
    });
  }, [rows, search, filterValue, filterFn, getSearchText, columns]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const va = col.sortValue ? col.sortValue(a) : a[col.key];
      const vb = col.sortValue ? col.sortValue(b) : b[col.key];
      return compareValues(va, vb, sortOrder);
    });
    return copy;
  }, [filteredRows, sortKey, sortOrder, columns]);

  const pagedRows = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedRows.slice(start, start + rowsPerPage);
  }, [sortedRows, page, rowsPerPage]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const toggleColumn = (key) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < columns.length - 1) next.add(key);
      return next;
    });
  };

  const pageIds = pagedRows.map((r, i) => getRowId(r, page * rowsPerPage + i));
  const selectedSet = new Set(selectedIds);
  const allOnPageSelected =
    selectable && pageIds.length > 0 && pageIds.every((id) => selectedSet.has(id));
  const someOnPageSelected =
    selectable && pageIds.some((id) => selectedSet.has(id)) && !allOnPageSelected;

  const handleToggleAllPage = (checked) => {
    if (!onSelectionChange) return;
    if (checked) {
      const merged = Array.from(new Set([...selectedIds, ...pageIds]));
      onSelectionChange(merged);
    } else {
      const pageSet = new Set(pageIds);
      onSelectionChange(selectedIds.filter((id) => !pageSet.has(id)));
    }
  };

  const handleToggleRow = (id) => {
    if (!onSelectionChange) return;
    if (selectedSet.has(id)) {
      onSelectionChange(selectedIds.filter((item) => item !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  return (
    <Box>
      {/* Toolbar matching Dashboard.jsx */}
      <Box
        className="glass-panel"
        sx={{
          p: 2,
          mb: 2.5,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          borderRadius: 'var(--radius)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'color-mix(in oklab, var(--ink) 4%, transparent)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-inner)',
            px: 1.5,
            height: 38,
            flex: '1 1 220px',
            maxWidth: { md: 320 },
          }}
        >
          <SearchIcon sx={{ color: 'var(--text)', mr: 1, fontSize: 20 }} />
          <InputBase
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            sx={{
              flexGrow: 1,
              fontFamily: 'var(--sans)',
              fontSize: '0.9rem',
              color: 'var(--text-h)',
              width: '100%',
            }}
          />
        </Box>

        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
          {selectable && selectedIds.length > 0 && bulkActions}

          {filterOptions && filterOptions.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterListIcon sx={{ fontSize: 18, color: 'var(--text)', opacity: 0.7 }} />
              <FormControl size="small" sx={{ minWidth: 145 }}>
                <Select
                  value={filterValue}
                  onChange={(e) => {
                    setFilterValue(e.target.value);
                    setPage(0);
                  }}
                  displayEmpty
                  sx={{
                    fontFamily: 'var(--sans)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'var(--text-h)',
                    borderRadius: 'var(--radius-inner)',
                    height: 38,
                    bgcolor:
                      filterValue !== 'all'
                        ? 'color-mix(in oklab, var(--accent) 6%, transparent)'
                        : 'transparent',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor:
                        filterValue !== 'all'
                          ? 'color-mix(in oklab, var(--accent) 30%, transparent)'
                          : 'var(--border)',
                    },
                  }}
                >
                  {filterOptions.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}

          {toolbarExtra}

          <Tooltip title="Toggle Columns">
            <IconButton
              size="small"
              onClick={(e) => setColAnchor(e.currentTarget)}
              sx={{
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-inner)',
                height: 38,
                width: 38,
                color: 'var(--text-h)',
              }}
            >
              <ViewColumnIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Popover
            open={Boolean(colAnchor)}
            anchorEl={colAnchor}
            onClose={() => setColAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <Box sx={{ p: 1.5, minWidth: 180 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, color: 'var(--muted)', display: 'block', mb: 0.5 }}
              >
                Toggle columns
              </Typography>
              <FormGroup>
                {columns.map((col) => (
                  <FormControlLabel
                    key={col.key}
                    control={
                      <Checkbox
                        size="small"
                        checked={!hiddenCols.has(col.key)}
                        onChange={() => toggleColumn(col.key)}
                      />
                    }
                    label={<Typography variant="body2">{col.label}</Typography>}
                  />
                ))}
              </FormGroup>
            </Box>
          </Popover>
        </Stack>
      </Box>

      {/* Table matching Dashboard.jsx */}
      <TableContainer
        className="glass-panel custom-scrollbar"
        sx={{
          width: '100%',
          maxWidth: '100%',
          borderRadius: 'var(--radius)',
          overflowX: 'auto',
          boxShadow: 'var(--glass-shadow)',
          border: '1px solid var(--glass-border)',
        }}
      >
        <Table className="pro-data-table" sx={{ width: '100%', tableLayout: 'auto' }}>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: 'color-mix(in oklab, var(--ink) 2%, transparent)',
                borderBottom: '1px solid var(--border)',
              }}
            >
              {selectable && (
                <TableCell padding="checkbox" sx={{ py: 2, pl: 2 }}>
                  <Checkbox
                    color="primary"
                    checked={allOnPageSelected}
                    indeterminate={someOnPageSelected}
                    onChange={(e) => handleToggleAllPage(e.target.checked)}
                    inputProps={{ 'aria-label': 'Select all rows on page' }}
                  />
                </TableCell>
              )}
              {visibleColumns.map((col, colIdx) => (
                <TableCell
                  key={col.key}
                  align={col.align || 'left'}
                  sx={{
                    fontFamily: 'var(--sans)',
                    fontWeight: 700,
                    color: 'var(--text-h)',
                    py: 2,
                    pl: !selectable && colIdx === 0 ? 2.5 : undefined,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {col.sortable !== false ? (
                    <TableSortLabel
                      active={sortKey === col.key}
                      direction={sortKey === col.key ? sortOrder : 'asc'}
                      onClick={() => handleSort(col.key)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pagedRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                  align="center"
                  sx={{ py: 5, color: 'var(--muted)' }}
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              pagedRows.map((row, idx) => {
                const rowId = getRowId(row, page * rowsPerPage + idx);
                const isSelected = selectable && selectedSet.has(rowId);
                return (
                  <TableRow
                    key={rowId}
                    className="smooth-table-row"
                    hover
                    selected={isSelected}
                    sx={{
                      borderBottom: '1px solid var(--border)',
                      '&:last-child': { borderBottom: 0 },
                    }}
                  >
                    {selectable && (
                      <TableCell padding="checkbox" sx={{ py: 2, pl: 2 }}>
                        <Checkbox
                          color="primary"
                          checked={isSelected}
                          onChange={() => handleToggleRow(rowId)}
                          inputProps={{ 'aria-label': `Select row ${rowId}` }}
                        />
                      </TableCell>
                    )}
                    {visibleColumns.map((col, colIdx) => (
                      <TableCell
                        key={col.key}
                        align={col.align || 'left'}
                        sx={{
                          py: 2,
                          pl: !selectable && colIdx === 0 ? 2.5 : undefined,
                        }}
                      >
                        {col.render ? col.render(row) : row[col.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={sortedRows.length}
          page={Math.min(page, Math.max(0, Math.ceil(sortedRows.length / rowsPerPage) - 1))}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 25, 50, 100]}
          sx={{ borderTop: '1px solid var(--border)' }}
        />
      </TableContainer>
    </Box>
  );
}
