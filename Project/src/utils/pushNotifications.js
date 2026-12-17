import { db } from "../firbase-config";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import { getDataUser } from "./utils";

const VAPID_KEY = "BPwpt9_Sk7bHd6g03Vw2eyZCa5f0gm2V8GqeKcl2y9DfD7_ON-dvN5SnvRIt75yIk2B-Z0GBxOJdbh893VBTPIg";

async function saveToken(serviceWorkerRegistration) {
  try {
    const { uid, type } = getDataUser();
    console.log("registerPushToken user:", uid, type);

    if (!uid || type !== "student") return;

    const supported = await isSupported();
    console.log("messaging supported:", supported);
    if (!supported) return;

    await navigator.serviceWorker.ready;

    const messaging = getMessaging();
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });

    console.log("FCM token:", token);

    if (!token) return;

    await updateDoc(doc(db, "students", uid), {
      fcmTokens: arrayUnion(token),
    });

    console.log("FCM token saved for student:", uid);

    // Show notifications while the app is open.
    onMessage(messaging, (payload) => {
      const title = payload?.notification?.title || "Notification";
      const body = payload?.notification?.body || "";

      if (Notification.permission === "granted") {
        new Notification(title, { body });
      }
    });
  } catch (error) {
    console.error("Push registration error:", error);
  }
}

export async function requestNotificationPermission() {
  try {
    const permission = await Notification.requestPermission();
    console.log("notification permission:", permission);

    if (permission === "granted") {
      let registration;

      try {
        registration =
          (await navigator.serviceWorker.getRegistration("/firebase-messaging-sw.js")) ||
          (await navigator.serviceWorker.register("/firebase-messaging-sw.js"));
        console.log("service worker registered:", registration);
      } catch (error) {
        console.error("Service worker registration error:", error);
      }

      await saveToken(registration);
    }
  } catch (error) {
    console.error("Permission request error:", error);
  }
}

export async function registerPushToken() {
  if (Notification.permission === "granted") {
    await saveToken();
    return;
  }

  if (Notification.permission === "default") {
    console.log("Waiting for a user click to request notification permission...");

    const handler = () => {
      document.removeEventListener("click", handler);

      // Must call requestPermission synchronously in the user gesture.
      Notification.requestPermission()
        .then((permission) => {
          console.log("notification permission:", permission);

          if (permission === "granted") {
            saveToken();
          }
        })
        .catch((error) => {
          console.error("Permission request error:", error);
        });
    };

    document.addEventListener("click", handler, { once: true });
    return;
  }

  console.log("Notification permission denied.");
}