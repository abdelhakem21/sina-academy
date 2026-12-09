/* ============================================================
   SINA LANGUAGE ACADEMY — EXAM QUESTIONS
   ------------------------------------------------------------
   THIS IS THE ONLY FILE YOU EDIT. Change the questions below,
   save, and the exam uses them. Do not touch index.html,
   app.js or exam.css.

   Each question needs:
     type   : "choice" | "truefalse" | "fill" | "short"
     marks  : how many marks it is worth (a number)
     text   : the question the student reads

   By type:
     choice     options: ["...","...","..."], answer: 0   (0 = first option)
     truefalse  answer: true  or  false
     fill       accept: ["is","'s"]   (any of these is marked correct;
                small spelling slips are forgiven automatically)
     short      keywords: ["desk","chair"], minKeywords: 2
                -> marked correct when the answer contains at least
                   minKeywords of the words (any order, any form)
                manual: true  -> never auto-marked; the teacher marks it.
                Use manual: true for anything a machine cannot judge
                fairly, such as a free sentence or an opinion.

   Total marks are added up automatically. Nothing else needs changing.
   ============================================================ */
window.EXAM = {
  title: "English Sample Exam",
  level: "Prep 1",
  school: "Sina Language Academy",
  timeNote: "About 15 minutes. You can go back to a question before you finish.",
  questions: [
    {
      type: "choice",
      marks: 2,
      text: "Choose the correct word: I ___ eleven years old.",
      options: ["am", "is", "are"],
      answer: 0
    },
    {
      type: "choice",
      marks: 2,
      text: "Which word is a colour?",
      options: ["apple", "blue", "run", "table"],
      answer: 1
    },
    {
      type: "truefalse",
      marks: 1,
      text: "The plural of \"child\" is \"childs\".",
      answer: false
    },
    {
      type: "truefalse",
      marks: 1,
      text: "\"She go to school\" is a correct sentence.",
      answer: false
    },
    {
      type: "fill",
      marks: 2,
      text: "He ___ (be) my brother.",
      accept: ["is"]
    },
    {
      type: "fill",
      marks: 2,
      text: "Write the plural of \"box\": ___",
      accept: ["boxes"]
    },
    {
      type: "fill",
      marks: 2,
      text: "My sister ___ (like) ice cream.",
      accept: ["likes"]
    },
    {
      type: "short",
      marks: 3,
      text: "Name two things you can find in a classroom.",
      keywords: ["desk", "chair", "board", "table", "window", "door", "book", "pen", "pencil", "bag", "computer"],
      minKeywords: 2,
      sample: "A desk and a chair."
    },
    {
      type: "short",
      marks: 4,
      text: "Write two sentences about what you did last weekend.",
      manual: true,
      sample: "I visited my grandmother. We ate lunch together."
    },
    {
      type: "choice",
      marks: 1,
      text: "Choose the correct question: ___ you like football?",
      options: ["Do", "Does", "Is", "Are"],
      answer: 0
    }
  ]
};
