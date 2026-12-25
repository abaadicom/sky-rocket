const rows = text => text.trim().split('\n').map(line => line.split('|').map(field => field.trim()));
const lines = text => text.trim().split('\n').map(line => line.trim());

export function questions(text) {
  return rows(text).map(([prompt, correct, ...choices], index) => {
    const answer = (index * 7 + Math.floor(index / 3)) % (choices.length + 1);
    choices.splice(answer, 0, correct);
    return { prompt, choices, answer };
  });
}

function lesson(title, goal, vocabulary, rule, models, reading, tasks, key, pair, writing, note) {
  return { title, goal, vocabulary: rows(vocabulary), rule, models: lines(models), reading: lines(reading),
    tasks: lines(tasks), key: lines(key), pair, writing, note };
}

function unit(title, theme, goal, lessons, lab, theory, listening) {
  return { title, theme, goal, lessons, lab, theory: questions(theory), listening };
}

export const units = [
  unit('New Names, New Places', 'violet', 'Introduce yourself, ask for personal details, and introduce a classmate.', [
    lesson('Say Hello', 'Greet someone, give your name, and use am, is, and are in short statements.',
      `hello | a greeting at any time
       good morning | a greeting early in the day
       first name | your personal name
       last name | your family name
       classmate | someone in the same class
       nice to meet you | a friendly greeting when you meet someone first`,
      'Use am with I, is with he or she, and are with you. In conversation we often shorten the verb. Use a name after I am or My name is.',
      `I am Omar. → I’m Omar.
       She is Noor. → She’s Noor.
       You are in my class. → You’re in my class.
       My name is Dania Saleh. Saleh is my last name.`,
      `A: Good morning. I’m Nasser Ali. I’m new here.
       B: Hello, Nasser. My name is Hana Salem. Are you in Room 3?
       A: Yes, I am. This is my classmate, Amir.
       B: Hi, Amir. Nice to meet you.
       C: Nice to meet you, too.`,
      `What is Hana’s last name?
       Which room is Nasser in?
       Who is Nasser’s classmate?
       Complete the sentences: I ___ new. She ___ Hana. You ___ in Room 3.
       Rewrite with contractions: I am Nasser. She is my classmate.
       Correct the sentence: My name am Salma.`,
      `Salem.
       Room 3.
       Amir.
       am; is; are.
       I’m Nasser. She’s my classmate.
       My name is Salma.`,
      'Work in groups of three. A greets B. B gives a first and last name. A introduces C. Repeat with a new name and room number. Switch roles and try it without reading.',
      'Write a three-line welcome message for a class chat. Give your full name and room number, and greet the class.',
      'Model the dialogue once with two volunteers. Drill I’m and she’s as short sound groups. Listen for the verb during the pair task.'),
    lesson('Ask Personal Questions', 'Ask and answer questions about names and places. Introduce a partner with his or her.',
      `from | shows where a person comes from
       city | a large town
       live | have your home in a place
       now | at the present time
       partner | the person you work with
       profile | a short description of a person`,
      'Put be before the subject in yes/no questions. In information questions, begin with What or Where. Use his for a male person and her for a female person before a noun.',
      `You are from Taif. → Are you from Taif? Yes, I am.
       Where are you from? I’m from Taif.
       Where do you live now? I live in Jeddah.
       His name is Faisal. Her name is Reem.`,
      `Reem is a new student. She is from Taif, but she lives in Jeddah now. This is her partner, Faisal. He is from Jeddah. They are in the same class on Monday. Before class, Reem asks Faisal to help her find Room 7.`,
      `Where is Reem from? Where does she live now?
       What do Reem and Faisal have in common?
       Put the words in order: from / where / you / are?
       Write the short answer: Are you from Taif? (yes)
       Join the ideas: This is Reem. ___ partner is Faisal.
       Write a question for this answer: I live in Riyadh now.`,
      `She is from Taif. She lives in Jeddah now.
       They are in the same class on Monday.
       Where are you from?
       Yes, I am.
       Her.
       Where do you live now?`,
      'Make two fictional profile cards. Ask your partner for their name, hometown, current city, and class day. Change partners and introduce the first person from your notes.',
      'Write a four-sentence profile of your partner. Include one sentence with his or her and keep hometown and current city separate.',
      'Draw two columns for hometown and current city. Have students sort the facts in the reading before they interview each other.'),
    lesson('Spell It and Check It', 'Spell names, check contact details, and ask someone politely to repeat.',
      `spell | say or write the letters in order
       repeat | say something again
       letter | a written sign such as A or B
       email address | where a person gets email
       at sign | the @ symbol in an email address
       dot | the small point in an address`,
      'Use How do you spell …? to ask for letters. Use Could you repeat that, please? when you need to hear something again. Read @ as at and a period in an email address as dot.',
      `How do you spell Sami? S – A – M – I.
       Could you repeat the last letter, please?
       Is that L or R? It’s L.
       rami@example.com → rami at example dot com.`,
      `A: Hello. I’m Sara Amin. I’m here for the English class.
       B: What’s your last name?
       A: Amin. A – M – I – N.
       B: Is that M or N after A?
       A: It’s M. My email is sara@example.com.
       B: Thank you. I have Sara Amin, in Room 2 on Tuesday.`,
      `Write Sara’s last name and room number.
       Which letter does the receptionist check?
       How do you say @ and . in an email address?
       Ask politely for the receptionist to say the room number again.
       Write how you would say ali@example.net aloud.
       Role-play a correction: the written name is Lana, but the speaker says Lina.`,
      `Amin; Room 2.
       The letter after A: M.
       At; dot.
       Could you repeat the room number, please?
       Ali at example dot net.
       Sample: Is that L–A–N–A? No, it’s L–I–N–A.`,
      'Dictate two fictional names and two email addresses using example.com. The listener writes them, reads them back, and checks any doubtful letter. Repeat with new details.',
      'Make a registration card: name, hometown, current city, email, and room. Write two questions a receptionist could ask.',
      'Contrast E/I and M/N with a short dictation. Remind students to use invented details in class.'),
  ], {
    warmup: 'Say the alphabet in groups of five. Partners dictate three short names and check the letters.',
    transcript: ['Hello. My name is Maya. I am from Jeddah. I live in Riyadh now. My English class is on Monday. My classmate is Omar. He is from Abha. My name is spelled M, A, Y, A.'],
    tasks: ['First listen: Where is Maya now?', 'Second listen: Record her hometown, class day, and classmate.', 'Listen again and spell her first name.'],
    key: ['Riyadh.', 'Jeddah; Monday; Omar.', 'M–A–Y–A.'],
    project: 'Create two fictional student profiles and interview a partner without showing your card. Record a 45-second introduction of your partner using three details. Listen back and repair one pronunciation or grammar mistake.',
    model: 'This is my classmate, Noor. She is from Abha. She lives in Jeddah now. Her English class is on Tuesday.',
    handin: 'Submit the corrected profile and your 45-second recording to your teacher.',
  }, `
    I ___ from Dammam. | am | is | are
    This is Amal. ___ last name is Salem. | Her | His | You
    Choose a correct question. | Where are you from? | Where you are from? | Where is you from?
    Are you in Room 2? | Yes, I am. | Yes, I is. | Yes, you are I.
    What does the dot stand for in an email address? | A period | The @ sign | A capital letter
    I’m new here. What does I’m mean? | I am | I is | I are
    Choose a polite way to hear a name again. | Could you repeat that, please? | Can you live again? | It is from again.
    Yara says: “I’m from Abha, but I live in Riyadh.” Where is she from? | Abha | Riyadh | Jeddah
    Choose a correct introduction of a man named Saad. | His name is Saad. | Her name is Saad. | He name is Saad.
    Which question asks someone to say the letters in their name? | How do you spell your name? | How are you? | What city are you from?
  `, {
    transcript: ['Hello. I am Lina Fahad. My last name is Fahad. I am from Dammam. I live in Jeddah now. My English class is on Tuesday in room five. My teacher is Ms. Noor. My new classmate is called Adil.'],
    questions: questions(`
      What is the speaker’s first name? | Lina | Noor | Adil
      What is her last name? | Fahad | Noor | Dammam
      Where is she from? | Dammam | Jeddah | Riyadh
      Where does she live now? | Jeddah | Dammam | Abha
      When is her class? | Tuesday | Monday | Friday
      Which room is it in? | Room 5 | Room 2 | Room 7
    `),
  }),

  unit('A Day in My Life', 'blue', 'Describe a daily routine, tell the time, and plan a meeting.', [
    lesson('Build a Daily Routine', 'Use the simple present to say what people do regularly.',
      `get up | leave your bed
       get dressed | put on your clothes
       have breakfast | eat the first meal of the day
       start | begin an activity
       finish | complete an activity
       take the bus | travel by bus`,
      'Use the base form after I, you, we and they. With he or she, add -s to most verbs. Go becomes goes. Study becomes studies. Have becomes has.',
      `I get up at six. My brother gets up at seven.
       They go to school by bus. Dina goes to work by car.
       I study at night. Lina studies in the morning.
       We have breakfast at home. He has breakfast at work.`,
      `Nora is a nurse. She gets up at six and has breakfast at home. She takes the bus to work and starts at eight. Her brother Malik is a student. He gets up later. He walks to college and studies in the library after class. They have dinner together at seven.`,
      `How does Nora travel to work?
       Where does Malik study after class?
       What do they do together?
       Complete: She ___ breakfast. I ___ breakfast. (have)
       Change I to He: I study English and go home at four.
       Correct: Malik walk to college.`,
      `She takes the bus.
       In the library.
       They have dinner together.
       has; have.
       He studies English and goes home at four.
       Malik walks to college.`,
      'Each learner writes a five-action routine. Read four actions aloud without times. A partner puts them in order and reports the routine using he or she.',
      'Write six sentences comparing your weekday to a fictional friend’s weekday. Include goes, has, and studies.',
      'Use two columns, I and She. Ask students to say a verb pair before writing it.'),
    lesson('Ask About Time', 'Read and say common times. Use at with times, on with days, and in with parts of the day.',
      `quarter past | fifteen minutes after the hour
       half past | thirty minutes after the hour
       quarter to | fifteen minutes before the next hour
       noon | twelve in the middle of the day
       weekday | Monday through Friday in many places
       evening | the later part of the day before night`,
      'Say seven fifteen or a quarter past seven for 7:15. Say eight forty-five or a quarter to nine for 8:45. Ask What time do you …? or What time does it start?',
      `6:30 → six thirty / half past six.
       The lesson starts at 8:15 on Monday.
       I work in the morning. I rest at night.
       What time does the shop close? At half past five.`,
      `Monday schedule: conversation at 8:15, a break at 9:00, and a reading lesson at 9:30.
       Tuesday schedule: listening at 4:45 in the afternoon, then speaking at 5:30.
       Salim can come on Tuesday, but he cannot arrive before five.`,
      `Say 8:15 in two ways.
       What starts after the break on Monday?
       Which Tuesday class can Salim join on time?
       Fill in: We meet ___ Tuesday ___ five ___ the afternoon.
       Write a question about the Monday reading start time.
       Say 4:45 using quarter to.`,
      `Eight fifteen; a quarter past eight.
       The reading lesson.
       Speaking at 5:30.
       on; at; in.
       What time does the reading lesson start?
       A quarter to five.`,
      'Prepare two timetables with different gaps. Ask a partner for the missing event, day, and time. Compare timetables at the end and agree on one meeting time.',
      'Make a timetable for three events. Write one question and one full answer for each event.',
      'Read the times both ways. Ask learners to listen with the timetable covered, then check with it open.'),
    lesson('Habits and Free Time', 'Use do and does for questions and don’t and doesn’t for negatives.',
      `always | every time
       usually | most of the time
       often | many times
       sometimes | on some occasions
       never | at no time
       free time | time outside work or study`,
      'Use do with I, you, we or they and does with he or she in questions. Use the base form after does and doesn’t. Frequency words usually come before the main verb and after be.',
      `Do you exercise? Yes, I do. I usually walk after work.
       Does Dad work on Friday? No, he doesn’t.
       She doesn’t go to the gym in the morning.
       I am usually free after six.`,
      `Waleed usually cycles to work. He doesn’t cycle when it rains. On those days he takes the bus. His friend Mona often goes to the gym after work, but on Tuesday she studies English at home. They sometimes walk together on Saturday morning.`,
      `What does Waleed do when it rains?
       What does Mona do on Tuesday after work?
       Write a question: Mona goes to the gym after work.
       Correct: He doesn’t cycles in the rain.
       Put usually in the right place: I am free at seven.
       Write a true sentence with never about your routine.`,
      `He takes the bus.
       She studies English at home.
       Does Mona go to the gym after work?
       He doesn’t cycle in the rain.
       I am usually free at seven.
       Sample: I never study after midnight.`,
      'Interview three classmates about exercise, study, and travel habits. Record how often they do each thing. Report one similarity and one difference to the class.',
      'Write a six-line message proposing a free-time activity. State when you are free, suggest a time, and ask if your partner can come.',
      'During feedback, contrast “Does she go?” with “She goes.” Ask learners to circle the verb carrying the -s.'),
  ], {
    warmup: 'Read six digital times in two ways. Take turns giving an event and a time.',
    transcript: ['I get up at six thirty. I have breakfast at seven. I take the bus at seven forty five. I start work at eight thirty. I finish at four. I usually study English in the evening. On Friday, I do not work.'],
    tasks: ['First listen: Is the speaker describing a workday or a holiday?', 'Second listen: Record breakfast, bus, work start, and finish times.', 'What does the speaker usually do in the evening? Which day is different?'],
    key: ['A workday.', '7:00; 7:45; 8:30; 4:00.', 'Studies English; Friday.'],
    project: 'Create a six-event timetable. Record a one-minute description. Exchange the recording with a partner who reconstructs your schedule from the audio. Compare the two schedules, then record a corrected version.',
    model: 'I get up at six thirty. I start work at eight. I usually study in the evening. I don’t work on Friday.',
    handin: 'Submit the timetable and the corrected one-minute recording.',
  }, `
    Samira ___ work at eight. | starts | start | starting
    Does Hamad ___ English at night? | study | studies | studying
    We have lunch ___ noon. | at | on | in
    The class is ___ Wednesday. | on | at | to
    It’s 9:45. Choose the same time. | A quarter to ten | A quarter past nine | Half past nine
    Lina ___ take the bus on Saturday. | doesn’t | don’t | isn’t
    Choose the most natural order. | She usually walks to work. | She walks usually to work. | Usually she to work walks.
    Choose the short answer: Do you work in the evening? | No, I don’t. | No, I doesn’t. | No, I’m don’t.
    Ali starts class at 8:30 and finishes class at 10:00. What time does he finish? | At ten | At eight thirty | At half past ten
    She ___ breakfast at home. | has | have | having
  `, {
    transcript: ['My name is Noura. I get up at six fifteen and have breakfast at seven. At seven thirty I walk to work. I start work at eight. I finish at four and meet my sister at a quarter past five. On Thursday we go to an English class together.'],
    questions: questions(`
      When does Noura get up? | 6:15 | 7:00 | 7:30
      When does she eat breakfast? | 7:00 | 6:15 | 8:00
      How does she get to work? | She walks. | She takes a bus. | She drives.
      When does she finish work? | 4:00 | 5:15 | 3:45
      When does she meet her sister? | 5:15 | 4:15 | 5:45
      Which day do they go to an English class? | Thursday | Tuesday | Saturday
    `),
  }),

  unit('At the Café and the Shop', 'amber', 'Read a menu, order politely, ask about prices, and check your bill.', [
    lesson('Read a Menu', 'Name common foods and drinks and choose a, an, or some.',
      `menu | a list of food and drinks
       sandwich | two pieces of bread with food between them
       juice | a drink made from fruit
       still water | water without bubbles
       portion | an amount of food for one person
       available | ready for someone to buy or use`,
      'Use a or an before one countable thing. Choose an before a vowel sound: an apple. Use some before an amount of an uncountable noun or before plural items.',
      `a sandwich; a banana; an orange; an apple
       some water; some rice; some apples
       a bottle of water; a cup of tea
       Is coffee available? Yes, it is.`,
      `Orbit Café menu
       Cheese sandwich — 8 SAR  •  Chicken sandwich — 10 SAR
       Apple — 4 SAR  •  Orange — 5 SAR
       Tea — 6 SAR  •  Orange juice — 7 SAR  •  Water — 3 SAR
       Notice: Chicken sandwiches are available after eleven.`,
      `Which drink costs 7 SAR?
       Can you buy a chicken sandwich at ten?
       Choose a, an, or some: ___ apple; ___ sandwich; ___ water.
       Choose two different items under 10 SAR in total.
       Correct: I’d like an sandwich and a water.
       Ask if the café has tea.`,
      `Orange juice.
       No. They are available after eleven.
       an; a; some.
       Sample: an orange and some water (8 SAR).
       I’d like a sandwich and some water / a bottle of water.
       Is tea available? / Do you have tea?`,
      'In pairs, build a small menu with six items and prices. Give your partner a 15-SAR budget and one condition, such as “one fruit and one drink.” Compare more than one valid order.',
      'Write your menu as a short café board. Under it, write an order with a, an, and some.',
      'Prompt students to notice the sound after a/an. Compare “water” with “a bottle of water.”'),
    lesson('Place a Polite Order', 'Order, choose a size, respond to a suggestion, and confirm the order.',
      `order | a request for food or drinks
       small | a size below medium or large
       large | the biggest common size
       for here | to eat or drink in the café
       to go | to take away
       anything else | a question asking about other items`,
      'I’d like … and Could I have …? are polite ways to order. Add please. Use Yes, please or No, thank you to respond to an offer. Repeat the order back to check details.',
      `I’d like a cheese sandwich, please.
       Could I have some water, please?
       A small juice, please. To go, please.
       Anything else? No, thank you.`,
      `Cashier: Hello. What would you like?
       Customer: I’d like a cheese sandwich and an orange juice, please.
       Cashier: Small or large?
       Customer: A small juice, please. Could I have some water, too?
       Cashier: Of course. Is that for here or to go?
       Customer: To go, please. That’s all.`,
      `What food does the customer order?
       What size juice does the customer want?
       What third item does the customer ask for?
       Change “Give me tea” to a polite order.
       Answer “Anything else?” when you want nothing more.
       The cashier says “Large juice, for here.” Correct both details politely.`,
      `A cheese sandwich.
       Small.
       Some water.
       Could I have some tea, please?
       No, thank you.
       A small juice, to go, please.`,
      'Use the menu from Lesson 1. The cashier says one item is unavailable and offers a substitute. The customer accepts or refuses, orders two items, and specifies where they will eat.',
      'Write a six-line café dialogue including a polite order, an offer, a size, and for here or to go.',
      'Have students underline polite phrases and circle information that changes in each role-play.'),
    lesson('Ask About Prices', 'Use how much, read a bill, and politely correct an item or price.',
      `price | the money you pay for an item
       total | all the prices added together
       bill | a list of what you need to pay
       receipt | a record you get after paying
       by card | using a payment card
       cash | money in notes or coins`,
      'Use How much is …? for one thing and How much are …? for plural things. To correct an error politely, say Sorry, I ordered … or I think there’s a mistake.',
      `How much is the tea? It’s six riyals.
       How much are the apples? They’re four riyals each.
       Can I pay by card? Could I have a receipt?
       Sorry, I ordered two teas, not three.`,
      `Order note: two teas (6 SAR each), one sandwich (8 SAR).
       Printed bill: one tea (6 SAR), two sandwiches (16 SAR).
       Cashier: Your total is twenty-two riyals.
       Customer: Sorry, I think there’s a mistake. Could you check the order?
       Cashier: Of course. Let me check.`,
      `What did the customer order?
       What is wrong with the bill?
       Calculate the correct total.
       Ask the price of one sandwich and of two sandwiches.
       Ask for a receipt after paying.
       Make a polite correction if the bill shows juice but you ordered water.`,
      `Two teas and one sandwich.
       It shows one tea and two sandwiches.
       20 SAR.
       How much is one sandwich? How much are two sandwiches?
       Could I have a receipt, please?
       Sorry, I ordered water, not juice.`,
      'Write an order note for a partner. They produce a bill with one intentional error. Compare the documents, ask for a correction, and produce the corrected bill. Switch roles.',
      'Write a brief receipt for three items and a customer’s message asking the shop to fix one price.',
      'Keep the focus on speaking clearly about the order. Let students use a calculator to check totals.'),
  ], {
    warmup: 'Read prices aloud. Ask for one item using a, an, or some. Repeat your partner’s order back.',
    transcript: ['Welcome. What would you like?', 'I would like a cheese sandwich and some tea, please.', 'A small tea or a large tea?', 'A small tea, please.', 'Is that for here or to go?', 'For here, please.', 'That is fourteen riyals.', 'Thank you.'],
    tasks: ['First listen: What kind of place is this?', 'Second listen: Note the sandwich, the drink size, and where the customer will eat.', 'Listen again and record the total.'],
    key: ['A café.', 'Cheese; small; for here.', '14 SAR.'],
    project: 'Create a menu and three orders. In pairs, record two short café transactions: one ordinary order and one with an unavailable item or an incorrect bill. Listen back to verify items, quantities, and totals.',
    model: 'Could I have an apple and some tea, please? To go, please. How much is that?',
    handin: 'Submit one menu, the two order slips, and your two recordings.',
  }, `
    I’d like ___ orange. | an | a | many
    Could I have ___ water? | some | a | an
    Choose a polite order. | I’d like a tea, please. | Give tea me. | I am a tea.
    How much ___ these apples? | are | is | am
    What does “to go” mean? | I will take it away. | I will eat here. | I don’t want to order.
    Choose a polite reply to “Anything else?” | No, thank you. | No, anything. | Else is no.
    Which item shows what you paid? | A receipt | A menu | A size
    Choose a polite way to correct an order. | Sorry, I ordered two teas. | Nothing ordered you. | You should tea.
    A sandwich costs 8 SAR and a tea costs 6 SAR. What is the total? | 14 SAR | 12 SAR | 16 SAR
    Choose a correct question about one drink. | How much is the juice? | How much are the juice? | How many is the juice?
  `, {
    transcript: ['Hello. Can I help you?', 'I would like a chicken sandwich and a large orange juice, please.', 'Would you like an apple with that?', 'No, thank you. That is all.', 'Is that for here or to go?', 'To go, please. Can I pay by card?', 'Yes. The total is seventeen riyals. Here is your receipt.'],
    questions: questions(`
      Which sandwich does the customer order? | Chicken | Cheese | Egg
      Which drink does the customer order? | Orange juice | Tea | Water
      What size is the drink? | Large | Small | Medium
      Does the customer order an apple? | No | Yes, one | Yes, two
      Is the order for here or to go? | To go | For here | The customer does not say
      What is the total? | 17 SAR | 14 SAR | 20 SAR
    `),
  }),

  unit('Finding Your Way', 'green', 'Describe locations, ask for help, and give a clear route.', [
    lesson('Places Around Town', 'Name common places and use there is and there are to describe a neighborhood.',
      `library | a place to read or borrow books
       pharmacy | a place to buy medicine
       bank | a place to keep or get money
       station | a place where trains or buses stop
       bakery | a shop that makes or sells bread
       neighborhood | the area around your home`,
      'Use there is with one place and there are with two or more. Put is or are first in yes/no questions. Use a or an for one place and any for a general question about several.',
      `There is a pharmacy near my home.
       There are two cafés on this street.
       Is there a library here? Yes, there is.
       Are there any banks nearby? No, there aren’t.`,
      `Rana lives on Park Street. There is a library beside her building. There are two cafés on Park Street, but there isn’t a bank on the street. Rana usually buys bread at a bakery near the bus station. On Saturday she goes to the library in the morning.`,
      `Which place is beside Rana’s building?
       How many cafés are on Park Street?
       Where is the bakery?
       Complete: There ___ two cafés. There ___ a library.
       Ask if there is a bank on Park Street.
       Rewrite using a negative: There is a bank on Park Street.`,
      `A library.
       Two.
       Near the bus station.
       are; is.
       Is there a bank on Park Street?
       There isn’t a bank on Park Street.`,
      'Sketch a street with five different places. A partner asks yes/no questions to identify five facts and draws a street from your answers. Then switch roles.',
      'Write a five-sentence neighborhood description. Include one negative and one sentence with there are.',
      'Have students count the places first. Elicit the question form after modeling the statement.'),
    lesson('Describe a Location', 'Use next to, opposite, between, and on the corner to say where things are.',
      `next to | directly beside
       opposite | across from
       between | in the middle of two things
       corner | where two streets meet
       entrance | the place where you go in
       across from | on the other side facing something`,
      'Use be + a place phrase. Use between with two landmarks. Give a complete description with one clear landmark when the listener does not know the area.',
      `The bakery is next to the café.
       The library is opposite the school.
       The pharmacy is between the bank and the bakery.
       The station is on the corner of King Street and Oak Street.`,
      `Map notes: North side of Main Street, from west to east: School → Library → Bank.
       South side, from west to east: Café → Pharmacy → Park.
       The pairs in the same positions face each other across the street.`,
      `What is between the school and the bank?
       What is opposite the library?
       Which place is opposite the bank?
       Write one complete sentence with next to.
       Correct: The library is between the school.
       Ask where the pharmacy is and answer with a landmark.`,
      `The library.
       The pharmacy.
       The park.
       Sample: The café is next to the pharmacy.
       The library is between the school and the bank.
       Where is the pharmacy? It’s opposite the library.`,
      'Copy the map onto paper. Hide the names of three places from a partner. Describe their locations so your partner can put them in the correct spaces. Change one landmark and repeat.',
      'Write four directions to places on the map using four different location phrases.',
      'Model west and east using the map. Have partners point to the landmark before they explain the position.'),
    lesson('Give Directions', 'Ask politely and give a short route in the correct order.',
      `go straight | continue forward
       turn left | change direction to the left
       turn right | change direction to the right
       cross | move from one side to the other
       traffic lights | lights that control traffic
       take the second left | use the second street on your left`,
      'Start directions with a base verb: Go, Turn, Cross. Use first, then, and finally to organize instructions. Add a landmark and say which side the destination is on.',
      `Excuse me, how do I get to the station?
       First, go straight for one block. Then turn left at the lights.
       Cross the road. The station is on your right.
       Could you repeat the last instruction, please?`,
      `You are in front of the school. To get to the station, walk straight along King Street to the traffic lights. Turn right onto Oak Street and go past the bank. The station is on your left, opposite the bakery. If you reach the park, you have gone too far.`,
      `Where do you start?
       Where do you turn, and which way?
       Which building do you pass after turning?
       What is opposite the station?
       Put in order: turn right / go past the bank / walk to the lights.
       Write the route in three short instructions without copying full sentences.`,
      `In front of the school.
       Turn right at the traffic lights.
       The bank.
       The bakery.
       Walk to the lights, turn right, go past the bank.
       Sample: Go to the lights. Turn right and pass the bank. The station is on the left.`,
      'Draw a map with a start point and two destinations. Take turns giving directions without pointing. The listener traces the route, asks for one repetition, and checks the finish.',
      'Write a four-step route from the station back to the school. Use at least one sequence word and one landmark.',
      'Ask students to check the reverse route physically on a sketch before peer review. Contrast “on your left” with “turn left.”'),
  ], {
    warmup: 'Trace a route by following four spoken commands. Use a different landmark on the second attempt.',
    transcript: ['Excuse me, where is the library?', 'Go straight for two minutes. Turn left at the traffic lights. The library is on your right, next to the school. There is a café opposite the library.', 'Thank you.'],
    tasks: ['First listen: What place is the visitor looking for?', 'Second listen: Trace the route from the start point.', 'Check the walking time, turning point, destination side, and opposite landmark.'],
    key: ['The library.', 'Go straight, then turn left at the lights.', 'Two minutes; traffic lights; right side; the café.'],
    project: 'Draw a map with at least six places. Record two routes without giving away the destinations. A partner follows each recording on your map and writes the place reached. Revise and record one route again if needed.',
    model: 'Go straight for one block. Turn right at the bank. The pharmacy is on your left, opposite the café.',
    handin: 'Submit the map, both recordings, and a written key showing the routes and destinations.',
  }, `
    There ___ a school near the bank. | is | are | be
    There ___ two shops on this street. | are | is | am
    The library and the school share a wall. The library is ___ the school. | next to | opposite | between
    The bank is ___ the library and the café. | between | opposite | onto
    Which tells someone to keep moving forward? | Go straight. | Turn left. | Go back.
    Choose a polite question. | Excuse me, how do I get to the station? | How station I? | Give me the station.
    The bakery faces the bank on the other side of the road. It is ___ the bank. | opposite | behind | between
    Choose a correct question. | Is there a pharmacy nearby? | There is pharmacy nearby? | Are there a pharmacy?
    “Go straight and turn left at the lights.” Where do you turn? | At the lights | At the station | At the corner shop
    Choose a clear final instruction. | The station is on your right. | You station right. | Right on station is you.
  `, {
    transcript: ['Excuse me. How can I get to the pharmacy?', 'Go straight for three minutes until you reach the bus stop. Turn right at the bus stop. Go past the bakery. The pharmacy is on your left, next to the bank. If you reach the park, you have walked too far.', 'Thank you for your help.'],
    questions: questions(`
      What is the visitor looking for? | The pharmacy | The library | The bakery
      How long should the visitor go straight? | Three minutes | Two minutes | Five minutes
      Where should the visitor turn? | At the bus stop | At the park | At the bank
      Which way should the visitor turn? | Right | Left | Back
      Which building is next to the pharmacy? | The bank | The café | The school
      Which place means the visitor has gone too far? | The park | The bakery | The bus stop
    `),
  }),
];

