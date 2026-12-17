import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { db } from "../../../firbase-config";

import {
  collection,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  runTransaction,
} from "firebase/firestore";

import { AdminsCollections } from "../../../utils/FireBaseFuncs";
import { encryptData, decryptData } from "../../../utils/utils";

import TextTrFixed from "../../translation/TextTrFixed";

import "../../../css/style.css";
import "../../../css/tailwind.css";

import { GetAllTeacherList } from "../../../utils/DataBaseInter";

// ============================================
// CONFIGURATION
// ============================================

const THREADS = "messengerThreads";
const MESSAGES = "messengerMessages";

const MAX_MESSAGES_PER_DOC = 100;
const CHUNKS_PER_PAGE = 2;

const EMPTY_ARRAY = [];

// ============================================
// HELPERS
// ============================================

function getUserUid(user) {
  return (
    user?.id || user?.uid || user?.userId || user?.authUid || user?.UID || null
  );
}

function displayName(data) {
  if (!data) return "";

  const ar = [data.firstnameAR, data.lastnameAR]
    .filter(Boolean)
    .join(" ")
    .trim();

  if (ar) return ar;

  const fr = [data.firstname, data.lastname].filter(Boolean).join(" ").trim();

  if (fr) return fr;

  return (
    data.username ||
    data.name ||
    data.fullName ||
    data.fullname ||
    data.displayName ||
    data.gmail ||
    data.email ||
    ""
  );
}

function safeDecrypt(value) {
  if (!value) return "";

  try {
    return decryptData(value);
  } catch (error) {
    console.error("Message decryption error:", error);
    return "";
  }
}

