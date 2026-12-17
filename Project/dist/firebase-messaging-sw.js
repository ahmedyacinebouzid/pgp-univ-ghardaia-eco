importScripts("https://www.gstatic.com/firebasejs/12.0.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.0.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDcXP9r3_4EOL9x6EmINAPG-xcdu2mPHfw",
  authDomain: "pgp-univ-ghardaia-st.firebaseapp.com",
  projectId: "pgp-univ-ghardaia-st",
  storageBucket: "pgp-univ-ghardaia-st.firebasestorage.app",
  messagingSenderId: "621816693892",
  appId: "1:621816693892:web:764717d33aedbe8aad2ed1",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || "Notification";
  const body = payload?.notification?.body || "";
  self.registration.showNotification(title, { body });
});