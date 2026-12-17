// @ts-nocheck
//-----Crypting -----------
import CryptoJS from "crypto-js";

export function hashPassword(password) {
  return CryptoJS.SHA256(password).toString();
}

export function comparePassword(inputPassword, storedHash) {
  return hashPassword(inputPassword) === storedHash;
}

const SECRET_KEY = "F!#2g^K8h6N*5nE7$q@9pP";

export function encryptData(data) {
  // Encrypt data string with SECRET_KEY passphrase
  const encrypted = CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
  return encrypted;
}

export function decryptData(encryptedData) {
  if (!encryptedData || typeof encryptedData !== "string") {
    console.warn(
      "Invalid encrypted data passed to decryptData:",
      encryptedData
    );
    return "";
  }

  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    if (!decrypted) {
      console.warn("Failed to decrypt. Possibly corrupted or wrong key.");
      return "";
    }
    return decrypted;
  } catch (error) {
    console.error("Error decrypting data:", error);
    return "";
  }
}

export function decryptDataPassword(encryptedData) {
  console.log(encryptedData);
  try {
    if (!encryptedData || typeof encryptedData !== "string") {
      console.warn(
        "Invalid encrypted data passed to decryptData:",
        encryptedData
      );
      return "";
    }

    const bytes = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY);
    const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

    if (!decryptedData) {
      console.warn("Failed to decrypt. Possibly corrupted or wrong key.");
      return "";
    }

    return decryptedData;
  } catch (e) {
    console.error("Error decrypting data:", e);
    return "";
  }
}

//------------------------------------------------
//-------------------------------------------------
export const storeDataUser = (id, uid, type) => {
  console.log(id, uid, type);
  localStorage.setItem("id", id);
  localStorage.setItem("uid", uid);
  localStorage.setItem("type", type);
};

export const getDataUser = () => {
  const id = localStorage.getItem("id");
  const uid = localStorage.getItem("uid");
  const type = localStorage.getItem("type");
  console.log(id, uid, type);
  return { id, uid, type };
};

export const storeDataKid = (kidid) => {
  localStorage.setItem("kidid", kidid);
};

export const Loggedin = (status) => {
  localStorage.setItem("status", encryptData(status));
};

export const auth = (auth) => {
  localStorage.setItem("auth", encryptData(auth));
};
export const isitloggedin = () => {
  const status = decryptData(localStorage.getItem("status"));
  const status_about_logging = {
    status: status,
  };
  return status_about_logging;
};

export const isitauth = () => {
  const auth = decryptData(localStorage.getItem("auth"));
  const auths = {
    auth: auth,
  };
  return auths;
};

export const deleteDataUser = () => {
  localStorage.clear();
};

export const storeWorkerSignup = (gmail, msg) => {
  localStorage.setItem("gmail", gmail);
  localStorage.setItem("msg", msg);
};

export const getWorkerSignup = () => {
  const gmail = localStorage.getItem("gmail");
  const msg = localStorage.getItem("msg");
  const dataWorker = {
    gmail: gmail,
    msg: msg,
  };
  return dataWorker;
};

export const storeKidSignup = (gmail, msg) => {
  localStorage.setItem("gmail", gmail);
  localStorage.setItem("msg", msg);
};

export const getKidSignup = () => {
  const gmail = localStorage.getItem("gmail");
  const msg = localStorage.getItem("msg");

  const dataKid = {
    gmail: gmail,
    msg: msg,
  };
  return dataKid;
};

export const hash_the_passdword = (password) => {
  return encryptData(password);
};

export const Un_hash_the_passdword = (password) => {
  return decryptData(password);
};
export const check_data = (dataE, dataEnc) => {
  return dataEnc == Un_hash_the_passdword(dataE);
};

//----------------

//-------------------------
export const setLanguage = (token) => {
  localStorage.setItem("systemlanguage", token);
};

export const getLanguage = () => {
  const token = localStorage.getItem("systemlanguage");
  return token;
};
export function getToken() {
  return decryptData(localStorage.getItem("token"));
}
export function StoreToken(token) {
  localStorage.setItem("token", encryptData(token));
}