function getMessageTime(timestamp) {
  if (!timestamp) return "";

  try {
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function getMessageTimestamp(message) {
  return message.createdAt?.toMillis?.() || message.createdAtClient || 0;
}

function sortMessages(list) {
  return [...list].sort(
    (a, b) => getMessageTimestamp(a) - getMessageTimestamp(b)
  );
}

function createThreadId(uid1, uid2) {
  return [uid1, uid2]
    .sort()
    .map((uid) => `${uid.length}_${uid}`)
    .join("_");
}

// Merge messages by ID to prevent duplicates when the latest
// chunk listener and older-page loading overlap.
function mergeMessages(previous, incoming) {
  const map = new Map();

  previous.forEach((message) => map.set(message.id, message));
  incoming.forEach((message) => map.set(message.id, message));

  return sortMessages(Array.from(map.values()));
}

// ============================================
// COMPONENT
// ============================================

export default function MessengerMan() {
  const dispatch = useDispatch();

  // ============================================
  // CURRENT USER FROM REDUX
  // ============================================

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );

  const currentUid = getUserUid(CurrentUserInfo);

  // ============================================
  // REDUX TEACHERS SHORTCUT
  // ============================================

 
  const [TeachersShortCutList, setTeachersShortCutList] = useState([])

  useEffect(() => {
    if (
      !Array.isArray(TeachersShortCutList) ||
      TeachersShortCutList.length !== 0
    ) {
      return;
    }

    let cancelled = false;

    GetAllTeacherList()
      .then((res) => {
        if (!cancelled && Array.isArray(res) && res.length > 0) {
        setTeachersShortCutList(res)
        }
      })
      .catch((error) => {
        console.error("Loading teachers shortcut error:", error);
      });

    return () => {
      cancelled = true;
    };
  }, [TeachersShortCutList, dispatch]);

  // ============================================
  // STATES
  // ============================================

  const [admins, setAdmins] = useState([]);
  const [threads, setThreads] = useState([]);

  const [selectedThreadId, setSelectedThreadId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");

  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [showUsers, setShowUsers] = useState(false);
  const [userFilter, setUserFilter] = useState("all");

  // ============================================
  // REFS
  // ============================================

  const bottomRef = useRef(null);
  const messageContainerRef = useRef(null);

  const shouldScrollRef = useRef(true);
  const isNearBottomRef = useRef(true);

  // Pagination cursor is the last chunk document fetched.
  const oldestChunkCursorRef = useRef(null);
  const initialCursorSetRef = useRef(false);
  const loadingOlderRef = useRef(false);
  const hasMoreRef = useRef(true);

  // Preserve the user's visual scroll position when older
  // messages are prepended.
  const pendingScrollRestoreRef = useRef(null);

  // ============================================
  // TEACHERS DIRECTLY FROM REDUX SHORTCUT
  // ============================================

  const teachers = useMemo(() => {
    if (!Array.isArray(TeachersShortCutList)) return [];

    const teacherRecords = TeachersShortCutList.flatMap((chunk) => {
      if (Array.isArray(chunk?.list)) {
        return chunk.list;
      }

      if (chunk && typeof chunk === "object" && getUserUid(chunk)) {
        return [chunk];
      }

      return [];
    });

    const map = new Map();

    teacherRecords.forEach((teacher) => {
      const uid = getUserUid(teacher);

      if (!uid) return;

      map.set(uid, {
        uid,
        type: "T",
        developer: false,
        name: displayName(teacher) || uid,
        raw: teacher,
      });
    });

    return Array.from(map.values());
  }, [TeachersShortCutList]);

  // ============================================
  // LOAD ADMINS
  // FIRESTORE DOCUMENT ID = USER ID
  // KEEPING EXISTING LOGIC
  // ============================================

  useEffect(() => {
    let cancelled = false;

    async function loadAdmins() {
      setLoadingAdmins(true);

      try {
        console.log("Loading admins from:", AdminsCollections);

        const snapshot = await getDocs(AdminsCollections);

        if (cancelled) return;

        const loadedAdmins = snapshot.docs
          .map((item) => {
            const data = item.data() || {};
            const id = item.id;

            return {
              id,
              uid: id,
              userId: id,
              type: "A",
              developer: data.developer === true,
              name:
                data.username ||
                data.name ||
                data.fullName ||
                data.fullname ||
                data.displayName ||
                id,
              raw: {
                ...data,
                id,
              },
            };
          })
          .filter((admin) => {
            const status = admin.raw.status;

            return (
              status === undefined ||
              status === null ||
              status === "" ||
              status === "active" ||
              status === "activbe" ||
              status === true
            );
          });

        console.log("Loaded admins:", loadedAdmins);

        setAdmins(loadedAdmins);
      } catch (error) {
        console.error("Loading admins error:", error);
        setAdmins([]);
      } finally {
        if (!cancelled) {
          setLoadingAdmins(false);
        }
      }
    }

    loadAdmins();

    return () => {
      cancelled = true;
    };
  }, []);

  // ============================================
  // COMBINE TEACHERS + ADMINS
  // ============================================

  const users = useMemo(() => {
    const map = new Map();

    teachers.forEach((teacher) => {
      map.set(teacher.uid, teacher);
    });

    admins.forEach((admin) => {
      map.set(admin.id, {
        ...admin,
        uid: admin.id,
      });
    });

    return Array.from(map.values());
  }, [teachers, admins]);

  // ============================================
  // REAL-TIME CONVERSATIONS LIST
  // ============================================

  useEffect(() => {
    if (!currentUid) {
      setThreads([]);
      setLoadingThreads(false);
      return;
    }

    setLoadingThreads(true);

    const q = query(
      collection(db, THREADS),
      where("participants", "array-contains", currentUid),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setThreads(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          }))
        );

        setLoadingThreads(false);
      },
      (error) => {
        console.error("Threads listener error:", error);
        setLoadingThreads(false);
      }
    );

    return () => unsubscribe();
  }, [currentUid]);

  // ============================================
  // RESET MESSAGE PAGINATION ON CONVERSATION CHANGE
  // ============================================

  useEffect(() => {
    setMessages([]);
    setLoadingMessages(Boolean(selectedThreadId));
    setLoadingOlder(false);
    setHasMoreMessages(false);

    oldestChunkCursorRef.current = null;
    initialCursorSetRef.current = false;
    loadingOlderRef.current = false;
    hasMoreRef.current = true;

    pendingScrollRestoreRef.current = null;
    shouldScrollRef.current = true;
    isNearBottomRef.current = true;
  }, [selectedThreadId]);

  // ============================================
  // REAL-TIME LATEST MESSAGE CHUNK
  // ONLY ONE LISTENER FOR THE SELECTED CONVERSATION
  // ============================================

  useEffect(() => {
    if (!selectedThreadId || !currentUid) {
      setMessages([]);
      setLoadingMessages(false);
      return;
    }

    let active = true;

    const latestChunkQuery = query(
      collection(db, MESSAGES),
      where("threadId", "==", selectedThreadId),
      orderBy("chunkIndex", "desc"),
      limit(1)
    );

    const unsubscribe = onSnapshot(
      latestChunkQuery,
      (snapshot) => {
        if (!active) return;

        if (snapshot.empty) {
          setMessages([]);
          setLoadingMessages(false);

          if (!initialCursorSetRef.current) {
            oldestChunkCursorRef.current = null;
            initialCursorSetRef.current = true;
            hasMoreRef.current = false;
            setHasMoreMessages(false);
          }

          return;
        }

        const latestChunkDoc = snapshot.docs[0];
        const chunkData = latestChunkDoc.data() || {};

        // Set the initial pagination cursor once.
        // Do not move it forward when a newer chunk is created,
        // otherwise older pagination could skip a chunk.
        if (!initialCursorSetRef.current) {
          oldestChunkCursorRef.current = latestChunkDoc;
          initialCursorSetRef.current = true;
          hasMoreRef.current = true;
          setHasMoreMessages(true);
        }

        const latestMessages = Array.isArray(chunkData.messages)
          ? chunkData.messages.map((message) => ({
              ...message,
              chunkId: latestChunkDoc.id,
            }))
          : [];

        setMessages((previous) => mergeMessages(previous, latestMessages));

        setLoadingMessages(false);
      },
      (error) => {
        if (!active) return;

        console.error("Latest messages listener error:", error);
        setLoadingMessages(false);
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [selectedThreadId, currentUid]);

  // ============================================
  // LOAD OLDER MESSAGE CHUNKS
  // CALLED WHEN USER SCROLLS NEAR THE TOP
  // ============================================

  const loadOlderMessages = async () => {
    if (
      !selectedThreadId ||
      !oldestChunkCursorRef.current ||
      !hasMoreRef.current ||
      loadingOlderRef.current
    ) {
      return;
    }

    const container = messageContainerRef.current;

    if (container) {
      pendingScrollRestoreRef.current = {
        scrollHeight: container.scrollHeight,
        scrollTop: container.scrollTop,
      };
    }

    loadingOlderRef.current = true;
    setLoadingOlder(true);

    try {
      const olderChunksQuery = query(
        collection(db, MESSAGES),
        where("threadId", "==", selectedThreadId),
        orderBy("chunkIndex", "desc"),
        startAfter(oldestChunkCursorRef.current),
        limit(CHUNKS_PER_PAGE)
      );

      const snapshot = await getDocs(olderChunksQuery);

      // Ignore results if the user switched conversations
      // while the request was running.
      if (!messageContainerRef.current || !selectedThreadId) {
        return;
      }

      if (snapshot.empty) {
        hasMoreRef.current = false;
        setHasMoreMessages(false);
        pendingScrollRestoreRef.current = null;
        return;
      }

      const olderMessages = [];

      snapshot.docs.forEach((chunkDoc) => {
        const chunkData = chunkDoc.data() || {};
        const chunkMessages = Array.isArray(chunkData.messages)
          ? chunkData.messages
          : [];

        chunkMessages.forEach((message) => {
          olderMessages.push({
            ...message,
            chunkId: chunkDoc.id,
          });
        });
      });

      // Move cursor to the oldest chunk returned.
      oldestChunkCursorRef.current = snapshot.docs[snapshot.docs.length - 1];

      if (snapshot.docs.length < CHUNKS_PER_PAGE) {
        hasMoreRef.current = false;
        setHasMoreMessages(false);
      } else {
        setHasMoreMessages(true);
      }

      setMessages((previous) => mergeMessages(previous, olderMessages));
    } catch (error) {
      console.error("Loading older messages error:", error);
      pendingScrollRestoreRef.current = null;
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  };

  // ============================================
  // CONTACT HELPERS
  // NAMES ALWAYS COME FROM FETCHED DATA
  // ============================================

  const getContactByUid = (uid) => {
    if (!uid) return null;

    return users.find((user) => user.uid === uid) || null;
  };

  const peerForThread = (thread) => {
    if (!thread) return null;

    const peerUid = (thread.participants || []).find(
      (uid) => uid !== currentUid
    );

    if (!peerUid) return null;

    const contact = getContactByUid(peerUid);

    return {
      uid: peerUid,
      name: contact?.name || peerUid,
      type: contact?.type || null,
      developer: contact?.developer === true,
    };
  };

  // ============================================
  // CONTACT ROLE
  // ============================================

  const renderContactRole = (contact) => {
    if (!contact) return null;

    if (contact.type === "A") {
      if (contact.developer) {
        return <span className="text-violet-600 font-semibold">Developer</span>;
      }

      return <TextTrFixed text="عمادة" />;
    }

    if (contact.type === "T") {
      return <TextTrFixed text="أستاذ" />;
    }

    return null;
  };

  // ============================================
  // START ONE-TO-ONE CONVERSATION
  // NO NAMES SAVED TO FIRESTORE
  // ============================================

  const startChat = async (peer) => {
    if (!currentUid || !peer?.uid || peer.uid === currentUid) {
      return;
    }

    const participants = [currentUid, peer.uid].sort();
    const threadId = createThreadId(currentUid, peer.uid);
    const threadRef = doc(db, THREADS, threadId);

    try {
      await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(threadRef);

        if (!snapshot.exists()) {
          transaction.set(threadRef, {
            participants,

            lastMessage: "",
            lastMessageSenderUid: null,
            lastMessageAt: null,

            activeChunkId: null,
            activeChunkIndex: -1,

            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const existingParticipants = snapshot.data().participants || [];

          if (
            !existingParticipants.includes(currentUid) ||
            !existingParticipants.includes(peer.uid)
          ) {
            throw new Error("Invalid conversation participants.");
          }
        }
      });

      setMessages([]);
      setSelectedThreadId(threadId);

      setShowUsers(false);
      setSearch("");
      setUserFilter("all");
    } catch (error) {
      console.error("Starting conversation error:", error);
    }
  };

  // ============================================
  // SEND MESSAGE
  // MESSAGES ARE STORED AS ARRAYS IN CHUNK DOCUMENTS
  // MAXIMUM 100 MESSAGES PER DOCUMENT
  // ============================================

  const handleSend = async () => {
    const text = input.trim();

    if (!text || !selectedThreadId || sending || !currentUid) {
      return;
    }

    const originalInput = input;
    setSending(true);

    try {
      const encrypted = encryptData(text);

      const threadRef = doc(db, THREADS, selectedThreadId);

      // Generate an ID for the message itself.
      // This ID is stored inside the chunk array; it is NOT
      // used to create a separate Firestore message document.
      const messageId = doc(collection(db, MESSAGES)).id;

      const createdAtClient = Date.now();

      const newMessage = {
        id: messageId,
        senderUid: currentUid,
        text: encrypted,
        createdAt: Timestamp.now(),
        createdAtClient,
      };

      await runTransaction(db, async (transaction) => {
        const threadSnapshot = await transaction.get(threadRef);

        if (!threadSnapshot.exists()) {
          throw new Error("Conversation does not exist.");
        }

        const threadData = threadSnapshot.data();

        if (!threadData.participants?.includes(currentUid)) {
          throw new Error("You are not a participant.");
        }

        const activeChunkId = threadData.activeChunkId || null;
        const activeChunkIndex = Number.isInteger(threadData.activeChunkIndex)
          ? threadData.activeChunkIndex
          : -1;

        let targetChunkRef = null;
        let targetChunkMessages = [];
        let targetChunkIndex = activeChunkIndex;

        // Read the current active chunk, if one exists.
        if (activeChunkId) {
          targetChunkRef = doc(db, MESSAGES, activeChunkId);

          const chunkSnapshot = await transaction.get(targetChunkRef);

          if (chunkSnapshot.exists()) {
            const chunkData = chunkSnapshot.data() || {};

            targetChunkMessages = Array.isArray(chunkData.messages)
              ? chunkData.messages
              : [];
          } else {
            // The thread points to a missing chunk.
            targetChunkRef = null;
            targetChunkMessages = [];
          }
        }

        // If there is no active chunk, or it is full,
        // create a new chunk document.
        if (
          !targetChunkRef ||
          targetChunkMessages.length >= MAX_MESSAGES_PER_DOC
        ) {
          targetChunkRef = doc(collection(db, MESSAGES));
          targetChunkMessages = [];
          targetChunkIndex = activeChunkIndex + 1;

          transaction.set(targetChunkRef, {
            threadId: selectedThreadId,
            chunkIndex: targetChunkIndex,
            messages: [newMessage],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          // Append the message to the existing chunk array.
          transaction.update(targetChunkRef, {
            messages: [...targetChunkMessages, newMessage],
            updatedAt: serverTimestamp(),
          });
        }

        // Update conversation preview and active chunk pointer.
        transaction.update(threadRef, {
          activeChunkId: targetChunkRef.id,
          activeChunkIndex: targetChunkIndex,

          lastMessage: encrypted,
          lastMessageSenderUid: currentUid,
          lastMessageAt: serverTimestamp(),

          updatedAt: serverTimestamp(),
        });
      });

      setInput("");
      shouldScrollRef.current = true;
      isNearBottomRef.current = true;
    } catch (error) {
      console.error("Sending message error:", error);
      setInput(originalInput);
    } finally {
      setSending(false);
    }
  };

  // ============================================
  // FILTER USERS
  // ALL / TEACHERS / ADMINS / DEVELOPERS
  // ============================================

  const filteredUsers = useMemo(() => {
    const value = search.toLowerCase().trim();

    return users.filter((user) => {
      if (user.uid === currentUid) return false;

      if (userFilter === "teachers" && user.type !== "T") {
        return false;
      }

      if (userFilter === "admins" && (user.type !== "A" || user.developer)) {
        return false;
      }

      if (
        userFilter === "developers" &&
        !(user.type === "A" && user.developer)
      ) {
        return false;
      }

      if (!value) return true;

      return (
        user.name?.toLowerCase().includes(value) ||
        user.uid?.toLowerCase().includes(value) ||
        (user.developer && "developer".includes(value)) ||
        (user.type === "T" && "teacher".includes(value)) ||
        (user.type === "A" && !user.developer && "admin".includes(value))
      );
    });
  }, [users, search, currentUid, userFilter]);

  // ============================================
  // FILTER CONVERSATIONS
  // ============================================

  const filteredThreads = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return threads;

    return threads.filter((thread) => {
      const peerUid = (thread.participants || []).find(
        (uid) => uid !== currentUid
      );

      const peer = users.find((user) => user.uid === peerUid);

      return (
        peer?.name?.toLowerCase().includes(value) ||
        peerUid?.toLowerCase().includes(value)
      );
    });
  }, [threads, search, users, currentUid]);

  const selectedThread = threads.find(
    (thread) => thread.id === selectedThreadId
  );

  const selectedPeer = peerForThread(
    selectedThread ||
      (selectedThreadId
        ? {
            id: selectedThreadId,
            participants: [],
          }
        : null)
  );

  const selectedPeerResolved = useMemo(() => {
    if (!selectedThreadId || !currentUid) return null;

    const thread = threads.find((item) => item.id === selectedThreadId);

    if (thread) return peerForThread(thread);

    const peer = users.find(
      (user) =>
        user.uid !== currentUid &&
        selectedThreadId === createThreadId(currentUid, user.uid)
    );

    if (!peer) return selectedPeer;

    return {
      uid: peer.uid,
      name: peer.name || peer.uid,
      type: peer.type || null,
      developer: peer.developer === true,
    };
  }, [selectedThreadId, currentUid, threads, users]);

  // ============================================
  // FILTER COUNTS
  // ============================================

  const userCounts = useMemo(() => {
    const availableUsers = users.filter((user) => user.uid !== currentUid);

    return {
      all: availableUsers.length,
      teachers: availableUsers.filter((user) => user.type === "T").length,
      admins: availableUsers.filter(
        (user) => user.type === "A" && !user.developer
      ).length,
      developers: availableUsers.filter(
        (user) => user.type === "A" && user.developer
      ).length,
    };
  }, [users, currentUid]);

  // ============================================
  // RESTORE SCROLL AFTER PREPENDING OLDER MESSAGES
  // ============================================

  useEffect(() => {
    const pending = pendingScrollRestoreRef.current;
    const container = messageContainerRef.current;

    if (!pending || !container) return;

    container.scrollTop =
      container.scrollHeight - pending.scrollHeight + pending.scrollTop;

    pendingScrollRestoreRef.current = null;
  }, [messages]);

  // ============================================
  // AUTO SCROLL TO BOTTOM
  // ============================================

  useEffect(() => {
    if (pendingScrollRestoreRef.current) return;
    if (!shouldScrollRef.current) return;
    if (!bottomRef.current) return;

    bottomRef.current.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });

    shouldScrollRef.current = false;
  }, [messages.length, selectedThreadId]);

  // ============================================
  // SCROLL HANDLER
  // LOAD OLDER CHUNKS WHEN REACHING THE TOP
  // ============================================

  const handleMessagesScroll = (event) => {
    const element = event.currentTarget;

    const distanceFromBottom =
      element.scrollHeight - element.scrollTop - element.clientHeight;

    isNearBottomRef.current = distanceFromBottom < 120;

    if (element.scrollTop <= 80) {
      loadOlderMessages();
    }
  };

  // ============================================
  // USER FILTER BUTTON
  // ============================================

  const userFilterButton = (key, label, count) => {
    const active = userFilter === key;

    return (
      <button
        key={key}
        type="button"
        onClick={() => setUserFilter(key)}
        className={
          "shrink-0 px-3 py-2 rounded-lg text-xs font-semibold " +
          "transition-all border " +
          (active
            ? key === "developers"
              ? "bg-violet-600 text-white border-violet-600"
              : "bg-emerald-600 text-white border-emerald-600"
            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50")
        }
      >
        {label}
        <span className="ms-1 opacity-75">({count})</span>
      </button>
    );
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div
      className="
    w-full h-screen min-h-0 max-h-full
    flex flex-col lg:flex-row
    gap-3 
    overflow-hidden
  "
      dir="auto"
    >
      {/* LEFT SIDEBAR */}
      <div
        className={
          "w-full lg:w-[300px] xl:w-[340px] shrink-0 " +
          "h-full min-h-0 max-h-full " +
          "border border-slate-200 rounded-xl bg-white " +
          "flex flex-col overflow-hidden shadow-sm " +
          (selectedThreadId ? "hidden lg:flex" : "flex")
        }
      >
        {/* HEADER */}
        <div className="p-3 border-b border-slate-100 shrink-0">
          <div className="lg:flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-800">
                <TextTrFixed text="المراسلة" />
              </h2>

              <p className="text-[11px] text-slate-400 mt-0.5">
                <TextTrFixed text="المحادثات والرسائل" />
              </p>
            </div>

            <button
              onClick={() => {
                setShowUsers((previous) => !previous);
                setSearch("");
                setUserFilter("all");
              }}
              className={
                "px-3 py-2 rounded-lg text-xs font-medium " +
                "transition-all flex items-center gap-2 shrink-0 " +
                (showUsers
                  ? "bg-slate-100 text-slate-700"
                  : "bg-emerald-600 text-white hover:bg-emerald-700")
              }
            >
              <span className="text-base leading-none">
                {showUsers ? "←" : "+"}
              </span>

              <TextTrFixed text={showUsers ? "المحادثات" : "محادثة جديدة"} />
            </button>
          </div>

          {/* SEARCH */}
          <div className="relative">
            <span className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400">
              ⌕
            </span>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث..."
              className="
            w-full bg-slate-50 border border-slate-200
            rounded-lg py-2 ps-9 pe-3 text-xs
            outline-none focus:border-emerald-400
            focus:bg-white transition
          "
            />
          </div>
        </div>

        {/* USERS / THREADS LIST */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {showUsers ? (
            <>
              <div className="px-3 py-2 text-[11px] font-semibold text-slate-400 flex items-center justify-between shrink-0">
                <TextTrFixed text="المستخدمون" />
                <span>{filteredUsers.length}</span>
              </div>

              {/* USER FILTERS */}
              <div className="px-2 pb-2 shrink-0">
                <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
                  {userFilterButton("all", "All", userCounts.all)}

                  {userFilterButton(
                    "teachers",
                    "Teachers",
                    userCounts.teachers
                  )}

                  {userFilterButton("admins", "Admins", userCounts.admins)}

                  {userFilterButton(
                    "developers",
                    "Developers",
                    userCounts.developers
                  )}
                </div>
              </div>

              {/* USERS SCROLL */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar">
                {loadingAdmins && users.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-400">
                    <TextTrFixed text="جاري التحميل..." />
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="p-5 text-center text-xs text-slate-400">
                    <TextTrFixed text="لا يوجد مستخدمون" />
                  </div>
                ) : (
                  filteredUsers.map((user) => (
                    <button
                      key={user.uid}
                      onClick={() => startChat(user)}
                      className="
                    w-full flex items-center gap-2.5
                    px-3 py-2.5 text-start
                    hover:bg-emerald-50/70 transition
                    border-b border-slate-50
                  "
                    >
                      <div
                        className={
                          "w-9 h-9 rounded-full flex items-center " +
                          "justify-center shrink-0 font-bold text-xs " +
                          (user.type === "A"
                            ? user.developer
                              ? "bg-violet-100 text-violet-700"
                              : "bg-indigo-100 text-indigo-700"
                            : "bg-emerald-100 text-emerald-700")
                        }
                      >
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-xs text-slate-800 truncate">
                          {user.name}
                        </div>

                        <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                          {renderContactRole(user)}
                        </div>
                      </div>

                      <span className="text-emerald-600 text-base shrink-0">
                        +
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          ) : (
            /* THREADS SCROLL */
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden hide-scrollbar">
              {loadingThreads ? (
                <div className="p-5 text-center text-xs text-slate-400">
                  <TextTrFixed text="جاري التحميل..." />
                </div>
              ) : filteredThreads.length === 0 ? (
                <div className="p-6 text-center">
                  <div className="text-2xl mb-2">✉</div>

                  <div className="text-xs font-semibold text-slate-600">
                    <TextTrFixed text="لا توجد محادثات" />
                  </div>

                  <p className="text-[10px] text-slate-400 mt-1">
                    <TextTrFixed text="ابدأ محادثة جديدة" />
                  </p>
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const peer = peerForThread(thread);
                  const isSelected = selectedThreadId === thread.id;

                  const isLastMessageMine =
                    thread.lastMessageSenderUid === currentUid;

                  return (
                    <button
                      key={thread.id}
                      onClick={() => setSelectedThreadId(thread.id)}
                      className={
                        "w-full flex items-center gap-2.5 px-3 py-2.5 " +
                        "text-start border-b border-slate-50 transition " +
                        (isSelected
                          ? "bg-emerald-50 border-s-2 border-s-emerald-500"
                          : "hover:bg-slate-50")
                      }
                    >
                      <div
                        className={
                          "w-9 h-9 shrink-0 rounded-full flex items-center " +
                          "justify-center font-bold text-xs " +
                          (peer?.developer
                            ? "bg-violet-100 text-violet-700"
                            : "bg-emerald-100 text-emerald-700")
                        }
                      >
                        {peer?.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-xs text-slate-800 truncate">
                          {peer?.name || peer?.uid}
                        </div>

                        <div className="text-[10px] text-slate-400 truncate mt-0.5">
                          {thread.lastMessage ? (
                            <>
                              {isLastMessageMine && (
                                <TextTrFixed text="أنت: " />
                              )}
                              {safeDecrypt(thread.lastMessage)}
                            </>
                          ) : (
                            <TextTrFixed text="ابدأ المحادثة" />
                          )}
                        </div>
                      </div>

                      <div className="text-[9px] text-slate-400 shrink-0">
                        {getMessageTime(thread.lastMessageAt)}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/70 shrink-0">
          <div className="text-[11px] text-slate-400 flex justify-between">
            <span>
              <TextTrFixed text="عدد المحادثات" />
            </span>

            <span className="font-semibold text-slate-600">
              {threads.length}
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT CHAT PANEL */}
      <div
        className={
          "flex-1 min-w-0 min-h-0 h-full max-h-full " +
          "border border-slate-200 rounded-xl bg-white " +
          "flex flex-col overflow-hidden shadow-sm " +
          (!selectedThreadId ? "hidden lg:flex" : "flex")
        }
      >
        {!selectedThreadId ? (
          /* EMPTY CHAT */
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center p-6 bg-slate-50/40">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-3xl mb-4">
              ✉
            </div>

            <h3 className="text-base font-bold text-slate-700">
              <TextTrFixed text="المراسلة" />
            </h3>

            <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
              <TextTrFixed text="اختر محادثة من القائمة لعرض الرسائل أو ابدأ محادثة جديدة" />
            </p>
          </div>
        ) : (
          <>
            {/* CHAT HEADER */}
            <div className="px-3 py-2.5 border-b border-slate-100 flex items-center gap-2.5 bg-white shrink-0">
              <button
                onClick={() => {
                  setSelectedThreadId(null);
                  setMessages([]);
                }}
                className="lg:hidden w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-600 shrink-0"
              >
                ←
              </button>

              <div
                className={
                  "w-9 h-9 rounded-full shrink-0 flex items-center " +
                  "justify-center font-bold text-sm " +
                  (selectedPeerResolved?.developer
                    ? "bg-violet-100 text-violet-700"
                    : "bg-emerald-100 text-emerald-700")
                }
              >
                {selectedPeerResolved?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-800 truncate">
                  {selectedPeerResolved?.name ||
                    selectedPeerResolved?.uid ||
                    "Conversation"}
                </div>

                <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                  {selectedPeerResolved ? (
                    renderContactRole(selectedPeerResolved)
                  ) : (
                    <TextTrFixed text="محادثة خاصة" />
                  )}
                </div>
              </div>

              <div className="text-[10px] text-slate-400 shrink-0 hidden sm:block">
                <TextTrFixed text="مراسلة مباشرة" />
              </div>
            </div>

            {/* MESSAGES */}
            <div
              ref={messageContainerRef}
              onScroll={handleMessagesScroll}
              className="
            flex-1 min-h-0 min-w-0
            overflow-y-auto overflow-x-hidden
            hide-scrollbar
            px-3 py-3 sm:px-5 sm:py-4
            space-y-2
            bg-slate-50/70
          "
            >
              {loadingOlder && (
                <div className="text-center py-2 text-[10px] text-slate-400">
                  <TextTrFixed text="جاري تحميل الرسائل..." />
                </div>
              )}

              {!loadingOlder && hasMoreMessages && messages.length > 0 && (
                <div className="text-center py-2">
                  <button
                    type="button"
                    onClick={loadOlderMessages}
                    className="text-[11px] text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    <TextTrFixed text="تحميل الرسائل السابقة" />
                  </button>
                </div>
              )}

              {loadingMessages && messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  <TextTrFixed text="جاري تحميل الرسائل..." />
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="text-3xl mb-2">👋</div>

                  <p className="text-xs font-semibold text-slate-600">
                    <TextTrFixed text="ابدأ المحادثة الآن" />
                  </p>

                  <p className="text-[10px] text-slate-400 mt-1">
                    <TextTrFixed text="أرسل أول رسالة" />
                  </p>
                </div>
              ) : (
                messages.map((message) => {
                  const mine = message.senderUid === currentUid;

                  return (
                    <div
                      key={message.id}
                      className={
                        "flex w-full " +
                        (mine ? "justify-end" : "justify-start")
                      }
                    >
                      <div
                        className={
                          "max-w-[88%] sm:max-w-[75%] min-w-[60px] " +
                          "px-3 py-2 shadow-sm " +
                          (mine
                            ? "bg-emerald-600 text-white rounded-xl rounded-br-sm"
                            : "bg-white text-slate-700 border border-slate-100 rounded-xl rounded-bl-sm")
                        }
                      >
                        <div className="text-xs leading-[1.6] whitespace-pre-wrap break-words">
                          {safeDecrypt(message.text)}
                        </div>

                        <div
                          className={
                            "text-[9px] mt-1 text-end leading-none " +
                            (mine ? "text-emerald-100" : "text-slate-400")
                          }
                        >
                          {getMessageTime(
                            message.createdAt || message.createdAtClient
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              <div ref={bottomRef} />
            </div>

            {/* MESSAGE INPUT */}
            <div className="px-3 py-2.5 border-t border-slate-100 bg-white shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="اكتب رسالتك..."
                  disabled={sending}
                  className="
                flex-1 min-w-0
                bg-slate-50 border border-slate-200
                rounded-lg px-3 py-2.5 text-xs
                outline-none focus:border-emerald-400
                focus:bg-white transition
                disabled:opacity-60
              "
                />

                <button
                  type="submit"
                  disabled={!input.trim() || sending}
                  className="
                px-4 py-2.5 rounded-lg
                text-xs font-semibold
                bg-emerald-600 text-white
                hover:bg-emerald-700
                disabled:opacity-40
                disabled:cursor-not-allowed
                transition shrink-0
              "
                >
                  {sending ? "..." : <TextTrFixed text="إرسال" />}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
