describe("Fetch All Tokens for Queue", () => {
  it("Gets all tokens for given queueId", () => {
    cy.task("getTokensByQueue").then((result) => {
      cy.log(JSON.stringify(result, null, 2));

      expect(result.success, result.reason).to.eq(true);

      result.tokens.forEach((token) => {
        cy.log(`Token: ${token.docid} | Profile: ${token.profile_id} | Number: ${token.tokennumber}`);
      });
    });
  });
});
