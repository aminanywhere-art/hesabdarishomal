import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian.js";
import persian_fa from "react-date-object/locales/persian_fa.js";
console.log(new DateObject({ calendar: persian, locale: persian_fa }).format("YYYY/MM/DD"));
