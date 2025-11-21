// ------ GENERATE VALID TOKENS USING QUEUEID -------
/*
const { defineConfig } = require("cypress");
const admin = require("firebase-admin");

let db;

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(require("./serviceAccountKey.json")),
  });
  db = admin.firestore();
}
const QUEUE_ID = "s5WGXoz5MkjifXtMVEQK";

module.exports = defineConfig({
  e2e: {
    supportFile: false,

    setupNodeEvents(on, config) {
      on("task", {

        async getTokensByQueue() {
          try {
            const queueRef = db.doc(`queue generation/${QUEUE_ID}`);

            const snap = await db.collection("queue_token")
              .where("queueref", "==", queueRef)
              .get();

            if (snap.empty) {
              return {
                success: false,
                reason: `No tokens found for queueref: ${queueRef.path}`,
                tokens: []
              };
            }

            const tokens = snap.docs.map(doc => ({
              docid: doc.id,
              ...doc.data()
            }));

            return {
              success: true,
              count: tokens.length,
              tokens
            };

          } catch (err) {
            return { success: false, reason: err.message };
          }
        },

        async getParticipantProducts() {
          try {
            const queueRef = db.doc(`queue generation/${QUEUE_ID}`);

            // 1️⃣ Fetch all tokens
            const tokenSnap = await db.collection("queue_token")
              .where("queueref", "==", queueRef)
              .get();

            if (tokenSnap.empty) {
              return {
                success: false,
                reason: "No tokens found for queue",
                data: []
              };
            }

            const results = [];

            // 2️⃣ Loop through each token
            for (const tokenDoc of tokenSnap.docs) {
              const tokenRef = tokenDoc.ref;

              // 3️⃣ Find deliverables where fileref == tokenDoc.ref
              const deliverableSnap = await db.collection("deliverables")
                .where("fileref", "==", tokenRef)
                .where("status", "==", "ongoing")
                .get();

              if (deliverableSnap.empty) continue;

              // 4️⃣ Extract participantproductid
              deliverableSnap.forEach(d => {
                const deliverable = d.data();

                results.push({
                  tokenId: tokenDoc.id,
                  deliverableId: d.id,
                  participantproductid: deliverable.participantproductid,
                  fileref: deliverable.fileref.path,
                  type: deliverable.type,
                  status: deliverable.status
                });
              });
            }

            return {
              success: true,
              count: results.length,
              data: results
            };

          } catch (err) {
            return { success: false, reason: err.message };
          }
        }

      });

      return config;
    }
  }
});
*/

// ------ LATEST QUEUEENDDATE ------
/*
const { defineConfig } = require("cypress");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(require("./serviceAccountKey.json")),
  });
  db = admin.firestore();
}

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {

      on("task", {
        async getLatestQueues() {
          try {
            const db = admin.firestore();
            const snapshot = await db
              .collection("queue generation")
              .orderBy("queueenddate", "desc")
              .limit(3)
              .get();

            if (snapshot.empty) {
              return {
                success: false,
                message: "No documents found in queue_generation",
                data: [],
              };
            }

            const latestQueues = [];
            snapshot.forEach((doc) => {
              latestQueues.push({
                id: doc.id,
                ...doc.data(),
              });
            });

            return {
              success: true,
              count: latestQueues.length,
              data: latestQueues,
            };

          } catch (error) {
            return {
              success: false,
              message: error.message,
              data: null,
            };
          }
        }
      });
    }
  }
});
  
// ------ TO TEST THE TOKENS WITH THE DELIVERABLES COLLECTION ---- 

const { defineConfig } = require("cypress");
const admin = require("firebase-admin");

let db;

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(require("./serviceAccountKey.json")),
  });
  db = admin.firestore();
}

const QUEUE_ID = "1tsdQAgaBg0AoDlQWVNh";

module.exports = defineConfig({
  e2e: {
    supportFile: false,

    setupNodeEvents(on, config) {

      // ⭐ All Firestore tasks here
      on("task", {

        async getTokensByQueue() {
          try {
            const queueRef = db.doc(`queue generation/${QUEUE_ID}`);
            const snap = await db.collection("queue_token")
              .where("queueref", "==", queueRef)
              .get();

            if (snap.empty) {
              return {
                success: false,
                reason: `No tokens found for queueref: ${queueRef.path}`,
                tokens: []
              };
            }

            const tokens = snap.docs.map(doc => ({
              docid: doc.id,
              ...doc.data()
            }));

            return {
              success: true,
              count: tokens.length,
              tokens
            };

          } catch (err) {
            return { success: false, reason: err.message };
          }
        },

        async getEligibleProfileIds(queueId) {
          try {
            const queueRef = db.doc(`queues/${queueId}`);
            const matchedProfiles = [];

            // 1. Get active + approved tokens
            const tokensSnap = await db
              .collection("queue_token")
              .where("tokenstatus", "==", "active")
              .where("stagestatus", "==", "approved")
              .where("queueref", "==", queueRef)
              .get();

            if (tokensSnap.empty) {
              return { success: false, reason: "No tokens found", data: [] };
            }

            for (const tokenDoc of tokensSnap.docs) {
              const token = tokenDoc.data();
              const tokenRef = tokenDoc.ref;
              const profileId = token.profileId;

              // 2. Check participation
              const participationSnap = await db
                .collection("event participation request")
                .where("eventref", "==", queueRef)
                .where("profile", "==", profileId)
                .where("status", "in", ["approved", "attended"])
                .get();

              if (participationSnap.empty) continue;

              // 3. Match deliverables
              const deliverableSnap = await db
                .collection("deliverables")
                .where("fileref", "==", tokenRef)
                .where("status", "==", "ongoing")
                .get();

              if (deliverableSnap.empty) continue;

              // 4. Build detailed record
              deliverableSnap.forEach(d => {
                const deliverable = d.data();

                matchedProfiles.push({
                  profileId,
                  tokenId: tokenDoc.id,
                  deliverableId: d.id,
                  participantProductId: deliverable.participantproductid,
                  fileref: deliverable.fileref.path,
                  type: deliverable.type,
                  status: deliverable.status
                });
              });
            }

            return {
              success: true,
              count: matchedProfiles.length,
              data: matchedProfiles
            };

          } catch (err) {
            return { success: false, reason: err.message, data: [] };
          }
        }

      });

      return config;
    }
  }
});
*/