/**
 * OPTIONAL REFERENCE BLUEPRINT — TAX SAHAY Cloud Functions
 *
 * The core TAX SAHAY web app runs completely on the Firebase Spark (free) tier
 * using the client-side Firebase SDK + strict firestore.rules.
 *
 * Deploy these functions only if the project upgrades to the Firebase Blaze plan
 * and wants server-side aggregate summary documents updated on each submission.
 */
import * as functions from 'firebase-functions/v2/firestore';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

export const onBeforeSurveyCreated = functions.onDocumentCreated(
  'before_surveys/{docId}',
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const score = typeof data.awarenessScore === 'number' ? data.awarenessScore : 0;
    const statsRef = db.doc('aggregates/summary');
    await statsRef.set(
      {
        beforeCount: admin.firestore.FieldValue.increment(1),
        beforeScoreSum: admin.firestore.FieldValue.increment(score),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
);

export const onAfterSurveyCreated = functions.onDocumentCreated(
  'after_surveys/{docId}',
  async (event) => {
    const data = event.data?.data();
    if (!data) return;

    const score = typeof data.awarenessScore === 'number' ? data.awarenessScore : 0;
    const statsRef = db.doc('aggregates/summary');
    await statsRef.set(
      {
        afterCount: admin.firestore.FieldValue.increment(1),
        afterScoreSum: admin.firestore.FieldValue.increment(score),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  }
);