export const finalTheory = questions(`
  I ___ new in this class. | am | is | are
  This is my classmate Ali. ___ last name is Hasan. | His | Her | He
  What is the best answer to “Where are you from?” | I’m from Riyadh. | My room is seven. | It’s on Monday.
  The receptionist didn’t hear your name. What could they say? | Could you repeat that, please? | Are you to go? | Go straight, please.
  How do you say “.” in sam@example.com? | dot | dash | at
  Noah is from Abha, but he lives in Jeddah now. Where does he live now? | In Jeddah | In Abha | In Taif
  She ___ her English lesson at nine. | starts | start | starting
  Does Sami ___ his homework before dinner? | do | does | doing
  The meeting is ___ Thursday ___ 4:30. | on / at | at / on | in / at
  It is 10:45. Which phrase means the same thing? | A quarter to eleven | A quarter past ten | Half past ten
  We ___ usually take the bus on Friday. | don’t | doesn’t | aren’t
  On Sunday, Sara takes the bus at 7:15, starts work at 8:00, and finishes at 3:30. When does she start work? | 8:00 | 7:15 | 3:30
  I’d like ___ apple and ___ tea, please. | an / some | a / an | some / an
  ___ the sandwiches? | How much are | How much is | How long is
  Which sentence asks to take food away? | To go, please. | For here, please. | Could you spell that?
  One tea is 6 SAR. One apple is 4 SAR. What is the total for two teas and one apple? | 16 SAR | 10 SAR | 14 SAR
  You ordered a small juice. You receive a large one. What do you say? | Sorry, I ordered a small juice. | The juice is opposite the shop. | I don’t study juice.
  Which sentence asks for proof of payment? | Could I have a receipt, please? | Could I see the timetable? | Would you like some water?
  There ___ a café beside the station. | is | are | am
  The library faces the school across the street. It is ___ the school. | opposite | between | next to
  Which phrase shows the location of one place in the middle of two others? | Between the bank and the station | Next to the bank and far from the station | Across the road from the bank
  Choose a direct instruction. | Turn right at the traffic lights. | You right the traffic lights. | Does right at the lights?
  Choose a polite way to ask for the route. | Excuse me, how do I get to the bank? | What time does the bank name? | Bank to go you?
  “Walk past the café. The station is next to the library and opposite the park.” What is beside the station? | The library | The park | The café
`);

