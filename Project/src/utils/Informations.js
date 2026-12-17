import dayjs from "dayjs";

export const algeriaStates = [
  "Adrar",
  "Chlef",
  "Laghouat",
  "Oum El Bouaghi",
  "Batna",
  "Béjaïa",
  "Biskra",
  "Béchar",
  "Blida",
  "Bouira",
  "Tamanrasset",
  "Tébessa",
  "Tlemcen",
  "Tiaret",
  "Tizi Ouzou",
  "Algiers",
  "Djelfa",
  "Jijel",
  "Sétif",
  "Saïda",
  "Skikda",
  "Sidi Bel Abbès",
  "Annaba",
  "Guelma",
  "Constantine",
  "Médéa",
  "Mostaganem",
  "M'Sila",
  "Mascara",
  "Ouargla",
  "Oran",
  "El Bayadh",
  "Illizi",
  "Bordj Bou Arréridj",
  "Boumerdès",
  "El Tarf",
  "Tindouf",
  "Tissemsilt",
  "El Oued",
  "Khenchela",
  "Souk Ahras",
  "Tipaza",
  "Mila",
  "Aïn Defla",
  "Naâma",
  "Aïn Témouchent",
  "Ghardaïa",
  "Relizane",
  "Timimoun",
  "Bordj Badji Mokhtar",
  "Ouled Djellal",
  "Béni Abbès",
  "In Salah",
  "In Guezzam",
  "Touggourt",
  "Djanet",
  "El M'Ghair",
  "El Meniaa",
];
export const arabicRegex = /^[\u0600-\u06FF\s]+$/;
import {
  FaHeartbeat,
  FaBrain,
  FaBaby,
  FaUserMd,
  FaRibbon,
  FaEye,
  FaBone,
  FaFemale,
  FaToilet,
  FaStethoscope,
  FaBalanceScale,
  FaHandHoldingMedical,
  FaLungs,
  FaTint,
  FaVial,
  FaShieldAlt,
  FaFlask,
  FaXRay,
  FaAssistiveListeningSystems,
} from "react-icons/fa";

export function ReturnImage(infouser, CurrentUserInfo) {
  let result = "";
  if (infouser.photo == "") {
    result =
      "https://i.pinimg.com/474x/17/57/1c/17571cdf635b8156272109eaa9cb5900.jpg";
  } else {
    result = infouser.photo;
  }

  return result;
}

let maleDctImgs = [
  "https://img.freepik.com/premium-photo/healthcare-medical-staff-concept-portrait-smiling-male-doctor-posing-with-folded-arms-grey-studio-background-free-space-professional-general-practitioner_396607-88818.jpg",
];

let femaleDctImgs = [
  "https://i.pinimg.com/736x/45/0c/c7/450cc7cde15d8c90128ea11cb3e3d474.jpg",
];

let userMaleImg = [];
export function HandleDefaultImage(gender, type, val) {
  let res = "";

  if (val == "default" || val == undefined) {
    if (type == "spec") {
      if (gender == "M" || gender == undefined) {
        res = maleDctImgs[0];
      } else {
        res = femaleDctImgs[0];
      }
    }
    if (type == "user" || type == "sec") {
      res =
        "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-social-media-user-image-gray-blank-silhouette-vector-illustration-305503988.jpg";
    }
  } else {
    res = val;
  }
  console.log(res);
  return res;
}

export const daysOfWeek = [
  { day: "Sunday", number: 0 },
  { day: "Monday", number: 1 },
  { day: "Tuesday", number: 2 },
  { day: "Wednesday", number: 3 },
  { day: "Thursday", number: 4 },
  { day: "Friday", number: 5 },
  { day: "Saturday", number: 6 },
];

export function CalculateAge(db) {
  const today = dayjs(); // Get today's date
  const birth = dayjs(db); // Convert the birthdate to a dayjs object
  const age = today.diff(birth, "year"); // Calculate the difference in years
  return age;
}
export function gettext(tag) {
  // Get all p, h1, and button elements
  const pTags = document.querySelectorAll(tag);

  const textArray = [];

  // Collect text from p elements
  pTags.forEach((tag) => {
    textArray.push(tag.textContent);
  });

  return textArray;
}

