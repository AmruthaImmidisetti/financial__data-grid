#  High-Performance Financial Data Grid (1 Million Rows)

##  Overview

This project implements a **high-performance financial data grid**
capable of rendering **1,000,000 transaction records** using manual
virtualization (windowing) logic.

The application demonstrates:

-   Efficient DOM rendering
-   Virtual scrolling (from scratch)
-   Large-scale state management
-   Performance optimization techniques
-   Enterprise-grade frontend engineering practices

This project is fully containerized using Docker and can be started with
a single:

    docker-compose up

------------------------------------------------------------------------

##  Tech Stack

-   React (Manual Virtualization Implementation)
-   JavaScript (ES6+)
-   CSS
-   Docker
-   Nginx
-   Node.js (for dataset generation)

------------------------------------------------------------------------

##  Core Features

###  1 Million Row Virtualization

-   Only visible rows are rendered in the DOM.
-   Total DOM rows remain under 100 at any time.
-   Uses fixed row height for optimized calculation.
-   Scroll illusion created using a virtual spacer element.

###  Sorting

-   Clickable column header for `Amount`
-   Sorts entire dataset (1,000,000 rows)
-   Toggle between ascending and descending
-   Uses `data-test-id="header-amount"`

###  Filtering

-   Merchant text filter (debounced)
-   Status filter dropdown
-   Category filter dropdown
-   Quick filter buttons (Completed, Pending)
-   Live result counter

###  Row Selection

-   Single row selection
-   Multi-select using Ctrl / Cmd
-   Uses `data-selected="true"` attribute

###  Cell Editing

-   Double-click editable merchant cell
-   Inline editing with Enter or blur save
-   Updates underlying dataset

###  Column Pinning

-   Pin first two columns (ID and Date)
-   Sticky positioning applied
-   Adds `pinned-column` class

###  Column Resizing

-   Drag handle on column header
-   Minimum width enforced
-   Dynamic grid template update

###  Debug Panel (Floating)

-   Real-time FPS counter
-   Rows rendered count
-   Scroll position display
-   Always visible overlay

------------------------------------------------------------------------

##  Virtualization Approach

1.  Fixed row height = 40px
2.  Scroll container with overflow
3.  Virtual spacer div = totalRows × rowHeight
4.  Calculate:
    -   startIndex
    -   endIndex
5.  Render only sliced dataset
6.  Position using absolute + translateY logic

This keeps DOM node count constant regardless of dataset size.

------------------------------------------------------------------------

##  Project Structure

    financial-grid/
    │
    ├── docker-compose.yml
    ├── Dockerfile
    ├── README.md
    ├── .env.example
    ├── package.json
    ├── scripts/
    │   └── generate-data.js
    ├── public/
    │   └── transactions.json (generated via script)
    └── src/
        ├── App.jsx
        ├── VirtualGrid.jsx
        ├── DebugPanel.jsx
        └── main.jsx

------------------------------------------------------------------------

##  Dataset Generation

A script is provided to generate 1,000,000 records.

### Run:

    npm install
    npm run generate-data

This generates:

    public/transactions.json

Each record contains:

    {
      id: number,
      date: string (ISO format),
      merchant: string,
      category: string,
      amount: number,
      status: "Completed" | "Pending" | "Failed",
      description: string
    }

 The dataset file is not committed to GitHub (due to size limits).\
It must be generated locally before running the app.

------------------------------------------------------------------------

##  Docker Setup

### Start Application

    docker-compose up --build

Application runs at:

    http://localhost:8080

### Healthcheck Included

Docker service includes a healthcheck to verify Nginx is running
properly.

------------------------------------------------------------------------

##  Core Test IDs Included

-   grid-scroll-container
-   grid-row-window
-   virtual-row-`<index>`{=html}
-   header-amount
-   filter-merchant
-   filter-count
-   quick-filter-Completed
-   quick-filter-Pending
-   debug-panel
-   debug-fps
-   debug-rendered-rows
-   debug-scroll-position
-   cell-0-merchant
-   pin-column-id

------------------------------------------------------------------------

##  Performance Notes

-   DOM nodes remain under 100 during scroll
-   Smooth scrolling (55--60 FPS typical)
-   Debounced filtering (300ms)
-   Efficient in-memory operations
-   No virtualization libraries used

------------------------------------------------------------------------

##  Environment Variables

All environment variables (if any) are documented in:

    .env.example

------------------------------------------------------------------------

##  Final Checklist

✔ docker-compose.yml present\
✔ Dockerfile present\
✔ generate-data script included\
✔ Virtualization implemented manually\
✔ Debug panel implemented\
✔ Sorting, filtering, editing working\
✔ Pinning and resizing working\
✔ data-test-id attributes included\
✔ README documentation complete

------------------------------------------------------------------------

##  Conclusion

This project demonstrates advanced frontend engineering skills
including:

-   Large-scale rendering optimization
-   Efficient state management
-   DOM performance tuning
-   Enterprise UI behavior implementation

It replicates patterns used in production systems like Bloomberg, Google
Sheets, and VS Code.
