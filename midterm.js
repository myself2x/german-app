// Midterm for lessons 1-10: the same patterns in sentences the learner has not seen.
// Two sets, so a retake is not a memory test. In choices the FIRST option is correct.
const MID=[{
l:[['Ich komme aus Berlin und wohne in Bonn.','이 사람이 지금 사는 곳은?','본','베를린','서울'],
['Mein Bruder steht um acht Uhr auf.','맞는 설명은?','남자 형제가 8시에 일어난다','아버지가 8시에 일어난다','남자 형제가 7시에 일어난다'],
['Ich möchte Brot und Wasser, bitte.','무엇을 달라고 하나요?','빵과 물','사과와 물','빵과 커피'],
['Tom ist zehn Jahre alt. Mia ist sieben.','누가 더 나이가 많나요?','Tom','Mia','둘이 같다'],
['Es ist schon zehn Uhr.','지금 몇 시인가요?','10시','7시','3시']],
r:[['Das ist Paul. Er ist mein Vater.','Paul은 누구인가요?','아버지','남자 형제','친구'],
['Die Banane ist rot und der Apfel ist gelb.','노란 것은?','사과','바나나','둘 다'],
['Wie alt ist dein Bruder?','알맞은 대답은?','Er ist zehn Jahre alt.','Er kommt aus Korea.','Es ist zehn Uhr.'],
['Was möchtest du?','알맞은 대답은?','Ich möchte einen Apfel.','Ich stehe um sieben Uhr auf.','Mir geht es gut.'],
['Anna wohnt in Seoul. Sie steht um sieben Uhr auf.','맞는 설명은?','Anna는 서울에 살고 7시에 일어난다','Anna는 7시에 서울에 온다','Anna는 서울에서 왔고 7살이다']],
w:[['나는 부산(Busan)에 살아','Ich wohne in Busan.'],['이분은 우리 아빠야','Das ist mein Vater.'],['바나나는 노란색이야','Die Banane ist gelb.'],['10시야','Es ist zehn Uhr.']],
s:[['"Was möchtest du?" 사과 하나를 달라고 대답하세요.','Ich möchte einen Apfel, bitte.'],['8시에 일어난다고 말하세요.','Ich stehe um acht Uhr auf.']]
},{
l:[['Ich heiße Lisa. Ich wohne in Busan.','Lisa에 대해 맞는 것은?','부산에 산다','서울에 산다','부산에 가고 싶다'],
['Mein Vater möchte Kaffee.','맞는 설명은?','아버지가 커피를 원한다','어머니가 커피를 원한다','아버지가 물을 원한다'],
['Es ist acht Uhr. Tom steht auf.','Tom은 몇 시에 일어나나요?','8시','7시','10시'],
['Wie geht es dir? Mir geht es sehr gut.','두 번째 사람의 상태는?','아주 잘 지낸다','배가 고프다','피곤하다'],
['Das ist meine Mutter. Sie kommt aus Bonn.','어머니는 어디에서 왔나요?','본','베를린','서울']],
r:[['Mein Bruder ist fünfzehn. Er wohnt in Berlin.','맞는 설명은?','남자 형제는 15살이고 베를린에 산다','남자 형제는 5살이고 베를린에 산다','아버지는 15살이다'],
['Der Apfel ist gelb, nicht rot.','사과의 색은?','노랑','빨강','파랑'],
['Woher kommt dein Vater?','알맞은 대답은?','Er kommt aus Korea.','Er ist zehn Jahre alt.','Er heißt Paul.'],
['Wann steht deine Mutter auf?','알맞은 대답은?','Sie steht um sieben Uhr auf.','Sie wohnt in Seoul.','Sie möchte Brot.'],
['Ich möchte Wasser. Das Wasser ist kalt.','맞는 설명은?','물이 차갑다','물이 따뜻하다','빵을 원한다']],
w:[['나는 베를린에서 왔어','Ich komme aus Berlin.'],['이분은 우리 엄마야','Das ist meine Mutter.'],['사과는 노란색이야','Der Apfel ist gelb.'],['8시야','Es ist acht Uhr.']],
s:[['"Wo wohnst du?" 부산(Busan)에 산다고 대답하세요.','Ich wohne in Busan.'],['빵을 달라고 말하세요.','Ich möchte Brot, bitte.']]
}];
function midItems(){
  const m=MID[(S.midTry||0)%2];
  // lesson (0-based) each question practises, so the feedback can point back to it
  const tag=[[[3,9,7,4,8],[5,6,4,7,9],[3,5,6,8],[7,9]],[[3,7,9,1,2],[4,6,2,9,7],[2,5,6,8],[3,7]]][(S.midTry||0)%2];
  const choose=(a,i)=>([de,q,...o],k)=>({a,de,q,ok:o[0],opts:[...o.slice((k+i)%3),...o.slice(0,(k+i)%3)]});
  return [...m.l.map(choose(0,1)),...m.r.map(choose(1,2)),...m.w.map(([q,de])=>({a:2,q,de,make:true})),...m.s.map(([q,de])=>({a:3,q,de,make:true}))].map((x,n)=>({...x,les:tag.flat()[n]}));
}
