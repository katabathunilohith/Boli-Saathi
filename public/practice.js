import { translated } from "./locale.js";
function item(q, options, answer, why) {
  return { q, options, answer, why };
}

export const practice = {
  en: {
    notice: [
      item('A note says “Class 6: bring your library book on Friday.” Who needs to bring a book?', ['Every class', 'Class 6', 'Teachers'], 1, 'The note names Class 6.'),
      item('A notice says “Water is off from 10 am to noon on Monday.” When will it come back?', ['At noon on Monday', 'At 10 am on Monday', 'On Tuesday'], 0, 'The end time is noon.'),
      item('A slip says “Bring the signed form.” It gives no date. What is the deadline?', ['Today', 'Friday', 'The slip does not say'], 2, 'Ask the school for the missing date.')
    ],
    homework: [
      item('A child must group six buttons into pairs. How many buttons should go in each group?', ['Three', 'Two', 'Six'], 1, 'A pair means two things together.'),
      item('Homework says “Observe a leaf and describe it.” What question helps the child get started?', ['What colour is your leaf?', 'Can I write it for you?', 'Have you copied the answer?'], 0, 'Looking at the leaf gives the child their own observation.'),
      item('The assignment asks for two rhyming words. Which pair ends with the same sound?', ['Cat, cup', 'Sun, tree', 'Light, night'], 2, 'Light and night share their ending sound.')
    ],
    question: [
      item('You understand rainfall but wonder why some clouds bring no rain. Which question expresses that?', ['What is water?', 'Why do some clouds bring no rain?', 'How hot is it?'], 1, 'This asks about the part you want to understand.'),
      item('You missed the meaning of “perimeter” in class. What could you ask?', ['Is class over?', 'Can I skip this?', 'What does perimeter mean?'], 2, 'Naming the unfamiliar word makes your question clear.'),
      item('Your teacher explained a step too quickly. Which request helps?', ['Could you show that step again slowly?', 'Is this the first day?', 'Is the book heavy?'], 0, 'Asking for a slower repeat tells the teacher what you need.')
    ],
    book: [
      item('A chapter has headings “Roots”, “Stems” and “Leaves”. Where would you look for how roots absorb water?', ['Leaves', 'Stems', 'Roots'], 2, 'The heading names the part you want to find.'),
      item('A book has a contents page listing sections and page numbers. Where can you find the start of a lesson?', ['On the contents page', 'On the back cover', 'In a blank margin'], 0, 'The contents page points to the start of each section.'),
      item('You pause halfway through a passage. What will help you return to the same place?', ['Change the title', 'Mark the last sentence you read', 'Close all notes'], 1, 'The sentence gives you a precise place to resume.')
    ],
    reading: [
      item('A sign says “ENTRY” above one door and “EXIT” above another. Which word marks the way out?', ['Entry', 'Exit', 'Door'], 1, 'Exit means the way out.'),
      item('A label says “Use before 12 June.” Which part names the month?', ['Use', '12', 'June'], 2, 'June is the month; 12 is the day.'),
      item('You can read a bus number but the destination is unclear. What should you check?', ['The destination name', 'The paint colour', 'The wheel size'], 0, 'The destination name tells you where the bus is going.')
    ],
    practical: [
      item('A sewing checklist says measure, mark, fold. You have finished measuring. What comes next?', ['Fold', 'Mark', 'Measure again'], 1, 'Mark is the second step.'),
      item('For a paper envelope: fold the sides, then glue the edge. You are unsure which edge. What should you do?', ['Glue every edge', 'Skip the fold', 'Ask to repeat or show the step'], 2, 'Checking the instruction helps you avoid sealing the opening.'),
      item('A seed-planting guide says fill the pot, place the seed, then cover lightly. What is the last step?', ['Cover lightly', 'Fill the pot', 'Place the seed'], 0, 'Covering lightly is the final instruction.')
    ]
  },
  hi: {
    notice: [
      item('पर्ची में लिखा है “कक्षा 6 के बच्चे शुक्रवार को पुस्तकालय की किताब लाएँ।” किताब किसे लानी है?', ['सभी कक्षाओं को', 'कक्षा 6 के बच्चों को', 'शिक्षकों को'], 1, 'पर्ची में कक्षा 6 का नाम है।'),
      item('सूचना है “सोमवार सुबह 10 से दोपहर 12 बजे तक पानी बंद रहेगा।” पानी कब आएगा?', ['सोमवार दोपहर 12 बजे', 'सोमवार सुबह 10 बजे', 'मंगलवार को'], 0, 'पानी बंद रहने का समय दोपहर 12 बजे खत्म होता है।'),
      item('पर्ची पर लिखा है “हस्ताक्षर किया हुआ फ़ॉर्म लाएँ।” तारीख नहीं लिखी है। आखिरी दिन कौन सा है?', ['आज', 'शुक्रवार', 'पर्ची में नहीं बताया गया'], 2, 'तारीख जानने के लिए स्कूल से पूछें।')
    ],
    homework: [
      item('छह बटनों की जोड़ियाँ बनानी हैं। हर जोड़ी में कितने बटन रखेंगे?', ['तीन', 'दो', 'छह'], 1, 'दो चीज़ें मिलकर एक जोड़ी बनाती हैं।'),
      item('काम है “एक पत्ती देखकर उसके बारे में बताओ।” बच्चे की शुरुआत किस सवाल से होगी?', ['तुम्हारी पत्ती का रंग क्या है?', 'क्या मैं लिख दूँ?', 'जवाब नकल कर लिया?'], 0, 'बच्चा अपनी पत्ती देखकर खुद जवाब दे सकता है।'),
      item('काम है दो तुक वाले शब्द बताना। किन शब्दों की आखिरी आवाज़ मिलती है?', ['घर, जल', 'दिन, पेड़', 'रात, बात'], 2, 'रात और बात के अंत में “आत” सुनाई देता है।')
    ],
    question: [
      item('आप जानना चाहते हैं कि कुछ बादलों से बारिश क्यों नहीं होती। कौन सा सवाल पूछेंगे?', ['पानी क्या है?', 'कुछ बादलों से बारिश क्यों नहीं होती?', 'आज कितनी गर्मी है?'], 1, 'इस सवाल में वही बात है जिसे आप समझना चाहते हैं।'),
      item('कक्षा में “परिमाप” शब्द समझ नहीं आया। क्या पूछ सकते हैं?', ['कक्षा खत्म हो गई?', 'इसे छोड़ दूँ?', 'परिमाप का मतलब क्या है?'], 2, 'शब्द का नाम बताने से सवाल साफ़ होता है।'),
      item('शिक्षक ने एक कदम जल्दी दिखाया। किस बात से मदद मिलेगी?', ['क्या यह कदम फिर से धीरे दिखाएँगे?', 'आज पहला दिन है?', 'किताब भारी है?'], 0, 'धीरे दिखाने को कहने से शिक्षक आपकी ज़रूरत समझेंगे।')
    ],
    book: [
      item('पाठ में “जड़”, “तना” और “पत्ती” शीर्षक हैं। जड़ पानी कैसे लेती है, यह कहाँ ढूँढेंगे?', ['पत्ती', 'तना', 'जड़'], 2, 'जड़ वाला शीर्षक इसी हिस्से के बारे में है।'),
      item('किताब की विषय सूची में पाठ और पन्ने के नंबर हैं। पाठ का पहला पन्ना कहाँ ढूँढेंगे?', ['विषय सूची में', 'पीछे के कवर पर', 'खाली किनारे पर'], 0, 'विषय सूची बताती है कि कौन सा पाठ कहाँ शुरू होता है।'),
      item('आपने बीच में पढ़ना रोका। उसी जगह वापस आने के लिए क्या करेंगे?', ['शीर्षक बदलेंगे', 'आखिरी पढ़े वाक्य पर निशान लगाएँगे', 'सारे नोट बंद करेंगे'], 1, 'निशान से सही जगह दोबारा मिल जाती है।')
    ],
    reading: [
      item('एक दरवाज़े पर “प्रवेश” और दूसरे पर “निकास” लिखा है। बाहर जाने के लिए कौन सा शब्द देखें?', ['प्रवेश', 'निकास', 'दरवाज़ा'], 1, 'निकास का मतलब बाहर जाने का रास्ता है।'),
      item('डिब्बे पर लिखा है “12 जून से पहले इस्तेमाल करें।” महीने का नाम कौन सा है?', ['इस्तेमाल', '12', 'जून'], 2, 'जून महीना है और 12 तारीख है।'),
      item('बस का नंबर पढ़ लिया लेकिन कहाँ जाती है यह समझ नहीं आया। क्या देखेंगे?', ['जगह का नाम', 'बस का रंग', 'पहिए का आकार'], 0, 'जगह का नाम बताता है कि बस कहाँ जा रही है।')
    ],
    practical: [
      item('सिलाई के कदम हैं नापना, निशान लगाना, मोड़ना। नाप लिया है। आगे क्या करेंगे?', ['मोड़ेंगे', 'निशान लगाएँगे', 'फिर नापेंगे'], 1, 'निशान लगाना दूसरा कदम है।'),
      item('लिफ़ाफ़ा बनाने के लिए पहले किनारे मोड़ें, फिर एक किनारा चिपकाएँ। कौन सा किनारा, यह समझ नहीं आया। क्या करेंगे?', ['सब किनारे चिपकाएँगे', 'मोड़ना छोड़ेंगे', 'कदम दोबारा बताने को कहेंगे'], 2, 'पूछ लेने से लिफ़ाफ़े का मुँह गलती से बंद नहीं होगा।'),
      item('बीज लगाने के कदम हैं मिट्टी भरना, बीज रखना, हल्की मिट्टी से ढकना। आखिरी कदम क्या है?', ['हल्की मिट्टी से ढकना', 'मिट्टी भरना', 'बीज रखना'], 0, 'अंत में बीज को हल्की मिट्टी से ढकते हैं।')
    ]
  },
  te: {
    notice: [
      item('చీటీలో “ఆరో తరగతి పిల్లలు శుక్రవారం లైబ్రరీ పుస్తకం తీసుకురావాలి” అని ఉంది. పుస్తకం ఎవరు తేవాలి?', ['అన్ని తరగతుల పిల్లలు', 'ఆరో తరగతి పిల్లలు', 'ఉపాధ్యాయులు'], 1, 'చీటీలో ఆరో తరగతి అని ఉంది.'),
      item('“సోమవారం ఉదయం 10 నుంచి మధ్యాహ్నం 12 వరకు నీళ్లు రావు” అని ఉంది. నీళ్లు మళ్లీ ఎప్పుడు వస్తాయి?', ['సోమవారం మధ్యాహ్నం 12కి', 'సోమవారం ఉదయం 10కి', 'మంగళవారం'], 0, 'నీళ్లు ఆగే సమయం మధ్యాహ్నం 12కి ముగుస్తుంది.'),
      item('“సంతకం చేసిన పత్రం తీసుకురండి” అని చీటీలో ఉంది. తేదీ లేదు. చివరి రోజు ఏది?', ['ఈ రోజు', 'శుక్రవారం', 'చీటీలో చెప్పలేదు'], 2, 'తేదీ కోసం పాఠశాలను అడగండి.')
    ],
    homework: [
      item('ఆరు బొత్తాలను జతలుగా పెట్టాలి. ఒక్కో జతలో ఎన్ని బొత్తాలు పెట్టాలి?', ['మూడు', 'రెండు', 'ఆరు'], 1, 'రెండు కలిస్తే ఒక జత అవుతుంది.'),
      item('“ఒక ఆకును చూసి దాని గురించి చెప్పు” అనేది ఇంటి పని. ఏ ప్రశ్న పిల్లలకు మొదలుపెట్టడానికి సహాయపడుతుంది?', ['నీ ఆకు ఏ రంగులో ఉంది?', 'నేను రాసేయనా?', 'జవాబు కాపీ చేశావా?'], 0, 'ఆకును చూసి పిల్లలు తమ మాటల్లో చెప్పగలరు.'),
      item('చివర ఒకేలా వినిపించే రెండు పదాలు చెప్పాలి. ఏ జత సరిపోతుంది?', ['ఇల్లు, పండు', 'చెట్టు, పాలు', 'ఆట, పాట'], 2, 'ఆట, పాట రెండూ చివర ఒకేలా వినిపిస్తాయి.')
    ],
    question: [
      item('కొన్ని మేఘాల నుంచి వాన ఎందుకు పడదో తెలుసుకోవాలి. ఏ ప్రశ్న అడుగుతారు?', ['నీరు అంటే ఏమిటి?', 'కొన్ని మేఘాల నుంచి వాన ఎందుకు పడదు?', 'ఈ రోజు ఎంత వేడిగా ఉంది?'], 1, 'మీకు అర్థం కావాల్సిన విషయాన్ని ఈ ప్రశ్న నేరుగా అడుగుతుంది.'),
      item('తరగతిలో “చుట్టుకొలత” అనే పదం అర్థం కాలేదు. ఏమని అడగవచ్చు?', ['తరగతి అయిపోయిందా?', 'ఇది వదిలేయనా?', 'చుట్టుకొలత అంటే ఏమిటి?'], 2, 'ఏ పదమో చెబితే మీ ప్రశ్న స్పష్టంగా ఉంటుంది.'),
      item('ఉపాధ్యాయులు ఒక దశను త్వరగా చూపించారు. ఎలా అడిగితే సహాయపడుతుంది?', ['ఈ దశను మళ్లీ నెమ్మదిగా చూపిస్తారా?', 'ఇది మొదటి రోజా?', 'పుస్తకం బరువుగా ఉందా?'], 0, 'నెమ్మదిగా చూపించమంటే మీకు కావాల్సిన సాయం తెలుస్తుంది.')
    ],
    book: [
      item('పాఠంలో “వేర్లు”, “కాండాలు”, “ఆకులు” అనే భాగాలు ఉన్నాయి. వేర్లు నీటిని ఎలా పీలుస్తాయో ఎక్కడ వెతుకుతారు?', ['ఆకులు', 'కాండాలు', 'వేర్లు'], 2, 'వేర్ల గురించి ఆ భాగంలో ఉంటుంది.'),
      item('పుస్తకంలోని విషయ సూచికలో పాఠాలు, పేజీ సంఖ్యలు ఉన్నాయి. పాఠం మొదలు ఎక్కడ వెతుకుతారు?', ['విషయ సూచికలో', 'వెనుక అట్టపై', 'ఖాళీ అంచులో'], 0, 'ఏ పాఠం ఏ పేజీలో మొదలవుతుందో విషయ సూచిక చెబుతుంది.'),
      item('చదవడం మధ్యలో ఆపారు. అదే చోటుకు మళ్లీ రావడానికి ఏం చేస్తారు?', ['శీర్షిక మారుస్తారు', 'చివర చదివిన వాక్యాన్ని గుర్తు పెడతారు', 'గమనికలు మూసేస్తారు'], 1, 'గుర్తు పెట్టుకుంటే అదే వాక్యం సులభంగా దొరుకుతుంది.')
    ],
    reading: [
      item('ఒక తలుపుపై “ప్రవేశం”, మరో తలుపుపై “బయటకు” అని ఉంది. బయటికి వెళ్లేటప్పుడు ఏ పదం చూస్తారు?', ['ప్రవేశం', 'బయటకు', 'తలుపు'], 1, 'బయటకు అనే పదం బయటికి వెళ్లే దారిని చూపుతుంది.'),
      item('పెట్టెపై “జూన్ 12 లోపు వాడండి” అని ఉంది. నెల పేరు ఏది?', ['వాడండి', '12', 'జూన్'], 2, 'జూన్ నెల పేరు. 12 తేదీ.'),
      item('బస్సు నంబరు చదివారు కానీ ఎక్కడికి వెళ్తుందో తెలియలేదు. ఏది చూస్తారు?', ['ఊరి పేరు', 'బస్సు రంగు', 'చక్రం పరిమాణం'], 0, 'ఊరి పేరు బస్సు ఎక్కడికి వెళ్తుందో చెబుతుంది.')
    ],
    practical: [
      item('కుట్టు పనిలో కొలవడం, గుర్తు పెట్టడం, మడవడం అనే దశలు ఉన్నాయి. కొలిచారు. తర్వాత ఏం చేస్తారు?', ['మడుస్తారు', 'గుర్తు పెడతారు', 'మళ్లీ కొలుస్తారు'], 1, 'గుర్తు పెట్టడం రెండో దశ.'),
      item('కవరు చేయడానికి అంచులను మడిచి ఒక అంచు అతికించాలి. ఏ అంచో అర్థం కాలేదు. ఏం చేస్తారు?', ['అన్ని అంచులూ అతికిస్తారు', 'మడవడం వదిలేస్తారు', 'ఆ దశను మళ్లీ చెప్పమంటారు'], 2, 'అడిగి తెలుసుకుంటే కవరు తెరిచే భాగాన్ని పొరపాటున అతికించరు.'),
      item('విత్తనం నాటే దశలు కుండీలో మట్టి నింపడం, విత్తనం పెట్టడం, కొద్దిగా మట్టితో కప్పడం. చివరి దశ ఏది?', ['కొద్దిగా మట్టితో కప్పడం', 'మట్టి నింపడం', 'విత్తనం పెట్టడం'], 0, 'చివరగా విత్తనాన్ని కొద్దిగా మట్టితో కప్పుతారు.')
    ]
  }
};

for (const lang of ["ta", "kn"]) {
  practice[lang] = Object.fromEntries(Object.entries(practice.en).map(([mode, questions]) => [
    mode,
    questions.map(({ q, options, answer, why }) => item(
      translated(lang, q),
      options.map(option => translated(lang, option)),
      answer,
      translated(lang, why)
    ))
  ]));
}
