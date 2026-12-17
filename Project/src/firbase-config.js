import { initializeApp } from "firebase/app";
import { getFirestore, onSnapshot, doc, collection } from "@firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDcXP9r3_4EOL9x6EmINAPG-xcdu2mPHfw",
  authDomain: "pgp-univ-ghardaia-st.firebaseapp.com",
  projectId: "pgp-univ-ghardaia-st",
  storageBucket: "pgp-univ-ghardaia-st.firebasestorage.app",
  messagingSenderId: "621816693892",
  appId: "1:621816693892:web:764717d33aedbe8aad2ed1",
  measurementId: "G-K8G7VCT6J7",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firestore
export const db = getFirestore(app);

// Storage
export const storage = getStorage(app);

// ✅ Authentication
export const authh = getAuth(app);

// Utility: Listen to a single document
export const listenToDocumentChanges = (collectionName, docId, callback) => {
  const docRef = doc(db, collectionName, docId);
  return onSnapshot(docRef, (docSnapshot) => {
    if (docSnapshot.exists()) {
      callback({ ...docSnapshot.data(), id: docSnapshot.id });
    } else {
      console.log("No such document!");
    }
  });
};

// ✅ Utility: Listen to an entire collection
export const listenToCollectionChanges = (collectionName, callback) => {
  const colRef = collection(db, collectionName);
  return onSnapshot(colRef, (snapshot) => {
    const docs = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));
    callback(docs);
  });
};

// 🔹 Utility: Listen to only ADDED docs
export const listenToAddedDocs = (collectionName, callback) => {
  const colRef = collection(db, collectionName);

  return onSnapshot(colRef, (snapshot) => {
    snapshot
      .docChanges()
      .filter((change) => change.type === "added")
      .forEach((change) => {
        callback({ ...change.doc.data(), id: change.doc.id });
      });
  });
};

// 🔹 Utility: Listen to only MODIFIED docs
export const listenToModifiedDocs = (collectionName, callback) => {
  const colRef = collection(db, collectionName);

  return onSnapshot(colRef, (snapshot) => {
    snapshot
      .docChanges()
      .filter((change) => change.type === "modified")
      .forEach((change) => {
        callback({ ...change.doc.data(), id: change.doc.id });
      });
  });
};

// 🔹 Utility: Listen to only REMOVED docs (optional)
export const listenToRemovedDocs = (collectionName, callback) => {
  const colRef = collection(db, collectionName);

  return onSnapshot(colRef, (snapshot) => {
    snapshot
      .docChanges()
      .filter((change) => change.type === "removed")
      .forEach((change) => {
        callback({ ...change.doc.data(), id: change.doc.id });
      });
  });
};
