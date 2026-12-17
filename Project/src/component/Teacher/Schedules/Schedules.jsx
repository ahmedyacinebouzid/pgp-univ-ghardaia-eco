import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatCurrentUserScheduleTable,
  UpdatExtraSessionShotCutList,
  UpdatSchedulesList,
} from "../../../context/slices/generalinfoSlice";
import {
  GetAllExtraSessionList,
  GetAllTheSchedules,
  GetAllTheSchedulesChunks,
} from "../../../utils/DataBaseInter";
import ScheduleTable from "./ScheduleTable";
import {
  HandleSchedChunks,
  formatDate,
  getUniqueCoursSlots,
} from "../../../utils/Informations";
import {
  listenToAddedDocs,
  listenToCollectionChanges,
  listenToModifiedDocs,
  listenToRemovedDocs,
} from "../../../firbase-config";
import {
  ExtraSessionsListCollection,
  SchedsChunksCollection,
  SchedulesCollections,
} from "../../../utils/FireBaseFuncs";

function Schedules() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const SchedulesList = useSelector((state) => state.generalInfo.SchedulesList);
  const CurrentUserScheduleTable = useSelector(
    (state) => state.generalInfo.CurrentUserScheduleTable
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);
  const [FirstGet, setFirstGet] = useState(false);

  // const getShedules = async () => {
  //   if (!FirstGet) {
  //     if (SchedulesList.length == 0) {
  //       const res = await GetAllTheSchedules(CurrentSem);
  //       if (res) {
  //         dispatch(UpdatSchedulesList(res));
  //         console.log("📥 Initial schedules fetched");
  //         setFirstGet(true);
  //       }
  //     } else {
  //       console.log("📥 Initial schedules fetched already");

  //       setFirstGet(true);
  //     }
  //   }
  // };

  // useEffect(() => {
  //   if (!FirstGet) {
  //     getShedules();
  //     return; // don't attach listeners yet
  //   }

  //   console.log("🔗 Listening to real-time schedule updates...");

  //   // ✅ Added
  //   const unsubscribeAdded = listenToAddedDocs(
  //     SchedulesCollections.id,
  //     (newDoc) => {
  //       if (newDoc.sem !== CurrentSem) return;

  //       dispatch((state, getState) => {
  //         const list = getState().generalInfo.SchedulesList;
  //         const exists = list.some((doc) => doc.id === newDoc.id);
  //         if (!exists) {
  //           console.log("➕ Added:", newDoc.id);
  //           dispatch(UpdatSchedulesList([...list, newDoc]));
  //         }
  //       });
  //     }
  //   );

  //   // ♻️ Modified
  //   const unsubscribeModified = listenToModifiedDocs(
  //     SchedulesCollections.id,
  //     (updatedDoc) => {
  //       if (updatedDoc.sem !== CurrentSem) return;

  //       console.log("♻️ Modified:", updatedDoc.id);
  //       dispatch((state, getState) => {
  //         const list = getState().generalInfo.SchedulesList.map((doc) =>
  //           doc.id === updatedDoc.id ? updatedDoc : doc
  //         );
  //         dispatch(UpdatSchedulesList(list));
  //       });
  //     }
  //   );

  //   // ❌ Removed
  //   const unsubscribeRemoved = listenToRemovedDocs(
  //     SchedulesCollections.id,
  //     (removedDoc) => {
  //       console.log("🗑️ Removed:", removedDoc.id);
  //       dispatch((state, getState) => {
  //         const list = getState().generalInfo.SchedulesList.filter(
  //           (doc) => doc.id !== removedDoc.id
  //         );
  //         dispatch(UpdatSchedulesList(list));
  //       });
  //     }
  //   );

  //   // 🧹 Cleanup once
  //   return () => {
  //     console.log("🧹 Stopped listening to schedules");
  //     unsubscribeAdded();
  //     unsubscribeModified();
  //     unsubscribeRemoved();
  //   };
  // }, [FirstGet, CurrentSem, SchedulesCollections.id, dispatch]);
  //---- new method of using chunks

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
  }, [SchedulesList.length, dispatch]);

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

  //-------------------------
  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );
  console.log(ExtraSessionShotCutList);

  const today = useMemo(() => formatDate(new Date()), []);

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

  useEffect(() => {
    if (SchedulesList.length > 0) {
      if (CurrentUserScheduleTable.length == 0) {
        //------------- create the table for teacher

        let mergedTables = SchedulesList.flatMap((sched) =>
          (sched.table || []).map((slot) => ({
            ...slot,
            parentId: sched.id, // Add parent schedule id
            grade: sched.grade, // Add grade
            speciality: sched.speciality, // Add speciality
            section: sched.section, // Add section
          }))
        );

        mergedTables = mergedTables.filter(
          (e) => e.teacherid == CurrentUserInfo.id
        );

        //--- elimintae teh courses problem because we need only one
        mergedTables = getUniqueCoursSlots(mergedTables);
        dispatch(UpdatCurrentUserScheduleTable(mergedTables));
      }
    }
  }, [SchedulesList]);

  return (
    <div className="w-fll h-full overflow-auto hide-scrollbar p-4 ">
      <ScheduleTable schedule={CurrentUserScheduleTable} />
    </div>
  );
}

export default Schedules;
