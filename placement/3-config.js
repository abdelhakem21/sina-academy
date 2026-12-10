/* Sina Language Academy - placement test settings.
   Edit this file only. app.js reads it and does the rest.

   contactRequired : which contact the student must give before starting.
                     "phone" = phone required, email optional  (current)
                     "email" = email required, phone optional
                     "both"  = both required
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
