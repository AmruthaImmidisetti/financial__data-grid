import { useRef, useState, useEffect, useMemo } from "react";
import DebugPanel from "./DebugPanel";

const ROW_HEIGHT = 40;
const BUFFER = 5;

export default function VirtualGrid({ data = [] }) {
  const containerRef = useRef(null);

  const [scrollTop, setScrollTop] = useState(0);
  const [filterText, setFilterText] = useState("");
  const [debouncedFilter, setDebouncedFilter] = useState("");
  const [sortedData, setSortedData] = useState([]);
  const [sortConfig, setSortConfig] = useState(null);
  const [containerHeight, setContainerHeight] = useState(0);

  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [pinnedColumns, setPinnedColumns] = useState(new Set());

  const [columnWidths, setColumnWidths] = useState({
    id: 150,
    merchant: 300,
    amount: 200,
    status: 200,
    category: 250,
    date: 300,
  });

  // ✅ Editing state
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState("");

  // ---------------- PIN LOGIC ----------------
  const togglePin = (columnKey) => {
    setPinnedColumns((prev) => {
      const newSet = new Set(prev);
      newSet.has(columnKey)
        ? newSet.delete(columnKey)
        : newSet.add(columnKey);
      return newSet;
    });
  };

  const getPinnedStyle = (columnKey) => {
    if (!pinnedColumns.has(columnKey)) return {};

    let leftOffset = 0;
    for (let key of Object.keys(columnWidths)) {
      if (key === columnKey) break;
      if (pinnedColumns.has(key)) {
        leftOffset += columnWidths[key];
      }
    }

    return {
      position: "sticky",
      left: leftOffset,
      background: "#1c1c1c",
      zIndex: 20,
    };
  };

  // ---------------- RESIZE ----------------
  const handleResizeStart = (columnKey, e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = columnWidths[columnKey];

    const handleMouseMove = (moveEvent) => {
      const newWidth = startWidth + (moveEvent.clientX - startX);

      setColumnWidths((prev) => ({
        ...prev,
        [columnKey]: newWidth > 60 ? newWidth : 60,
      }));
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // ---------------- EFFECTS ----------------
  useEffect(() => {
    setSortedData(data);
  }, [data]);

  useEffect(() => {
    if (containerRef.current) {
      setContainerHeight(containerRef.current.clientHeight);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilter(filterText);
    }, 300);
    return () => clearTimeout(timer);
  }, [filterText]);

  // ---------------- FILTER ----------------
  const filteredData = useMemo(() => {
    return sortedData.filter((row) => {
      const matchesMerchant =
        row.merchant
          ?.toLowerCase()
          .includes(debouncedFilter.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        row.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        row.category === categoryFilter;

      return matchesMerchant && matchesStatus && matchesCategory;
    });
  }, [sortedData, debouncedFilter, statusFilter, categoryFilter]);

  const totalHeight = filteredData.length * ROW_HEIGHT;

  const startIndex = Math.max(
    0,
    Math.floor(scrollTop / ROW_HEIGHT) - BUFFER
  );

  const visibleCount =
    Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER * 2;

  const endIndex = Math.min(
    filteredData.length,
    startIndex + visibleCount
  );

  const visibleRows = filteredData.slice(startIndex, endIndex);

  const handleScroll = (e) => {
    setScrollTop(e.target.scrollTop);
  };

  const handleSort = (key) => {
  let direction = "asc";

  if (sortConfig?.key === key && sortConfig.direction === "asc") {
    direction = "desc";
  }

  const sorted = [...sortedData].sort((a, b) => {
    if (typeof a[key] === "number") {
      return direction === "asc"
        ? a[key] - b[key]
        : b[key] - a[key];
    }

    return direction === "asc"
      ? String(a[key]).localeCompare(String(b[key]))
      : String(b[key]).localeCompare(String(a[key]));
  });

  setSortedData(sorted);
  setSortConfig({ key, direction });

  if (containerRef.current) {
    containerRef.current.scrollTop = 0;
  }
};

  const handleRowClick = (rowId, event) => {
    setSelectedRows((prev) => {
      const newSet = new Set(prev);

      if (event.ctrlKey || event.metaKey) {
        newSet.has(rowId)
          ? newSet.delete(rowId)
          : newSet.add(rowId);
      } else {
        newSet.clear();
        newSet.add(rowId);
      }

      return newSet;
    });
  };

  // ---------------- CELL EDIT ----------------
  const handleCellDoubleClick = (rowIndex, columnKey, value) => {
    setEditingCell({ rowIndex, columnKey });
    setEditValue(value);
  };

  const handleEditSave = () => {
    if (!editingCell) return;

    const { rowIndex, columnKey } = editingCell;

    setSortedData((prev) => {
      const updated = [...prev];
      updated[rowIndex] = {
        ...updated[rowIndex],
        [columnKey]: editValue,
      };
      return updated;
    });

    setEditingCell(null);
  };

  const categories = [...new Set(data.map((d) => d.category))];

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "#111", color: "white" }}>

      {/* ================= FILTER BAR ================= */}
      <div
        style={{
          padding: "15px",
          background: "#1a1a1a",
          borderBottom: "1px solid #333",
          display: "flex",
          gap: "15px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <input
          data-test-id="filter-merchant"
          type="text"
          placeholder="Search Merchant..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>

        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <button onClick={() => {
          setFilterText("");
          setStatusFilter("All");
          setCategoryFilter("All");
          setSelectedRows(new Set());
        }}>
          Reset
        </button>

        <button data-test-id="quick-filter-Completed" onClick={() => setStatusFilter("Completed")}>
          Completed
        </button>

        <button data-test-id="quick-filter-Pending" onClick={() => setStatusFilter("Pending")}>
          Pending
        </button>

        <div data-test-id="filter-count" style={{ marginLeft: "auto" }}>
          Showing {filteredData.length.toLocaleString()} of {data.length.toLocaleString()} rows
        </div>
      </div>

      {/* ================= SCROLL AREA ================= */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        data-test-id="grid-scroll-container"
        style={{ flex: 1, overflow: "auto", position: "relative" }}
      >

       {/* HEADER */}
<div
  style={{
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "#222",
    display: "grid",
    gridTemplateColumns: `
      ${columnWidths.id}px
      ${columnWidths.merchant}px
      ${columnWidths.amount}px
      ${columnWidths.status}px
      ${columnWidths.category}px
      ${columnWidths.date}px
    `,
    padding: "10px",
    fontWeight: "bold",
    borderBottom: "2px solid #555",
  }}
>

  {/* ID */}
  <span style={{ position: "relative", ...getPinnedStyle("id") }}>
    ID
    <div
      onMouseDown={(e) => handleResizeStart("id", e)}
      style={{
        width: "5px",
        cursor: "col-resize",
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
      }}
    />
  </span>

  {/* MERCHANT */}
  <span style={{ position: "relative", ...getPinnedStyle("merchant") }}>
    MERCHANT
    <div
      onMouseDown={(e) => handleResizeStart("merchant", e)}
      style={{
        width: "5px",
        cursor: "col-resize",
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
      }}
    />
  </span>

  {/* ✅ AMOUNT WITH SORTING */}
  <span
    data-test-id="header-amount"
    onClick={() => handleSort("amount")}
    style={{
      cursor: "pointer",
      position: "relative",
      ...getPinnedStyle("amount"),
    }}
  >
    AMOUNT{" "}
    {sortConfig?.key === "amount"
      ? sortConfig.direction === "asc"
        ? "▲"
        : "▼"
      : ""}

    <div
      onMouseDown={(e) => handleResizeStart("amount", e)}
      style={{
        width: "5px",
        cursor: "col-resize",
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
      }}
    />
  </span>

  {/* STATUS */}
  <span style={{ position: "relative", ...getPinnedStyle("status") }}>
    STATUS
    <div
      onMouseDown={(e) => handleResizeStart("status", e)}
      style={{
        width: "5px",
        cursor: "col-resize",
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
      }}
    />
  </span>

  {/* CATEGORY */}
  <span style={{ position: "relative", ...getPinnedStyle("category") }}>
    CATEGORY
    <div
      onMouseDown={(e) => handleResizeStart("category", e)}
      style={{
        width: "5px",
        cursor: "col-resize",
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
      }}
    />
  </span>

  {/* DATE */}
  <span style={{ position: "relative", ...getPinnedStyle("date") }}>
    DATE
    <div
      onMouseDown={(e) => handleResizeStart("date", e)}
      style={{
        width: "5px",
        cursor: "col-resize",
        position: "absolute",
        right: 0,
        top: 0,
        bottom: 0,
      }}
    />
  </span>

</div>

        <div style={{ height: totalHeight, minWidth: "1400px" }} />

        <div
          data-test-id="grid-row-window"
          style={{
            position: "absolute",
            top: startIndex * ROW_HEIGHT + ROW_HEIGHT,
            left: 0,
            width: "1400px",
          }}
        >
          {visibleRows.map((row, index) => {
            const realIndex = startIndex + index;
            const isSelected = selectedRows.has(row.id);

            return (
              <div
                key={row.id}
                data-test-id={`virtual-row-${realIndex}`}
                data-selected={isSelected ? "true" : undefined}
                onClick={(e) => handleRowClick(row.id, e)}
                style={{
                  height: ROW_HEIGHT,
                  display: "grid",
                  gridTemplateColumns: `
                    ${columnWidths.id}px
                    ${columnWidths.merchant}px
                    ${columnWidths.amount}px
                    ${columnWidths.status}px
                    ${columnWidths.category}px
                    ${columnWidths.date}px
                  `,
                  alignItems: "center",
                  padding: "0 10px",
                  borderBottom: "1px solid #333",
                  background: isSelected ? "#263238" : "transparent",
                }}
              >
                <span>{row.id}</span>

                <span
                  data-test-id={`cell-${realIndex}-merchant`}
                  onDoubleClick={() =>
                    handleCellDoubleClick(realIndex, "merchant", row.merchant)
                  }
                >
                  {editingCell &&
                  editingCell.rowIndex === realIndex &&
                  editingCell.columnKey === "merchant" ? (
                    <input
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={handleEditSave}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleEditSave();
                      }}
                    />
                  ) : (
                    row.merchant
                  )}
                </span>

                <span>{row.amount}</span>
                <span>{row.status}</span>
                <span>{row.category}</span>
                <span>{row.date}</span>
              </div>
            );
          })}
        </div>

        <DebugPanel rowsRendered={visibleRows.length} scrollIndex={startIndex} />
      </div>
    </div>
  );
}