export const finalListening = [
  {
    title: 'A new student’s schedule',
    transcript: ['Hello, my name is Mariam Salim. I am from Taif. I live in Dammam now. On Tuesday, I take the bus at seven fifteen and start my English class at eight. My classroom is number six. I usually meet my classmate Huda by the entrance before class. We study together in the library after lunch.'],
    questions: questions(`
      What is the student’s first name? | Mariam | Huda | Salim
      Where does she live now? | Dammam | Taif | Riyadh
      When does she take the bus? | 7:15 | 7:30 | 8:00
      Which room is her English class in? | Room 6 | Room 8 | Room 5
      Where does she meet Huda before class? | By the entrance | In the café | At the bus stop
      What do they do after lunch? | Study in the library | Go to the entrance | Take the bus
    `),
  },
  {
    title: 'An order and a route',
    transcript: ['Good afternoon. What would you like?', 'I would like a cheese sandwich and a small tea, please. For here. How much is that?', 'Fourteen riyals, please.', 'Here you are. Excuse me, how do I get to the train station?', 'Go straight to the traffic lights. Turn left. The station is on your right, opposite the pharmacy.', 'Thank you.'],
    questions: questions(`
      What kind of sandwich does the customer order? | Cheese | Chicken | Egg
      What size drink does the customer order? | Small | Large | Medium
      Where will the customer eat? | In the café | At the station | At home
      How much is the order? | 14 SAR | 17 SAR | 20 SAR
      What does the visitor do at the lights? | Turns left | Turns right | Crosses and goes straight
      What is opposite the station? | The pharmacy | The café | The bank
    `),
  },
];