export function invertColor(hex) {
  hex = hex.replace("#", "");
  const r = (255 - parseInt(hex.substring(0, 2), 16))
    .toString(16)
    .padStart(2, "0");
  const g = (255 - parseInt(hex.substring(2, 4), 16))
    .toString(16)
    .padStart(2, "0");
  const b = (255 - parseInt(hex.substring(4, 6), 16))
    .toString(16)
    .padStart(2, "0");
  return `#${r}${g}${b}`;
}

export const algerianCollegeGrades = [
  {
    arabic: "الأولى ليسانس",
    french: "Première année Licence",
    english: "First year Bachelor's",
  },
  {
    arabic: "الثانية ليسانس",
    french: "Deuxième année Licence",
    english: "Second year Bachelor's",
  },
  {
    arabic: "الثالثة ليسانس",
    french: "Troisième année Licence",
    english: "Third year Bachelor's",
  },
  {
    arabic: "الأولى ماستر",
    french: "Première année Master",
    english: "First year Master's",
  },
  {
    arabic: "الثانية ماستر",
    french: "Deuxième année Master",
    english: "Second year Master's",
  },
];

export const genders = [
  {
    arabic: "ذكر",
    french: "Masculin",
    english: "Male",
    val: "M",
  },
  {
    arabic: "أنثى",
    french: "Féminin",
    english: "Female",
    val: "F",
  },
];

export const specialties = [
  {
    arabic: "التخصص 1",
    french: "Spécialité 1",
    english: "Speciality 1",
  },
  {
    arabic: "التخصص 2",
    french: "Spécialité 2",
    english: "Speciality 2",
  },
  {
    arabic: "التخصص 3",
    french: "Spécialité 3",
    english: "Speciality 3",
  },
  {
    arabic: "التخصص 4",
    french: "Spécialité 4",
    english: "Speciality 4",
  },
  {
    arabic: "التخصص 5",
    french: "Spécialité 5",
    english: "Speciality 5",
  },
];
export const SpcesColorsImages = [
  {
    color: "",
    image:
      "https://www.shutterstock.com/shutterstock/videos/3597424391/thumb/1.jpg?ip=x480",
  },

  {
    color: "",
    image:
      "https://www.shutterstock.com/shutterstock/videos/3486373239/thumb/1.jpg?ip=x480",
  },

  {
    color: "",
    image:
      "https://www.verywellmind.com/thmb/sn_Ypcs2RaD7tdTDJMTfdwbE4Sg=/400x250/filters:no_upscale():max_bytes(150000):strip_icc()/students-taking-notes-in-adult-education-classroom-595349131-571a8e783df78c56403eecd1.jpg",
  },

  {
    color: "",
    image:
      "https://www.shutterstock.com/shutterstock/videos/1110163495/thumb/1.jpg?ip=x480",
  },

  {
    color: "",
    image:
      "https://www.shutterstock.com/shutterstock/videos/3409639381/thumb/1.jpg?ip=x480",
  },

  {
    color: "",
    image:
      "https://www.shutterstock.com/shutterstock/videos/1108532523/thumb/1.jpg?ip=x480",
  },

  {
    color: "",
    image:
      "https://www.shutterstock.com/shutterstock/videos/3549373121/thumb/1.jpg?ip=x480",
  },
];

export const Classes = [
  "class 1",
  "class 2",
  "class 3",
  "class 4",
  "class 5",
  "class 6",
  "class 7",
  "class 8",
];
export const timeSlots = [
  "08:00 - 09:30",
  "09:30 - 11:00",
  "11:00 - 12:30",
  "12:30 - 14:00",
  "14:00 - 15:30",
  "15:30 - 17:00",
];
export const ramadanmode = false;
export const everydaymodemode = true;
export const RamadantimeSlots = [
  "08:30 - 09:40",
  "09:40 - 10:50",
  "10:50 - 12:00",
  "12:00 - 13:10",
  "13:10 - 14:20",
  "14:20 - 15:30",
];
export const EveryDayTimeSlots = [
  "08:00 - 09:30",
  "09:30 - 11:00",
  "11:00 - 12:30",
  "12:30 - 14:00",
  "14:00 - 15:30",
  "15:30 - 17:00",
];
export function ChangeToRamadanTimeline(time) {
  const index = timeSlots.indexOf(time);

  if (index === -1) return null; // time not found

  return RamadantimeSlots[index] || null;
}
export function ChangeToEveryDayTimeline(time) {
  const index = timeSlots.indexOf(time);

  if (index === -1) return null; // time not found

  return EveryDayTimeSlots[index] || null;
}
export const ExamtimeSlots = [
  "08:00 - 10:00",
  "10:30 - 12:30",
  "13:00 - 15:00",
  "15:30 - 17:30",
];

