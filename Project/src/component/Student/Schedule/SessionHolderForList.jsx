import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatClasses,
  UpdatLoading,
} from "../../../context/slices/generalinfoSlice";
import { GetAllClasses } from "../../../utils/DataBaseInter";
import { getArabicDayName } from "../../../utils/Informations";
function SessionHolderForList({ session }) {
  const dispatch = useDispatch();

  const Classes = useSelector((state) => state.generalInfo.Classes);
  const mergedClasses = (Classes || []).flatMap((obj) =>
    (obj.list || []).map((className) => ({ ...className, id: obj.id }))
  );
  console.log(Classes);

  const Design = useSelector((state) => state.generalInfo.Design);
  useEffect(() => {
    if (Classes.length === 0) {
      loadClasses();
    }
  }, []);
  const loadClasses = async () => {
    dispatch(UpdatLoading(true));
    const res = await GetAllClasses();
    if (res) dispatch(UpdatClasses(res));
    setTimeout(() => dispatch(UpdatLoading(false)), 1500);
  };

  const findclassname = (id, actname) =>
    mergedClasses.find((e) => e.id === id && e.actualName === actname);
  const classInfo = findclassname(session.classdocid, session.classroom);

  return (
    <div
      style={{ border: "2px solid " + Design.primaryColor }}
      className="flex flex-col gap-1 text-sm text-right p-3 bg-white rounded-xl shadow-md mb-4"
    >
      {session.extrasession && (
        <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
          حصة تعويضية
        </span>
      )}
      <span className="font-bold text-indigo-700">
        اليوم: {getArabicDayName(session.day)}
      </span>
      <span className="font-semibold text-gray-800">الوقت: {session.time}</span>
      <span className="font-semibold text-gray-900">
        المستوى: {session.grade}
      </span>
      <span className="font-semibold text-gray-900">
        التخصص: {session.speciality}
      </span>
      <span className="font-semibold text-gray-900">
        الفوج: {session.section}
      </span>
      <span className="font-semibold text-gray-900">
        المادة: {session.subjectname}
      </span>
      <span className="italic text-gray-500">النوع: {session.type}</span>

      {session.online && (
        <span className="italic  font-medium">حصة افتراضية</span>
      )}
      {!session.online && (
        <div>
          <div>: القاعة </div>
          {classInfo ? (
            <span className="italic ">
              {" "}
              {classInfo.Displayname === classInfo.actualName
                ? classInfo.Displayname
                : `${classInfo.Displayname}`}
            </span>
          ) : (
            <span className="italic text-red-400"></span>
          )}
        </div>
      )}
    </div>
  );
}

export default SessionHolderForList;
