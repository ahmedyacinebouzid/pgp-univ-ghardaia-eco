import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { UpdatExamsList } from "../../../context/slices/generalinfoSlice";
import {
  listenToAddedDocs,
  listenToCollectionChanges,
  listenToModifiedDocs,
  listenToRemovedDocs,
} from "../../../firbase-config";
import { GetAllTheSchedulesForExams } from "../../../utils/DataBaseInter";
import { ExamsChunksCollection } from "../../../utils/FireBaseFuncs";
import ExamsSchedTable from "./ExamsSchedTable";

function ExamsSchedule() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const ExamsList = useSelector((state) => state.generalInfo.ExamsList);
  const CurrentUserScheduleTable = useSelector(
    (state) => state.generalInfo.CurrentUserScheduleTable
  );
  const [FirstGet, setFirstGet] = useState(false);

  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  useEffect(() => {
    if (ExamsList.length === 0) {
      GetAllTheSchedulesForExams(CurrentSem).then((res) => {
        console.log(res);
        if (res?.length > 0) {
          dispatch(UpdatExamsList(res));
        }
      });
    }
  }, [ExamsList.length, dispatch]);
  // 🔹 Real-time listener for updates
  useEffect(() => {
    const unsubscribe = listenToCollectionChanges(
      ExamsChunksCollection.id,
      (docs) => dispatch(UpdatExamsList(docs))
    );
    return unsubscribe;
  }, [dispatch]);
  //-------------------------

  const [TeacherExamsTable, setTeacherExamsTable] = useState([]);
  useEffect(() => {
    if (ExamsList.length > 0) {
      // 🧹 Step 1: remove duplicated indexes
      console.log(ExamsList.length);
      let uniqueExams = ExamsList.filter(
        (v, i, a) => a.findIndex((t) => t.index === v.index) === i
      );
      uniqueExams = uniqueExams.flatMap((e) => e.list);
      console.log(ExamsList);
      // 🧩 Step 2: flatten table data
      let mergedTables = uniqueExams.flatMap((sched) =>
        (sched.table || []).map((slot) => ({
          ...slot,
          parentId: sched.id,
          grade: sched.grade,
          speciality: sched.speciality,
          section: sched.section,
        }))
      );
      console.log(mergedTables);
      // 🎯 Step 3: filter by teacher id
      mergedTables = mergedTables.filter((e) =>
        e.classrooms.find(
          (ee) =>
            ee.teachers.filter((t) => t.teacherid === CurrentUserInfo.id)
              .length > 0
        )
      );
      console.log(mergedTables);
      // ✅ Step 4: update state
      setTeacherExamsTable(mergedTables);
    }
  }, [ExamsList]);

  return (
    <div className="w-fll h-full overflow-auto hide-scrollbar p-4 ">
      {TeacherExamsTable.length > 0 ? (
        <ExamsSchedTable schedule={TeacherExamsTable} />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center">
          <div className="flex items-center justify-center h-full text-gray-500 text-lg font-semibold">
            توقيت الاختبارات غير جاهز حاليا
          </div>
        </div>
      )}
    </div>
  );
}

export default ExamsSchedule;
