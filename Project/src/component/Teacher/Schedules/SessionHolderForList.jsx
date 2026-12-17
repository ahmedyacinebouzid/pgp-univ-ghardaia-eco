import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatClasses,
  UpdatLoading,
} from "../../../context/slices/generalinfoSlice";
import { GetAllClasses } from "../../../utils/DataBaseInter";
import { getArabicDayName } from "../../../utils/Informations";
import { FiLink } from "react-icons/fi";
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
      dir="rtl"
      style={{ border: "2px solid " + Design.primaryColor }}
      className="flex flex-col gap-1 text-sm text-right p-3 bg-white rounded-xl shadow-md mb-4"
    >
      {session.extrasession && (
        <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
          حصة تعويضية
        </span>
      )}
      {session.splitsession && (
        <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
          حصة تفويج
        </span>
      )}
      {session.linkedsession && (
        <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
          حصة موحدة
        </span>
      )}
      {session.examsession && (
        <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
          حراسة اختبار
        </span>
      )}
      {session.rattsession && (
        <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
          {session.rattorextra == "Rattrapage" && <p>حراسة اختبار استدراكي</p>}
          {session.rattorextra == "ExtraExams" && <p>حراسة اختبار تعويضي</p>}
        </span>
      )}

      <span className="font-bold text-indigo-700">
        اليوم: {getArabicDayName(session.day)}
      </span>
      <span className="font-semibold text-gray-800">الوقت: {session.time}</span>

      {!session.rattsession && (
        <span className="font-semibold text-gray-900">
          المستوى: {session.grade}
        </span>
      )}
      {!session.rattsession && (
        <span className="font-semibold text-gray-900">
          التخصص: {session.speciality}
        </span>
      )}
      {!session.examsession &&
        !session.rattsession &&
        session.type != "COURS" &&
        !session.linkedsession && (
          <span className="font-semibold text-gray-900">
            الفوج: {session.section}
          </span>
        )}
      {session.splitsession && (
        <span className="italic  font-medium">
          {" "}
          الفوج الفرعي : {session.sousgrp}
        </span>
      )}
      {session.linkedsession && (
        <div className="text-right  ">
          {session.gradeSpecList.map((e) => {
            return (
              <div>
                <p>
                  <FiLink />
                </p>
                <p>{e.grade}</p>
                <p>{e.speciality}</p>
              </div>
            );
          })}
        </div>
      )}
      {!session.rattsession && (
        <span className="font-semibold text-gray-900">
          المادة: {session.subjectname}
        </span>
      )}
      {!session.examsession && !session.rattsession && (
        <div>
          <span className="italic text-gray-500">النوع</span>
          <span className="italic text-gray-500">{session.type}</span>
        </div>
      )}
      {(session.examsession || session.rattsession) && (
        <div>
          {session.classrooms.map((c) => (
            <div key={c.classdocid + c.classroom} className="mb-1">
              <div className="w-full border-t-2  "></div>
              <span className="italic">
                {findclassname(c.classdocid, c.classroom)?.Displayname ||
                  c.classroom}
              </span>
              <div className="w-full border-t-2  "></div>

              <div className="ml-2">
                {c.teachers && c.teachers.length > 0 ? (
                  c.teachers.map((t) => (
                    <p key={t.teacherid} className="text-sm">
                      {t.teacher}
                    </p>
                  ))
                ) : (
                  <p className="text-red-400 text-sm italic">
                    لم يتم تحديد المعلمين
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {session.online && (
        <span className="italic  font-medium">حصة افتراضية</span>
      )}

      {!session.online && !session.examsession && !session.rattsession && (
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