export const days = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
];

export const generateInitialSchedule = () => {
  let schedule = [];

  days.forEach((day) => {
    timeSlots.forEach((time) => {
      schedule.push({
        day,
        time,
        subject: "",
        group: "",
        teacher: "",
        type: "", // course | td | tp
      });
    });
  });

  return schedule;
};
//export const CurrentDay = "Wednesday";
// new Date()
//   .toLocaleDateString("en-US", { weekday: "long" })
//   .toLowerCase();

//export const CurrentDay = "Saturday";

export const CurrentDay = new Date()
  .toLocaleDateString("en-US", { weekday: "long" })
  .toLowerCase();

export const getCurrentTimeString = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  let res = `${hours}:${minutes}`;
  // res = "08:45";
  return res;
};

export function getArabicDayName(day) {
  const englishToArabicDays = {
    saturday: "السبت",
    sunday: "الأحد",
    monday: "الإثنين",
    tuesday: "الثلاثاء",
    wednesday: "الأربعاء",
    thursday: "الخميس",
  };

  return englishToArabicDays[day.toLowerCase()] || "يوم غير معروف";
}

export function NotEmptySession(session) {
  if (!session) return false;

  const requiredFields = [
    "group",
    "time",
    "type",
    "teacher",
    "class",
    "day",
    "subject",
  ];

  return requiredFields.every((key) => {
    const value = session[key];
    if (typeof value === "string") return value.trim() !== "";
    return value !== undefined && value !== null;
  });
}
export const getUniqueSlotsForTeacher = (list) => {
  const seen = new Set();
  return list.filter((slot) => {
    const key = `${slot.day}-${slot.time}`;
    if (seen.has(key)) {
      return false; // already exists
    }
    seen.add(key);
    return true; // keep it
  });
};
export function getUniqueCoursSlots(slots) {
  const seen = new Set();
  const unique = [];

  for (let slot of slots) {
    // Only check for COURS type
    if (slot.type === "COURS") {
      let key = `${slot.grade}-${slot.speciality}-${slot.classroom}-${slot.subjectid}-${slot.day}-${slot.time}`;

      if (!seen.has(key)) {
        seen.add(key);
        unique.push(slot);
      }
    } else {
      // If it's not COURS, keep it as is
      unique.push(slot);
    }
  }

  return unique;
}

export const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;

  //let fakedate = "2025-11-24";
  // return fakedate;
};

export const getCurrentTimeSlot = () => {
  const currentTimeStr = getCurrentTimeString(); // e.g., "08:45"
  const [currentH, currentM] = currentTimeStr.split(":").map(Number);
  const currentMinutes = currentH * 60 + currentM;

  for (const slot of timeSlots) {
    const [start, end] = slot.split(" - ");
    const [startH, startM] = start.split(":").map(Number);
    const [endH, endM] = end.split(":").map(Number);

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) {
      return slot;
    }
  }

  return null; // no slot matches current time
};
export const getCurrentTimeSlotExam = () => {
  const currentTimeStr = getCurrentTimeString(); // e.g., "08:45"
  const [currentH, currentM] = currentTimeStr.split(":").map(Number);
  const currentMinutes = currentH * 60 + currentM;

  for (const slot of ExamtimeSlots) {
    const [start, end] = slot.split(" - ");
    const [startH, startM] = start.split(":").map(Number);
    const [endH, endM] = end.split(":").map(Number);

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) {
      return slot;
    }
  }

  return null; // no slot matches current time
};
export function HandleSchedChunks(lsit) {
  let ress = lsit.filter(
    (v, i, a) => a.findIndex((t) => t.index === v.index) === i
  );
  ress = ress.flatMap((e) => e.list);
  return ress;
}
