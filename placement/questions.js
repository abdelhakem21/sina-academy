/* ============================================================
   SINA LANGUAGE ACADEMY — PLACEMENT TEST QUESTIONS
   ------------------------------------------------------------
   Six questions per CEFR band, easiest first. A student places at
   the highest band where they get at least 4 of the 6 right.

   Edit only this file. Do not touch index.html, app.js or exam.css.

   Each question needs:
     band   : "A1" | "A2" | "B1" | "B2" | "C1" | "C2"
     type   : "choice"  (this test uses choice only)
     marks  : 1
     text   : the question the student reads
     options: the four answers
     answer : the position of the correct option (0 = first)
   ============================================================ */
window.EXAM = {
  title: "English Placement Test",
  level: "",
  school: "Sina Language Academy",
  timeNote: "About 15 minutes. Choose one answer for each question. You can go back before you finish.",
  bands: ["A1", "A2", "B1", "B2", "C1", "C2"],
  passPerBand: 4,
  questions: [
    /* ---- A1 ---- */
    { band: "A1", type: "choice", marks: 1, text: "She ___ a teacher.", options: ["am", "is", "are", "be"], answer: 1 },
    { band: "A1", type: "choice", marks: 1, text: "I have two ___.", options: ["brother", "brother's", "brothers", "brothering"], answer: 2 },
    { band: "A1", type: "choice", marks: 1, text: "___ is your name?", options: ["Who", "What", "Where", "When"], answer: 1 },
    { band: "A1", type: "choice", marks: 1, text: "I get up ___ seven o'clock.", options: ["in", "on", "at", "to"], answer: 2 },
    { band: "A1", type: "choice", marks: 1, text: "She is ___ engineer.", options: ["a", "the", "an", "some"], answer: 2 },
    { band: "A1", type: "choice", marks: 1, text: "___ you like tea?", options: ["Are", "Does", "Do", "Is"], answer: 2 },

    /* ---- A2 ---- */
    { band: "A2", type: "choice", marks: 1, text: "Yesterday I ___ to the park.", options: ["go", "went", "gone", "going"], answer: 1 },
    { band: "A2", type: "choice", marks: 1, text: "She is taller ___ her sister.", options: ["then", "than", "as", "that"], answer: 1 },
    { band: "A2", type: "choice", marks: 1, text: "I ___ TV when you called.", options: ["watched", "watch", "was watching", "am watching"], answer: 2 },
    { band: "A2", type: "choice", marks: 1, text: "There isn't ___ milk in the fridge.", options: ["some", "many", "any", "a"], answer: 2 },
    { band: "A2", type: "choice", marks: 1, text: "He has lived here ___ 2019.", options: ["for", "since", "from", "at"], answer: 1 },
    { band: "A2", type: "choice", marks: 1, text: "___ you ever been to Alexandria?", options: ["Has", "Did", "Have", "Do"], answer: 2 },

    /* ---- B1 ---- */
    { band: "B1", type: "choice", marks: 1, text: "If it ___ tomorrow, we will cancel the trip.", options: ["will rain", "rains", "rained", "raining"], answer: 1 },
    { band: "B1", type: "choice", marks: 1, text: "The report ___ by the manager yesterday.", options: ["wrote", "was written", "is written", "has written"], answer: 1 },
    { band: "B1", type: "choice", marks: 1, text: "I'm looking forward to ___ you.", options: ["see", "saw", "seeing", "seen"], answer: 2 },
    { band: "B1", type: "choice", marks: 1, text: "She suggested ___ a taxi.", options: ["take", "to take", "taking", "took"], answer: 2 },
    { band: "B1", type: "choice", marks: 1, text: "This is the man ___ car was stolen.", options: ["who", "which", "whose", "whom"], answer: 2 },
    { band: "B1", type: "choice", marks: 1, text: "He has been working here ___ three years.", options: ["since", "during", "from", "for"], answer: 3 },

    /* ---- B2 ---- */
    { band: "B2", type: "choice", marks: 1, text: "Hardly ___ the meeting started when the power went out.", options: ["had", "has", "did", "was"], answer: 0 },
    { band: "B2", type: "choice", marks: 1, text: "I'd rather you ___ tell anyone.", options: ["don't", "won't", "didn't", "haven't"], answer: 2 },
    { band: "B2", type: "choice", marks: 1, text: "The company denied ___ the documents.", options: ["to leak", "leak", "leaking", "leaked"], answer: 2 },
    { band: "B2", type: "choice", marks: 1, text: "___ the bad weather, the event went ahead.", options: ["Although", "Despite", "However", "Even"], answer: 1 },
    { band: "B2", type: "choice", marks: 1, text: "She is used to ___ up early.", options: ["get", "got", "getting", "gets"], answer: 2 },
    { band: "B2", type: "choice", marks: 1, text: "It is high time we ___ a decision.", options: ["make", "will make", "made", "making"], answer: 2 },

    /* ---- C1 ---- */
    { band: "C1", type: "choice", marks: 1, text: "Were it not for her help, we ___ finished on time.", options: ["won't have", "didn't have", "wouldn't have", "hadn't"], answer: 2 },
    { band: "C1", type: "choice", marks: 1, text: "Not until the results were published ___ how serious the problem was.", options: ["we realized", "did we realize", "we did realize", "realized we"], answer: 1 },
    { band: "C1", type: "choice", marks: 1, text: "He was ___ to admit that he had been wrong.", options: ["reluctantly", "reluctant", "reluctance", "reluct"], answer: 1 },
    { band: "C1", type: "choice", marks: 1, text: "The plan met with ___ opposition from residents.", options: ["widely", "widen", "widespread", "widening"], answer: 2 },
    { band: "C1", type: "choice", marks: 1, text: "She managed to ___ her fear of public speaking.", options: ["overtake", "overlook", "overcome", "overhear"], answer: 2 },
    { band: "C1", type: "choice", marks: 1, text: "___ having little experience, she handled the case well.", options: ["Although", "However", "In spite of", "Whereas"], answer: 2 },

    /* ---- C2 ---- */
    { band: "C2", type: "choice", marks: 1, text: "___ more carefully, the accident could have been avoided.", options: ["If he drove", "Had he driven", "Should he drive", "Were he driving"], answer: 1 },
    { band: "C2", type: "choice", marks: 1, text: "Rarely ___ such a compelling argument.", options: ["I have heard", "did I heard", "have I heard", "I heard"], answer: 2 },
    { band: "C2", type: "choice", marks: 1, text: "It was not so much the cost ___ the delay that worried us.", options: ["but", "than", "as", "like"], answer: 2 },
    { band: "C2", type: "choice", marks: 1, text: "The report stops ___ of recommending a course of action.", options: ["outside", "far", "short", "clear"], answer: 2 },
    { band: "C2", type: "choice", marks: 1, text: "He is nothing ___ a genius.", options: ["but for", "except", "if not", "unless"], answer: 2 },
    { band: "C2", type: "choice", marks: 1, text: "The proposal was rejected ___ the grounds that it was too costly.", options: ["for", "on", "at", "with"], answer: 1 }
  ]
};
