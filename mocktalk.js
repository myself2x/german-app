// Speaking prompts for the mock exam, one short utterance each so it can be scored.
// [part, instruction, example answer, words the answer must contain]
const TEIL=[['1부 · 자기소개',3],['2부 · 묻고 대답하기',6],['3부 · 부탁하고 대답하기',6]];
const INTRO=[
[0,'이름을 말하세요.','Ich heiße Min.',/(ich hei(ß|ss)e|mein name ist|ich bin)\s+\S/i],
[0,'나이를 말하세요.','Ich bin zwölf Jahre alt.',/jahre|ich bin (\d+|zehn|elf|zwölf|dreizehn|vierzehn)/i],
[0,'어느 나라에서 왔고 어디에 사는지 말하세요.','Ich komme aus Korea und wohne in Seoul.',/(komme aus|wohne in)/i],
[0,'할 줄 아는 언어나 취미를 말하세요.','Ich spreche Koreanisch. Ich spiele gern Fußball.',/(ich spreche|hobby|gern)/i]];
const TALKSETS=[
[...INTRO,
[1,'카드 "Essen · Frühstück": 아침 식사에 대해 질문하세요.','Was isst du zum Frühstück?',/frühstück/i],
[1,'"Was trinkst du gern?" 에 대답하세요.','Ich trinke gern Milch.',/(trinke|gern)/i],
[1,'카드 "Freizeit · Wochenende": 주말에 대해 질문하세요.','Was machst du am Wochenende?',/wochenende/i],
[1,'"Wann stehst du auf?" 에 대답하세요.','Ich stehe um sieben Uhr auf.',/(uhr|stehe)/i],
[2,'그림 ✏️: 연필을 빌려 달라고 부탁하세요.','Kannst du mir bitte einen Stift geben?',/(stift|bleistift)/i],
[2,'"Gib mir bitte dein Buch." 에 대답하세요.','Ja, hier bitte.',/(ja|hier|gern|natürlich)/i],
[2,'그림 🪟: 창문을 닫아 달라고 부탁하세요.','Mach bitte das Fenster zu.',/fenster/i],
[2,'"Kannst du mir helfen?" 에 대답하세요.','Ja, gern.',/(ja|gern|natürlich|klar)/i]],
[...INTRO,
[1,'카드 "Schule · Fach": 좋아하는 과목을 물어보세요.','Was ist dein Lieblingsfach?',/(fach|schule)/i],
[1,'"Wann beginnt deine Schule?" 에 대답하세요.','Meine Schule beginnt um acht Uhr.',/(uhr|um)/i],
[1,'카드 "Familie · Geschwister": 형제자매가 있는지 물어보세요.','Hast du Geschwister?',/(geschwister|bruder|schwester)/i],
[1,'"Wie heißt deine Mutter?" 에 대답하세요.','Meine Mutter heißt Sumi.',/(mutter|sie hei(ß|ss)t)/i],
[2,'그림 🚪: 문을 열어 달라고 부탁하세요.','Mach bitte die Tür auf.',/tür/i],
[2,'"Komm bitte her." 에 대답하세요.','Ja, ich komme.',/(ja|komme|gleich|gern)/i],
[2,'그림 📖: 책을 빌려 달라고 부탁하세요.','Kann ich bitte dein Buch haben?',/buch/i],
[2,'"Gib mir bitte den Stift." 에 대답하세요.','Ja, hier bitte.',/(ja|hier|gern|natürlich)/i]],
[...INTRO,
[1,'카드 "Essen · Obst": 과일에 대해 질문하세요.','Magst du Obst?',/(obst|apfel|äpfel|banane)/i],
[1,'"Was isst du gern?" 에 대답하세요.','Ich esse gern Reis.',/(esse|gern|mag)/i],
[1,'카드 "Zeit · aufstehen": 일어나는 시각을 물어보세요.','Wann stehst du auf?',/(stehst|aufstehen|wann|wie viel uhr)/i],
[1,'"Was machst du heute?" 에 대답하세요.','Ich spiele heute Fußball.',/ich \S+/i],
[2,'그림 💧: 물 한 잔을 달라고 부탁하세요.','Gib mir bitte ein Glas Wasser.',/wasser/i],
[2,'"Mach bitte das Licht an." 에 대답하세요.','Ja, gern.',/(ja|gern|natürlich|klar)/i],
[2,'그림 🪑: 의자를 써도 되는지 부탁하세요.','Kann ich den Stuhl haben?',/stuhl/i],
[2,'"Warte bitte kurz." 에 대답하세요.','Ja, kein Problem.',/(ja|problem|gut|okay|gern)/i]]];
// 1 = right content and clear, 0 = content missing
const talkValue=v=>!v||!v.ok?0:v.s>=80?1:v.s>=60?0.75:0.5;
