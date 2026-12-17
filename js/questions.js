// Level 3 Design Thinking, End of Skill. 18 questions in 6 ILMs of 3, in order (Recall, Application, HOTS).
// Content: sheet "L3DT YOL2", rows marked EoS, ILMs L3DT06 to L3DT11. Wording is unchanged; only the A/B/C labels,
// stray spaces and line breaks are removed. "correct" is the position of the right option as it appears in the sheet.
// Options are shuffled on screen (see order.js); every right answer has a fixed place so they are spread evenly.
const ILM_NAMES=[
  "Empathy Mapping: Mapping User Needs",
  "Game Design Principles: Engaging Board Games",
  "From Spark to Structure: The Journey of Product Design",
  "Efficient Design: Iterative and Collaborative Thinking",
  "Creative Solutions: Design in Wearable Tech",
  "Product Testing: Methods, Techniques, and Key Parameters"
];
const R="Recall/Understand",A="Application",H="HOTS";
const QUESTIONS=[
  // L3DT06 Empathy Mapping
  {ilm:0,thinking:R,type:"MCQ",question:"What does the Gain section represent in an empathy map?",
   options:["Thoughts users have but do not express openly","Benefits and positive outcomes users experience","Actions users take while using the product"],correct:1},
  {ilm:0,thinking:A,type:"MCQ",question:"A student says a bag is comfortable but rarely uses it. What should designers analyse to understand this gap?",
   options:["Compare Say vs Do to find gaps between words and actions","Compare Hear vs See to understand external influences","Compare Gain with Pain to evaluate user expected benefits"],correct:0},
  {ilm:0,thinking:H,type:"MCQ",question:"Students collect empathy data but get many conflicting insights. How can they define the real problem?",
   options:["By analysing insights to prioritise key user needs","By adding sections to the empathy map for details","By collecting feedback from more users for data"],correct:0},
  // L3DT07 Game Design Principles
  {ilm:1,thinking:R,type:"MCQ",question:"Why is testing important in board game design?",
   options:["It ensures the game components work as intended","It reveals design flaws and issues in gameplay flow","It confirms the game theme matches its target audience"],correct:1},
  {ilm:1,thinking:A,type:"MCQ",question:"In a game, players spend long periods waiting for their turn. Which design change would give the best engagement?",
   options:["Give extra points to the player whose turn comes next","Introduce mini-tasks for waiting players to stay involved","Allow multiple players to act at the same time"],correct:2},
  {ilm:1,thinking:H,type:"MCQ",question:"Users report a game feels unfair, with some players always winning. Which action best helps designers address the issue?",
   options:["Change turn order and review game mechanics","Give extra points to players who are losing","Analyse mechanics to balance player advantages"],correct:2},
  // L3DT08 From Spark to Structure
  {ilm:2,thinking:R,type:"MCQ",question:"What does the SCAMPER technique mainly help designers do?",
   options:["It helps modify existing ideas to create new solutions","It helps calculate the cost of design solutions","It helps test designs with users for feedback"],correct:0},
  {ilm:2,thinking:A,type:"MCQ",question:"A prototype solves the problem but is difficult to use in real life. What is the issue?",
   options:["It lacks visual appeal to attract users’ attention","It lacks clear instructions for using the prototype","It lacks ease in usability for real-world application"],correct:2},
  {ilm:2,thinking:H,type:"MCQ",question:"A prototype works but users feel it is unsafe. How should designers address it?",
   options:["Add instructions and warnings to guide safe use","Redesign to remove hazards and improve safety","Test with users in controlled conditions before full release"],correct:1},
  // L3DT09 Efficient Design
  {ilm:3,thinking:R,type:"MCQ",question:"What does accessibility mean in design thinking?",
   options:["It means the design can be used easily by all users","It means the design looks attractive to all users","It means the designer has access to fewer materials"],correct:0},
  {ilm:3,thinking:A,type:"MCQ",question:"Students redesign a water bottle after users complain it leaks. Which action shows iteration?",
   options:["Update the lid design and test it with user feedback","Adjust the bottle shape and test it with different users","Test alternative cap types and refine the design further"],correct:0},
  {ilm:3,thinking:H,type:"MCQ",question:"Students design a classroom layout to maximise seating but ignore user comfort. What problem is likely to arise?",
   options:["Poor student experience","Lack of ventilation","Redundant pathways"],correct:0},
  // L3DT10 Wearable Tech
  {ilm:4,thinking:R,type:"MCQ",question:"Which key parameter should be considered while designing wearable tech for comfort?",
   options:["Weight of the device for long term wear","Battery life for longer periods of use","Personalised colour to match user style"],correct:0},
  {ilm:4,thinking:A,type:"MCQ",question:"Two wearable devices have the same size and shape, but one feels lighter. How should designers interpret this user feedback?",
   options:["Use lighter materials to improve perceived comfort","Focus on colours and style, not weight perception","Redesign the shape to change perceived weight"],correct:0},
  {ilm:4,thinking:H,type:"MCQ",question:"A team sacrifices usability for compactness to launch before rivals. What could likely be a long-term outcome?",
   options:["Users reject the product due to poor experience","Users tolerate flaws and use the product regularly","Rivals fail to release better alternatives"],correct:0},
  // L3DT11 Product Testing
  {ilm:5,thinking:R,type:"MCQ",question:"Which testing method helps gather feedback from larger sample of users before a product launch?",
   options:["A/B Testing","User Testing","Survey Testing"],correct:2},
  {ilm:5,thinking:A,type:"MCQ",question:"A company wants to improve the number of clicks on its app's signup button. How should they test changes effectively?",
   options:["Show two button designs to different user groups","Ask for a button design recommendation in a survey","Change the button design as per internal team feedback"],correct:0},
  {ilm:5,thinking:H,type:"MCQ",question:"How can combining multiple testing methods improve product development?",
   options:["Provides insights for well-rounded evaluation","Provides option to increase pricing","Allows to skip multiple iterations"],correct:0}
];
