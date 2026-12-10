/* Sina Language Academy - placement test settings.
   Edit this file only. app.js reads it and does the rest.

   contactRequired : which contact the student must give before starting.
                     "phone" = phone required, email optional  (current)
                     "email" = email required, phone optional
                     "both"  = both required
   gates           : how many of that level's 6 questions a taker must get
                     right to pass it. A level is only given when every level
                     below it also passed.
   ageRequired     : true = the age field must be filled.
   ageMin/ageMax   : accepted age range.
   endpoint/fields : where finished attempts are saved (a Google Form owned by
                     the academy). Do not change these unless the form changes.
*/
window.PLACEMENT = {
  contactRequired: "phone",
  ageRequired: true,
  ageMin: 6,
  ageMax: 99,
  // Placement rule: a level is given only when that level and every level
  // below it reach their gate. Change these numbers to move the bar.
  gates: { A1: 4, A2: 4, B1: 4, B2: 5, C1: 5, C2: 5 },
  // Google grading service (Apps Script web app). Questions and answers stay
  // on the service; this page only receives the question text.
  api: "https://script.google.com/macros/s/AKfycbwgqQaF1VpIaQ-Ej6-QrJ_wmAvfsH_earyd8jE9XDUFEKxu8mMRE1DszFF9KtJ2NjU5ng/exec",
  endpoint: "https://docs.google.com/forms/d/e/1FAIpQLSe7oqOVFBd40ymJiS-6DM_xqmEg-8NPQbVdPRwyQrPArzqwQA/formResponse",
  fields: {
    name: "entry.1007210118",
    age: "entry.1648758574",
    email: "entry.201174570",
    phone: "entry.60012137",
    score: "entry.1970624950",
    level: "entry.1164602765",
    status: "entry.1909510720"
  }
};
