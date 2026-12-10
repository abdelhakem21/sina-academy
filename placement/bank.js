/* Sina Language Academy - adaptive placement bank.
   Ten questions per level, easiest first. The engine picks at random,
   never repeats a question in one attempt, and asks up to three per level.

   Each item: band, text, options, answer (0 = first option).
   Edit only this file to add questions. Keep at least 6 per level.
*/
window.BANK = {
  levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
  passOf: 2,          // correct answers needed out of three to pass a level
  maxPerLevel: 3,
  items: [
    /* ---- A1 ---- */
    { band: "A1", text: "She ___ a teacher.", options: ["am", "is", "are", "be"], answer: 1 },
    { band: "A1", text: "I have two ___.", options: ["brother", "brother's", "brothers", "brothering"], answer: 2 },
    { band: "A1", text: "___ is your name?", options: ["Who", "What", "Where", "When"], answer: 1 },
    { band: "A1", text: "I get up ___ seven o'clock.", options: ["in", "on", "at", "to"], answer: 2 },
    { band: "A1", text: "She is ___ engineer.", options: ["a", "the", "an", "some"], answer: 2 },
    { band: "A1", text: "___ you like tea?", options: ["Are", "Does", "Do", "Is"], answer: 2 },
    { band: "A1", text: "This is my sister. ___ name is Mona.", options: ["His", "Her", "Their", "Its"], answer: 1 },
    { band: "A1", text: "We ___ football every Friday.", options: ["plays", "play", "playing", "played"], answer: 1 },
    { band: "A1", text: "There ___ a book on the table.", options: ["are", "is", "be", "been"], answer: 1 },
    { band: "A1", text: "___ old are you?", options: ["What", "How", "Who", "Which"], answer: 1 },

    /* ---- A2 ---- */
    { band: "A2", text: "Yesterday I ___ to the park.", options: ["go", "went", "gone", "going"], answer: 1 },
    { band: "A2", text: "She is taller ___ her sister.", options: ["then", "than", "as", "that"], answer: 1 },
    { band: "A2", text: "I ___ TV when you called.", options: ["watched", "watch", "was watching", "am watching"], answer: 2 },
    { band: "A2", text: "There isn't ___ milk in the fridge.", options: ["some", "many", "any", "a"], answer: 2 },
    { band: "A2", text: "He has lived here ___ 2019.", options: ["for", "since", "from", "at"], answer: 1 },
    { band: "A2", text: "___ you ever been to Alexandria?", options: ["Has", "Did", "Have", "Do"], answer: 2 },
    { band: "A2", text: "She ___ to Cairo last year.", options: ["moves", "move", "moved", "moving"], answer: 2 },
    { band: "A2", text: "This book is ___ interesting than that one.", options: ["most", "more", "much", "many"], answer: 1 },
    { band: "A2", text: "I have ___ here since morning.", options: ["be", "been", "was", "being"], answer: 1 },
    { band: "A2", text: "He didn't ___ the film.", options: ["enjoys", "enjoyed", "enjoy", "enjoying"], answer: 2 },

    /* ---- B1 ---- */
    { band: "B1", text: "If it ___ tomorrow, we will cancel the trip.", options: ["will rain", "rains", "rained", "raining"], answer: 1 },
    { band: "B1", text: "The report ___ by the manager yesterday.", options: ["wrote", "was written", "is written", "has written"], answer: 1 },
    { band: "B1", text: "I'm looking forward to ___ you.", options: ["see", "saw", "seeing", "seen"], answer: 2 },
    { band: "B1", text: "She suggested ___ a taxi.", options: ["take", "to take", "taking", "took"], answer: 2 },
    { band: "B1", text: "This is the man ___ car was stolen.", options: ["who", "which", "whose", "whom"], answer: 2 },
    { band: "B1", text: "He has been working here ___ three years.", options: ["since", "during", "from", "for"], answer: 3 },
    { band: "B1", text: "By the time we arrived, the film ___.", options: ["started", "has started", "had started", "was starting"], answer: 2 },
    { band: "B1", text: "She asked me where I ___.", options: ["live", "lived", "living", "lives"], answer: 1 },
    { band: "B1", text: "You ___ smoke here. It is not allowed.", options: ["mustn't", "don't have", "needn't", "haven't"], answer: 0 },
    { band: "B1", text: "The film was so boring that I ___ asleep.", options: ["felt", "fell", "fallen", "fall"], answer: 1 },

    /* ---- B2 ---- */
    { band: "B2", text: "Hardly ___ the meeting started when the power went out.", options: ["had", "has", "did", "was"], answer: 0 },
    { band: "B2", text: "I'd rather you ___ tell anyone.", options: ["don't", "won't", "didn't", "haven't"], answer: 2 },
    { band: "B2", text: "The company denied ___ the documents.", options: ["to leak", "leak", "leaking", "leaked"], answer: 2 },
    { band: "B2", text: "___ the bad weather, the event went ahead.", options: ["Although", "Despite", "However", "Even"], answer: 1 },
    { band: "B2", text: "She is used to ___ up early.", options: ["get", "got", "getting", "gets"], answer: 2 },
    { band: "B2", text: "It is high time we ___ a decision.", options: ["make", "will make", "made", "making"], answer: 2 },
    { band: "B2", text: "Had I known, I ___ differently.", options: ["would act", "would have acted", "had acted", "will act"], answer: 1 },
    { band: "B2", text: "She's the only one of the team who ___ the answer.", options: ["know", "knows", "knowing", "known"], answer: 1 },
    { band: "B2", text: "The new policy will come ___ effect next month.", options: ["in", "into", "on", "at"], answer: 1 },
    { band: "B2", text: "He apologized ___ being late.", options: ["of", "for", "about", "to"], answer: 1 },

    /* ---- C1 ---- */
    { band: "C1", text: "Were it not for her help, we ___ finished on time.", options: ["won't have", "didn't have", "wouldn't have", "hadn't"], answer: 2 },
    { band: "C1", text: "Not until the results were published ___ how serious the problem was.", options: ["we realized", "did we realize", "we did realize", "realized we"], answer: 1 },
    { band: "C1", text: "He was ___ to admit that he had been wrong.", options: ["reluctantly", "reluctant", "reluctance", "reluct"], answer: 1 },
    { band: "C1", text: "The plan met with ___ opposition from residents.", options: ["widely", "widen", "widespread", "widening"], answer: 2 },
    { band: "C1", text: "She managed to ___ her fear of public speaking.", options: ["overtake", "overlook", "overcome", "overhear"], answer: 2 },
    { band: "C1", text: "___ having little experience, she handled the case well.", options: ["Although", "However", "In spite of", "Whereas"], answer: 2 },
    { band: "C1", text: "The findings ___ doubt on the earlier study.", options: ["cast", "put", "throw", "make"], answer: 0 },
    { band: "C1", text: "She has a ___ knowledge of the subject.", options: ["thorough", "through", "though", "thought"], answer: 0 },
    { band: "C1", text: "He spoke ___ behalf of the whole staff.", options: ["in", "on", "at", "for"], answer: 1 },
    { band: "C1", text: "The two reports are ___ conflict with each other.", options: ["on", "at", "in", "with"], answer: 2 },

    /* ---- C2 ---- */
    { band: "C2", text: "___ more carefully, the accident could have been avoided.", options: ["If he drove", "Had he driven", "Should he drive", "Were he driving"], answer: 1 },
    { band: "C2", text: "Rarely ___ such a compelling argument.", options: ["I have heard", "did I heard", "have I heard", "I heard"], answer: 2 },
    { band: "C2", text: "It was not so much the cost ___ the delay that worried us.", options: ["but", "than", "as", "like"], answer: 2 },
    { band: "C2", text: "The report stops ___ of recommending a course of action.", options: ["outside", "far", "short", "clear"], answer: 2 },
    { band: "C2", text: "He is nothing ___ a genius.", options: ["but for", "except", "if not", "unless"], answer: 2 },
    { band: "C2", text: "The proposal was rejected ___ the grounds that it was too costly.", options: ["for", "on", "at", "with"], answer: 1 },
    { band: "C2", text: "Such ___ the force of the storm that the roof collapsed.", options: ["was", "is", "were", "be"], answer: 0 },
    { band: "C2", text: "He would sooner resign ___ compromise.", options: ["then", "than", "that", "as"], answer: 1 },
    { band: "C2", text: "Her performance was ___ to none.", options: ["second", "secondary", "seconds", "secondly"], answer: 0 },
    { band: "C2", text: "Little ___ that she was being watched.", options: ["she knew", "did she know", "she did know", "knew she"], answer: 1 }
  ]
};
