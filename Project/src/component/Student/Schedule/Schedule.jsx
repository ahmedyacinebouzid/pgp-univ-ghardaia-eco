import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatCurrentStudentSchedule,
  UpdatExtraSessionShotCutList,
} from "../../../context/slices/generalinfoSlice";
import { listenToCollectionChanges } from "../../../firbase-config";
import {
  GetAllExtraSessionList,
  GetTheScheduleForStd,
} from "../../../utils/DataBaseInter";
import { ExtraSessionsListCollection } from "../../../utils/FireBaseFuncs";
import { formatDate } from "../../../utils/Informations";
import ScheduleTable from "./ScheduleTable";

function Schedule() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const CurrentStudentSchedule = useSelector(
    (state) => state.generalInfo.CurrentStudentSchedule
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  useEffect(() => {
    if (CurrentStudentSchedule.id == "") {
      GetTheScheduleForStd(
        CurrentUserInfo.grade,
        CurrentUserInfo.speciality,
        CurrentUserInfo.section,
        CurrentSem
      ).then((res) => {
        if (res) {
          console.log(res);
          dispatch(UpdatCurrentStudentSchedule(res));
        }
      });
    }
  }, []);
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
  return (
    <div>
      {CurrentStudentSchedule.id != "" && (
        <ScheduleTable schedule={CurrentStudentSchedule.table} />
      )}
    </div>
  );
}

export default Schedule;
