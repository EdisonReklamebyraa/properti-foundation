// Sorts the Property Explorer module's table by a column when its heading is
// clicked (the module's "Sortable?" toggle). A second click reverses the order.
//
// Values are read from the cells' text: a leading number ("2 000 000",
// "793 m²", "101,3", "103: Polar 98") sorts as a number, anything else
// ("SOLGT", "Felles") as text after the numbers, and empty cells last,
// whichever the direction.
class ExplorerTableSort {
  constructor() {
    document.querySelectorAll(".property_explorer_table").forEach((table) => {
      if (table.querySelector(".explorer-table-sort")) this.init(table);
    });
  }

  static value(cell) {
    const text = (cell ? cell.textContent : "").replace(/\s+/g, " ").trim();
    if (!text) return { rank: 2 };
    const number = text.replace(/[\s\u00a0]/g, "").match(/^-?\d+(?:[.,]\d+)?/);
    if (number) return { rank: 0, value: parseFloat(number[0].replace(",", ".")) };
    return { rank: 1, value: text.toLocaleLowerCase() };
  }

  init(table) {
    const body = table.tBodies[0];
    if (!body) return;
    const headings = [...table.querySelectorAll("thead tr:first-child > *")];
    const rows = [...body.querySelectorAll(":scope > tr.property_item_row")];
    rows.forEach((row, i) => (row.dataset.sortIndex = i));

    let sorted = { column: -1, ascending: true };

    headings.forEach((heading, column) => {
      const button = heading.querySelector(".explorer-table-sort");
      if (!button) return;

      button.addEventListener("click", () => {
        const ascending = sorted.column === column ? !sorted.ascending : true;
        sorted = { column, ascending };

        const keyed = rows.map((row) => ({ row, key: ExplorerTableSort.value(row.cells[column]) }));
        keyed.sort((a, b) => {
          if (a.key.rank !== b.key.rank) return a.key.rank - b.key.rank;
          let diff = 0;
          if (a.key.rank === 0) diff = a.key.value - b.key.value;
          if (a.key.rank === 1) diff = a.key.value.localeCompare(b.key.value, undefined, { numeric: true });
          if (!ascending) diff = -diff;
          return diff || a.row.dataset.sortIndex - b.row.dataset.sortIndex;
        });
        keyed.forEach(({ row }) => body.appendChild(row));

        headings.forEach((cell, i) => {
          if (cell.hasAttribute("aria-sort")) {
            cell.setAttribute("aria-sort", i === column ? (ascending ? "ascending" : "descending") : "none");
          }
        });
      });
    });
  }
}

export default ExplorerTableSort;
