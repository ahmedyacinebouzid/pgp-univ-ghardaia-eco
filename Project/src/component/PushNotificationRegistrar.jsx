import React, { useEffect } from "react";
import { registerPushToken } from "../utils/pushNotifications";

export default function PushNotificationRegistrar() {
  useEffect(() => {
    registerPushToken();
  }, []);
  return null;
}