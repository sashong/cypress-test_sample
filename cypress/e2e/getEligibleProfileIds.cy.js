describe("Fetch Participant Product IDs", () => {
  it("Should return participantproductid for each token deliverable", () => {
    cy.task("getParticipantProducts").then(result => {
      expect(result.success, result.reason).to.eq(true);
      expect(result.count).to.be.greaterThan(0);

      result.data.forEach(item => {
        expect(item).to.have.property("tokenId");
        expect(item).to.have.property("participantproductid");
        expect(item).to.have.property("deliverableId");
      });

      cy.log(JSON.stringify(result.data, null, 2));
    });
  });
});
