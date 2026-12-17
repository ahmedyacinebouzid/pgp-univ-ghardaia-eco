import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import { onAuthStateChanged, signOut } from "firebase/auth";
import React, { useEffect, useMemo, useState } from "react";
import {
  UpdatClasses,
  UpdatCurrentSem,
  UpdatCurrentUserInfo,
  UpdatCurrentUserScheduleTable,
  UpdatExamsList,
  UpdatExtraSessionShotCutList,
  UpdatLoading,
  UpdatRattarpageChunksList,
  UpdatSchedulesList,
  UpdatTodaysTeacherSessions,
} from "../../../context/slices/generalinfoSlice";
import {
  authh,
  db,
  listenToAddedDocs,
  listenToCollectionChanges,
  listenToModifiedDocs,
  listenToRemovedDocs,
} from "../../../firbase-config";
import { gettheactdate } from "../../../utils/ActualDate";
import { decrypt, encrypt } from "../../../utils/ClassNameHandling";
import {
  GetAllClasses,
  GetAllExtraSessionList,
  GetAllRattExams,
  GetAllTheSchedules,
  GetAllTheSchedulesChunks,
  GetAllTheSchedulesForExams,
  GetTheTeacherByUID,
  listenToTeacherTodaySessions,
  listenToTeacherTodaySessionsForExams,
  listenToTeacherTodaySessionsForExamsRatt,
} from "../../../utils/DataBaseInter";
import {
  ExamsChunksCollection,
  ExtraSessionsListCollection,
  RattarpageChunksCollection,
  SchedsChunksCollection,
  SchedulesCollections,
  SessionsCollections,
} from "../../../utils/FireBaseFuncs";
import {
  ChangeToEveryDayTimeline,
  ChangeToRamadanTimeline,
  CurrentDay,
  HandleSchedChunks,
  everydaymodemode,
  formatDate,
  getCurrentTimeSlot,
  getCurrentTimeSlotExam,
  getCurrentTimeString,
  getUniqueCoursSlots,
  ramadanmode,
} from "../../../utils/Informations";
import {
  Loggedin,
  auth,
  getDataUser,
  getToken,
  isitloggedin,
} from "../../../utils/utils";
import Laoding from "../../Laoding";
import SessionHolderForList from "../Schedules/SessionHolderForList";
import ManualAttTaking from "./ManualAttTaking";
import QrAttTaking from "./QrAttTaking";
import StartSession from "./StartSession";
import CheckUserDistance from "./CheckUserDistance";
import DistanceCalculator from "./DistanceCalculator";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import StartSession2 from "./StartSession2";
function ScanQr3() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const infouser = getDataUser();
  console.log(encrypt("salle29"));

  const params = useParams();
  const string = decrypt(params.string) ? decrypt(params.string) : "-----";
  console.log(decrypt(params.string));
  console.log("Decrypted:", string);
  console.log("Params:", params.string);
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const SchedulesList = useSelector((state) => state.generalInfo.SchedulesList);
  const Loading = useSelector((state) => state.generalInfo.Loading);
  const CurrentUserScheduleTable = useSelector(
    (state) => state.generalInfo.CurrentUserScheduleTable
  );
  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [CurrentslotExams, setCurrentslotExams] = useState([]);
  // 1. Wait for Firebase to confirm auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(authh, (user) => {
      if (user) {
        setFirebaseUser(user); // set the user for further use
      } else {
        // Not logged in at all
        console.log("here ");
        Loggedin("LoggedOut");
        auth("NotFound");
        navigate("/err");
      }
    });

    return () => unsubscribe();
  }, []);

  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  useEffect(() => {
    const fetchCurrentSem = async () => {
      try {
        const today = gettheactdate();

        // ---- localStorage values
        const localSem = localStorage.getItem("currentSem");
        const localDate = localStorage.getItem("currentSemDate");
        console.log(localSem);
        // ✅ If same date → use localStorage
        if (localSem && localDate === today) {
          console.log("we using local");
          dispatch(UpdatCurrentSem(localSem));
          return;
        }

        // ❌ Otherwise → fetch from DB
        const systemDocRef = doc(db, "SystemData", "current");
        const systemDocSnap = await getDoc(systemDocRef);

        if (systemDocSnap.exists()) {
          console.log("use database");

          const data = systemDocSnap.data();
          const sem = data.sem || "s1";

          // update redux
          dispatch(UpdatCurrentSem(sem));

          // update localStorage
          localStorage.setItem("currentSem", sem);
          localStorage.setItem("currentSemDate", today);
        } else {
          // ---- create default doc
          const defaultSem = "s1";
          console.log("use defgault");

          // await setDoc(systemDocRef, {
          //   sem: defaultSem,
          //   createdAt: new Date(),
          //   updatedAt: new Date(),
          // });

          dispatch(UpdatCurrentSem(defaultSem));

          localStorage.setItem("currentSem", defaultSem);
          localStorage.setItem("currentSemDate", today);
        }
      } catch (error) {
        console.error("Error fetching SystemData:", error);
      }
    };

    fetchCurrentSem();
  }, [dispatch]);

  // 2. Verify token and type AFTER Firebase confirms

  useEffect(() => {
    const verifyAndLoadUser = async () => {
      try {
        if (!firebaseUser) return;

        const situation = isitloggedin();
        const userData = getDataUser();
        console.log(situation.status === "LoggedIn");
        console.log(situation.status === "LoggedIn");
        console.log(getToken() === "3d0f4d19-1c2e-4bc1-947e-70d95ed1b1111");
        console.log(userData.type === "teacher");

        if (
          situation.status === "LoggedIn" &&
          getToken() === "3d0f4d19-1c2e-4bc1-947e-70d95ed1b1111" &&
          userData.type === "teacher"
        ) {
          console.log("✅ Access granted to student");

          // Only fetch if not already loaded
          if (!CurrentUserInfo?.id) {
            const userInfo = await GetTheTeacherByUID(firebaseUser.uid);
            if (userInfo) {
              dispatch(UpdatCurrentUserInfo(userInfo));
            } else {
              throw new Error("Student not found in DB");
            }
          }
        } else {
          throw new Error("Invalid session or user type");
        }
      } catch (err) {
        console.error("❌ Auth/session error:", err.message);

        await signOut(authh);
        navigate("/err");
        Loggedin("LoggedOut");
        auth("NotFound");
      }
    };

    verifyAndLoadUser();
  }, [firebaseUser]); // only run once Firebase auth is resolved

  //--------------------------------------------------------------
  console.log(SchedulesList);
  const ExamsList = useSelector((state) => state.generalInfo.ExamsList);
  const [FirstGet, setFirstGet] = useState(false);
  //---------------------------
  //   const getShedules = async () => {
  //     if (!FirstGet) {
  //       if (SchedulesList.length == 0) {
  //         const res = await GetAllTheSchedules(CurrentSem);
  //         if (res) {
  //           dispatch(UpdatSchedulesList(res));
  //           console.log("📥 Initial schedules fetched");
  //           setFirstGet(true);
  //         }
  //       } else {
  //         console.log("📥 Initial schedules fetched already");

  //         setFirstGet(true);
  //       }
  //     }
  //   };

  //   useEffect(() => {
  //     if (!FirstGet) {
  //       getShedules();
  //       return; // don't attach listeners yet
  //     }

  //     console.log("🔗 Listening to real-time schedule updates...");

  //     // ✅ Added
  //     const unsubscribeAdded = listenToAddedDocs(
  //       SchedulesCollections.id,
  //       (newDoc) => {
  //         if (newDoc.sem !== CurrentSem) return;

  //         dispatch((state, getState) => {
  //           const list = getState().generalInfo.SchedulesList;
  //           const exists = list.some((doc) => doc.id === newDoc.id);
  //           if (!exists) {
  //             console.log("➕ Added:", newDoc.id);
  //             dispatch(UpdatSchedulesList([...list, newDoc]));
  //           }
  //         });
  //       }
  //     );

  //     // ♻️ Modified
  //     const unsubscribeModified = listenToModifiedDocs(
  //       SchedulesCollections.id,
  //       (updatedDoc) => {
  //         if (updatedDoc.sem !== CurrentSem) return;

  //         console.log("♻️ Modified:", updatedDoc.id);
  //         dispatch((state, getState) => {
  //           const list = getState().generalInfo.SchedulesList.map((doc) =>
  //             doc.id === updatedDoc.id ? updatedDoc : doc
  //           );
  //           dispatch(UpdatSchedulesList(list));
  //         });
  //       }
  //     );

  //     // ❌ Removed
  //     const unsubscribeRemoved = listenToRemovedDocs(
  //       SchedulesCollections.id,
  //       (removedDoc) => {
  //         console.log("🗑️ Removed:", removedDoc.id);
  //         dispatch((state, getState) => {
  //           const list = getState().generalInfo.SchedulesList.filter(
  //             (doc) => doc.id !== removedDoc.id
  //           );
  //           dispatch(UpdatSchedulesList(list));
  //         });
  //       }
  //     );

  //     // 🧹 Cleanup once
  //     return () => {
  //       console.log("🧹 Stopped listening to schedules");
  //       unsubscribeAdded();
  //       unsubscribeModified();
  //       unsubscribeRemoved();
  //     };
  //   }, [FirstGet, CurrentSem, SchedulesCollections.id, dispatch]);
  useEffect(() => {
    if (SchedulesList.length === 0) {
      GetAllTheSchedulesChunks(CurrentSem).then((res) => {
        console.log(res);
        if (res?.length > 0) {
          console.log(res);
          res = HandleSchedChunks(res);
          console.log(res);
          console.log(res.length);
          dispatch(UpdatSchedulesList(res));
        }
      });
    }
  }, [SchedulesList.length, dispatch, CurrentSem]);

  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      SchedsChunksCollection.id,
      (docs) => {
        console.log("first");
        const handledData = HandleSchedChunks(docs);
        dispatch(UpdatSchedulesList(handledData));
      }
    );

    return () => {
      unsubscribe && unsubscribe();
    };
  }, [dispatch]);
  //-------------------------------------
  const RattarpageChunksList = useSelector(
    (state) => state.generalInfo.RattarpageChunksList
  );
  useEffect(() => {
    if (RattarpageChunksList.length === 0) {
      GetAllRattExams(CurrentSem).then((res) => {
        console.log(res);
        if (res?.length > 0) {
          console.log(res);
          res = HandleSchedChunks(res);
          console.log(res);
          console.log(res.length);
          dispatch(UpdatRattarpageChunksList(res));
        }
      });
    }
  }, [RattarpageChunksList.length, dispatch, CurrentSem]);

  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      RattarpageChunksCollection.id,
      (docs) => {
        console.log("first");
        const handledData = HandleSchedChunks(docs);
        dispatch(UpdatRattarpageChunksList(handledData));
      }
    );

    return () => {
      unsubscribe && unsubscribe();
    };
  }, [dispatch]);
  //-------------------------

  const todayDate = useMemo(() => formatDate(new Date()), []);
  //const todayDate = "2026-01-10";

  // 🔹 Initial load of extra sessions
  useEffect(() => {
    if (ExtraSessionShotCutList.length === 0) {
      GetAllExtraSessionList().then((res) => {
        console.log(res);
        if (res?.length > 0) {
          dispatch(UpdatExtraSessionShotCutList(res));
        }
      });
    }
  }, [ExtraSessionShotCutList.length, dispatch]);

  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      ExtraSessionsListCollection.id,
      (docs) => dispatch(UpdatExtraSessionShotCutList(docs))
    );
    return unsubscribe;
  }, [dispatch]);
  ///--- for exams
  useEffect(() => {
    if (ExamsList.length === 0) {
      GetAllTheSchedulesForExams(CurrentSem).then((res) => {
        console.log(res);
        if (res?.length > 0) {
          dispatch(UpdatExamsList(res));
        }
      });
    }
  }, [ExamsList.length, dispatch, CurrentSem]);
  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      ExamsChunksCollection.id,
      (docs) => dispatch(UpdatExamsList(docs))
    );
    return unsubscribe;
  }, [dispatch]);

  const [ExtraSessionForToday, setExtraSessionForToday] = useState([]);

  useEffect(() => {
    let lsit = ExtraSessionShotCutList.flatMap((ee) => ee.list || []).filter(
      (e) => e.date == todayDate && e.teacherid == CurrentUserInfo.id
    );

    setExtraSessionForToday(lsit);
  }, [ExtraSessionShotCutList]);

  useEffect(() => {
    if (SchedulesList.length === 0 || !CurrentUserInfo?.id) return;

    // // Wait until both schedules and extra sessions are loaded
    // if (ExtraSessionShotCutList.length === 0) return;

    // 🔹 Merge all schedules
    let mergedTables = SchedulesList.flatMap((sched) =>
      (sched.table || []).map((slot) => ({
        ...slot,
        parentId: sched.id,
        grade: sched.grade,
        speciality: sched.speciality,
        section: sched.section,
      }))
    );
    console.log(ExtraSessionShotCutList);

    // 🔹 Add today's extra sessions for current user
    const todayExtraSessions = ExtraSessionShotCutList.flatMap(
      (e) => e.list || []
    )
      .filter(
        (session) =>
          session.date === todayDate && session.teacherid === CurrentUserInfo.id
      )
      .map((session) => ({ ...session, extrasession: true }));
    console.log(todayExtraSessions);
    //--- also add exams for the mix

    let uniqueExams = ExamsList.filter(
      (v, i, a) => a.findIndex((t) => t.index === v.index) === i
    );
    uniqueExams = uniqueExams.flatMap((e) => e.list);
    let mergedTablesForExams = uniqueExams.flatMap((sched) =>
      (sched.table || []).map((slot) => ({
        ...slot,
        id: sched.id,
        grade: sched.grade,
        speciality: sched.speciality,
        section: sched.section,
        examsession: true,
      }))
    );
    mergedTablesForExams = mergedTablesForExams.filter(
      (e) => e.date === todayDate
    );
    mergedTablesForExams = mergedTablesForExams.filter(
      (e) =>
        e.classrooms.filter(
          (ee) =>
            ee.teachers.filter((t) => t.teacherid === CurrentUserInfo.id)
              .length > 0
        ).length > 0
    );
    //--- let ad rattrapage
    let uniqueRat = RattarpageChunksList.filter(
      (v, i, a) => a.findIndex((t) => t.index === v.index) === i
    );
    console.log(uniqueRat);
    console.log(RattarpageChunksList);

    console.log(uniqueRat);
    let mergedtableRatt = uniqueRat.map((slot) => ({
      ...slot,
      id: slot.id,
      rattsession: true,
      rattorextra: slot.rattorextra,
    }));

    mergedtableRatt = mergedtableRatt.filter((e) => e.date === todayDate);
    mergedtableRatt = mergedtableRatt.filter(
      (e) =>
        e.classrooms.filter(
          (ee) =>
            ee.teachers.filter((t) => t.teacherid === CurrentUserInfo.id)
              .length > 0
        ).length > 0
    );
    //-----
    console.log(mergedtableRatt);
    // 🔹 Merge and filter
    mergedTables = [...mergedTables, ...todayExtraSessions].filter(
      (e) => e.teacherid === CurrentUserInfo.id
    );
    //--- if we find an rat exam for current day we will neglect teh sessiona dn extra sessions
    if (mergedtableRatt.length > 0) {
      mergedTables = [...mergedtableRatt];
    }
    //--- if we find an exam for current day we will neglect teh sessiona dn extra sessions
    if (mergedTablesForExams.length > 0) {
      mergedTables = [...mergedTablesForExams];
    }
    //---we gonna endup doing the same for consultations

    console.log(mergedTables);
    // 🔹 Remove duplicates
    mergedTables = getUniqueCoursSlots(mergedTables);
    console.log(mergedTables);

    // 🔹 Update store
    dispatch(UpdatCurrentUserScheduleTable(mergedTables));
  }, [SchedulesList, ExtraSessionShotCutList, CurrentUserInfo?.id, todayDate]);

  const IsThisSessionNow = (time) => {
    if (!time) return false;
    const [startStr, endStr] = time.split("-").map((t) => t.trim());
    const pad = (n) => String(n).padStart(2, "0");
    const [sh, sm] = startStr.split(":").map(pad);
    const [eh, em] = endStr.split(":").map(pad);
    const start = `${sh}:${sm}`;
    const end = `${eh}:${em}`;
    const current = getCurrentTimeString();
    return current >= start && current <= end;
  };
  const today = CurrentDay.toLowerCase();
  console.log(today);
  const todaySessions = CurrentUserScheduleTable.filter(
    (e) => e.day?.toLowerCase() === today
  ).sort((a, b) => a.time.localeCompare(b.time));
  console.log(todaySessions);
  console.log(CurrentUserScheduleTable);
  const currentSession = todaySessions.find((e) =>
    IsThisSessionNow(
      ramadanmode
        ? ChangeToRamadanTimeline(e.time)
        : everydaymodemode
        ? ChangeToEveryDayTimeline(e.time)
        : e.time
    )
  );
  console.log(currentSession);
  const upcomingSession = !currentSession
    ? todaySessions.find(
        (e) => getCurrentTimeString() < e.time.split("-")[0].trim()
      )
    : null;

  const renderSession = (session, label) => (
    <div className=" ">
      <h2 className="text-xl text-right font-bold text-gray-700 mb-6 border-b pb-2 border-gray-300">
        {label}
      </h2>
      <SessionHolderForList session={session} />
    </div>
  );

  //-------- check todays sessions
  const TodaysTeacherSessions = useSelector(
    (state) => state.generalInfo.TodaysTeacherSessions
  );

  useEffect(() => {
    let unsubscribe;

    if (CurrentUserInfo.id != "") {
      unsubscribe = listenToTeacherTodaySessions(CurrentUserInfo.id, (res) => {
        dispatch(UpdatLoading(true));
        dispatch(UpdatTodaysTeacherSessions(res));
        setTimeout(() => {
          dispatch(UpdatLoading(false));
        }, 1500);
      });
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [CurrentUserInfo.id]);
  console.log(CurrentslotExams[0]);
  console.log(getCurrentTimeSlotExam());
  useEffect(() => {
    let unsubscribe;
    //---we need current timeslot

    if (CurrentUserInfo.id != "") {
      unsubscribe = listenToTeacherTodaySessionsForExams(
        getCurrentTimeSlotExam(),
        (res) => {
          console.log(res);
          dispatch(UpdatLoading(true));
          // dispatch(UpdatTodaysTeacherSessions(res));
          setCurrentslotExams(res);
          setTimeout(() => {
            dispatch(UpdatLoading(false));
          }, 1500);
        }
      );
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [dispatch]);

  useEffect(() => {
    let unsubscribe;
    //---we need current timeslot

    if (CurrentUserInfo.id != "") {
      unsubscribe = listenToTeacherTodaySessionsForExamsRatt(
        getCurrentTimeSlotExam(),
        (res) => {
          console.log(res);
          dispatch(UpdatLoading(true));
          // dispatch(UpdatTodaysTeacherSessions(res));
          setCurrentslotExams(res);
          setTimeout(() => {
            dispatch(UpdatLoading(false));
          }, 1500);
        }
      );
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [dispatch]);

  useEffect(() => {
    if (TodaysTeacherSessions.length > 0) {
      let isitfortoday =
        TodaysTeacherSessions.filter((e) => e.creationDate != gettheactdate())
          .length > 0;
      if (!isitfortoday) {
        dispatch(UpdatTodaysTeacherSessions([]));
      }
    }
  }, [TodaysTeacherSessions]);
  //---we nee to lsiten for exams sessions

  // useEffect(() => {
  //   if (CurrentUserInfo.id != "" && TodaysTeacherSessions.length == 0) {
  //     GetTeacherTodaySessions(CurrentUserInfo.id).then((res) => {
  //       dispatch(UpdatTodaysTeacherSessions(res));
  //     });
  //   }
  // }, [CurrentUserInfo.id, TodaysTeacherSessions]);

  function AlreadyStartedTheSession() {
    //---------------------
    let res = false;
    let finalfound = undefined;
    //---- look for the session
    let find = TodaysTeacherSessions.find((e) => e.time == currentSession.time);

    //---we have to filter to get the exact exam for the teacher
    console.log(CurrentslotExams);
    let findexam = CurrentslotExams.find(
      (e) =>
        e.time == currentSession.time &&
        e.classrooms
          .flatMap((aa) => aa.teachers)
          .filter((eee) => eee.teacherid == CurrentUserInfo.id).length > 0
    );
    finalfound = findexam ? findexam : find;
    console.log(finalfound);
    return finalfound;
  }

  //--------------------------------
  const [ManualOrScan, setManualOrScan] = useState("manual");

  //--- show display name to user

  const Classes = useSelector((state) => state.generalInfo.Classes);
  const mergedClasses = (Classes || []).flatMap((obj) =>
    (obj.list || []).map((className) => ({ ...className, id: obj.id }))
  );
  console.log(Classes);
  useEffect(() => {
    if (Classes.length === 0) {
      loadClasses();
    }
  }, []);
  const loadClasses = async () => {
    const res = await GetAllClasses();
    if (res) dispatch(UpdatClasses(res));
  };

  const findclassname = (id, actname) =>
    mergedClasses.find((e) => e.id === id && e.actualName === actname);
  console.log(currentSession);
  const classInfo = currentSession
    ? currentSession.examsession || currentSession.rattorextra
      ? findclassname(
          currentSession
            ? currentSession.classrooms.find((ee) =>
                ee.teachers.find((t) => t.teacherid == CurrentUserInfo.id)
              )?.classdocid
            : "",
          currentSession
            ? currentSession.classrooms.find((ee) =>
                ee.teachers.find((t) => t.teacherid == CurrentUserInfo.id)
              )?.classroom
            : ""
        )
      : findclassname(
          currentSession ? currentSession.classdocid : "",
          currentSession ? currentSession.classroom : ""
        )
    : "";

  //---- we need to add location detection here
  const [isAllowed, setIsAllowed] = useState(true);
  const [distance, setdistance] = useState(1000);

  const handleResult = (allowed) => {
    console.log("✅ Location allowed:", allowed);
    setIsAllowed(allowed);
  };

  const [Showing, setShowing] = useState(0);
  const RegisterTeacherAsPr = async (dddd) => {
    console.log(dddd);

    dispatch(UpdatLoading(true));

    let classromms = dddd.classrooms.map((e) => {
      return {
        ...e,
        teachers: e.teachers.map((t) =>
          t.teacherid == CurrentUserInfo.id ? { ...t, present: true } : t
        ),
      };
    });
    console.log(classromms);
    const docRef = doc(db, SessionsCollections.id, dddd.id);
    await updateDoc(docRef, { classrooms: classromms });

    setTimeout(() => {
      dispatch(UpdatLoading(false));
    }, 500);
  };

  function returnneededclassroom() {
    if (currentSession) {
      if (currentSession.examsession || currentSession.rattorextra) {
        console.log(currentSession.classrooms);
        let classroomfound = currentSession.classrooms.find((e) =>
          e.teachers.find((ee) => ee.teacherid == CurrentUserInfo.id)
        );
        console.log("hello");
        console.log(classroomfound);
        if (classroomfound) {
          console.log(classroomfound);
          return classroomfound.classroom.replaceAll(" ", "");
        } else {
          return undefined;
        }
      } else {
        console.log(currentSession.classroom);
        return currentSession.classroom.replaceAll(" ", "");
      }
    } else {
      return undefined;
    }
  }

  function isteacherpresexam() {
    console.log(
      AlreadyStartedTheSession().classrooms.flatMap((e) => e.teachers)
    );
    return AlreadyStartedTheSession()
      .classrooms.flatMap((e) => e.teachers)
      .find((e) => e.teacherid == CurrentUserInfo.id)?.present;
  }

  return (
    <div
      className=" relative  w-screen h-screen overflow-auto hide-scrollbar   "
      dir="rtl"
    >
      {/* DistanceChecker only runs when not allowed */}
      {!isAllowed && (
        <DistanceCalculator
          setdistance={(v) => setdistance(v)}
          onResult={handleResult}
        />
      )}

      {isAllowed && (
        <>
          {Loading && (
            <div className="fixed z-[100] w-full h-full">
              <Laoding />
            </div>
          )}
          {CurrentUserInfo.id !== "" ? (
            <div className="w-full space-y-4 p-4">
              <button
                className="mb-4 bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded text-sm"
                onClick={() => navigate("/teacher/" + CurrentUserInfo.id)}
              >
                الرجوع إلى الصفحة الرئيسية
              </button>

              {todaySessions.length > 0 ? (
                <>
                  {currentSession ? (
                    <div className="space-y-6">
                      {/* Current session info */}

                      {/* Room check */}
                      {returnneededclassroom() !== string ? (
                        <div className="w-full">
                          {/* Offline - wrong classroom */}
                          {!currentSession.online && (
                            <div className="bg-red-50 border border-red-200 p-5 rounded-xl shadow-sm text-right space-y-2">
                              {renderSession(currentSession, "الحصة الحالية")}
                              <div className="flex items-center gap-2 text-red-700">
                                <svg
                                  className="w-5 h-5 flex-shrink-0"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v2m0 4h.01M12 5.5a6.5 6.5 0 106.5 6.5A6.5 6.5 0 0012 5.5z"
                                  />
                                </svg>
                                <p className="font-semibold">
                                  أنت حالياً في القاعة غير الصحيحة.
                                </p>
                              </div>

                              <p className="text-sm text-red-600 leading-relaxed">
                                الرجاء التوجه إلى:
                                {!(
                                  currentSession.examsession ||
                                  currentSession.rattorextra
                                ) && (
                                  <strong className="mx-1">
                                    {classInfo ? (
                                      <span className="italic">
                                        {classInfo.Displayname ===
                                        classInfo.actualName
                                          ? classInfo.Displayname
                                          : `${classInfo.Displayname}`}
                                      </span>
                                    ) : (
                                      <span className="italic">----</span>
                                    )}
                                  </strong>
                                )}
                                {(currentSession.examsession ||
                                  currentSession.rattorextra) && (
                                  <strong className="mx-1">
                                    {classInfo ? (
                                      <span className="italic">
                                        {classInfo.Displayname ===
                                        classInfo.actualName
                                          ? classInfo.Displayname
                                          : `${classInfo.Displayname}`}
                                      </span>
                                    ) : (
                                      <span className="italic">----</span>
                                    )}
                                  </strong>
                                )}
                              </p>
                            </div>
                          )}

                          {/* Online session */}
                          {currentSession.online && (
                            <div className="bg-red-50 border border-red-200 p-5 rounded-xl shadow-sm text-right space-y-3">
                              {renderSession(currentSession, "الحصة الحالية")}
                              <div className="flex items-start gap-3">
                                <svg
                                  className="w-5 h-5 text-red-600 mt-1 flex-shrink-0"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v2m0 4h.01M12 5.5a6.5 6.5 0 106.5 6.5A6.5 6.5 0 0012 5.5z"
                                  />
                                </svg>
                                <p className="text-sm text-red-700 leading-relaxed">
                                  لديك حصة افتراضية حالياً. الرجاء إنشاء لقاء
                                  افتراضي وتوفير رابط صالح ثم بدء الحصة.
                                </p>
                              </div>

                              <div className="flex justify-end">
                                <button
                                  onClick={() =>
                                    navigate("/teacher/" + CurrentUserInfo.id)
                                  }
                                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm transition"
                                >
                                  الرجوع إلى الصفحة الرئيسية
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Correct classroom */
                        <div className="bg-green-50 border border-green-200 p-5 rounded-xl shadow-sm text-right space-y-4 text-green-900">
                          {/* ✅ Session content */}
                          {AlreadyStartedTheSession() ? (
                            <div className="space-y-4">
                              {/* ✅ View toggle buttons */}

                              {currentSession.linkedsession && (
                                <div>
                                  <p>
                                    الرجاء تسجيل الحضور لكل تخصص معني بالحصة
                                    الموحدة{" "}
                                  </p>
                                </div>
                              )}
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setShowing(0)}
                                  className={`px-4 py-2 rounded-lg text-sm transition ${
                                    Showing === 0
                                      ? "bg-blue-600 text-white"
                                      : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                  }`}
                                >
                                  معلومات الحصة
                                </button>

                                <button
                                  onClick={() => setShowing(1)}
                                  className={`px-4 py-2 rounded-lg text-sm transition ${
                                    Showing === 1
                                      ? "bg-green-600 text-white"
                                      : "bg-green-100 text-green-700 hover:bg-green-200"
                                  }`}
                                >
                                  الحضور
                                </button>
                              </div>
                              {/* 🔹 Show session info */}
                              {Showing === 0 && (
                                <div className="space-y-4">
                                  <p className="font-semibold">
                                    الحصة جارية حالياً.
                                  </p>

                                  {(AlreadyStartedTheSession().examsession ||
                                    AlreadyStartedTheSession().rattsession) && (
                                    <div>
                                      {isteacherpresexam() ? (
                                        <p>تم تسجيل حضورك</p>
                                      ) : (
                                        <p>
                                          <p>
                                            لم يتم تسجيل حضورك الرجاء الضغط على
                                            الزر التالي لتسجيل حضورك
                                          </p>
                                          <button
                                            onClick={() =>
                                              RegisterTeacherAsPr(
                                                AlreadyStartedTheSession()
                                              )
                                            }
                                            className="bg-green-100 hover:bg-green-200 text-white-700 px-4 py-2 text-lg rounded-lg border-white border-2 transition"
                                          >
                                            تسجيل الحضور
                                          </button>
                                        </p>
                                      )}
                                    </div>
                                  )}
                                  {renderSession(
                                    currentSession,
                                    "الحصة الحالية"
                                  )}
                                </div>
                              )}

                              {/* 🔹 Show attendance tools */}
                              {Showing === 1 && (
                                <div className="space-y-4">
                                  <button
                                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition"
                                    onClick={() =>
                                      setManualOrScan(
                                        ManualOrScan === "manual"
                                          ? "scan"
                                          : "manual"
                                      )
                                    }
                                  >
                                    التحويل إلى{" "}
                                    {ManualOrScan === "manual"
                                      ? "المسح"
                                      : "الإدخال اليدوي"}
                                  </button>

                                  {ManualOrScan === "manual" ? (
                                    <ManualAttTaking
                                      currentSession={currentSession}
                                    />
                                  ) : (
                                    <QrAttTaking
                                      currentSession={currentSession}
                                    />
                                  )}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-5 h-5 text-green-700"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                                <p className="font-semibold">
                                  أنت في القاعة الصحيحة.
                                </p>
                              </div>

                              {/* ✅ Classroom name */}
                              <strong>
                                {classInfo ? (
                                  <span className="italic">
                                    {classInfo.Displayname ===
                                    classInfo.actualName
                                      ? classInfo.Displayname
                                      : classInfo.Displayname}
                                  </span>
                                ) : (
                                  <span className="italic">----</span>
                                )}
                              </strong>
                              <StartSession2
                                distance={distance}
                                allowed={isAllowed}
                                currentSession={currentSession}
                              />
                              {renderSession(currentSession, "الحصة الحالية")}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : upcomingSession ? (
                    <div className="bg-yellow-50 border border-yellow-200 p-5 rounded-xl shadow-sm text-right space-y-2">
                      {renderSession(upcomingSession, "الحصة القادمة")}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-right">
                      لا توجد حصص قادمة اليوم.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-gray-500 text-right">لا توجد حصص اليوم.</p>
              )}
            </div>
          ) : (
            <div className="text-gray-500 text-right p-4">جاري التحميل...</div>
          )}
        </>
      )}
    </div>
  );
}

export default ScanQr3;
