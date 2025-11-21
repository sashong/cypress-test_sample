function formatDate(dateInput) {
  let date;
  if (dateInput && typeof dateInput === "object" && dateInput._seconds !== undefined) {
    date = new Date(dateInput._seconds * 1000);
  }
  else if (typeof dateInput === "string") {
    date = new Date(dateInput);
  }
  else if (typeof dateInput === "number") {
    date = new Date(dateInput);
  }
  else {
    return "Invalid Date";
  }
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

describe("Fetch Latest 3 Queue Generations", () => {
  it("Fetches latest 3 documents and formats the queueenddate", () => {
    cy.task("getLatestQueues").then((result) => {
      cy.log("RAW RESULT:\n" + JSON.stringify(result, null, 2));
      const latestThree = result.data.slice(0, 3);
      const formatted = latestThree.map(item => ({
        ...item,
        queueenddate_formatted: formatDate(item.queueenddate)
      }));

      cy.writeFile(
        "cypress/fixtures/latestThreeQueues.json",
        formatted,
        { log: true }
      );
      expect(formatted.length).to.eq(3);
      cy.log("Formatted Dates:");
      formatted.forEach((record, index) => {
        cy.log(`${index + 1}. ${record.queueenddate_formatted}`);
      });
    });
  });
});
