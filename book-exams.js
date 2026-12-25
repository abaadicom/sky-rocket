import {units,finalTheory,finalListening} from './a1-content.js';
import {bookCourse} from './book-access.js';

function paper(id,title,week,kind,minutes,questions,track){
 return {
  id,title,week,kind,course:bookCourse,duration:minutes*60,book:true,
  questions:questions.map(({prompt,choices,answer})=>({text:prompt,options:choices,correct:answer})),
  ...(track?{audio_url:'assets/a1-audio/'+track+'.mp3'}:{}),
 };
}
export const finalListeningId='final-listening';
export const previousListeningExams=finalListening.map((part,index)=>paper('final-listening-'+(index+1),
 'Week 4 Final · Listening '+(index+1),4,'listening',10,part.questions,'final-'+(index+1)));

export const finalBookExams=[
 paper('final-written','Week 4 Final · Written',4,'mc',35,finalTheory),
 paper(finalListeningId,'Week 4 Final · Listening',4,'listening',20,finalListening.flatMap(part=>part.questions),'final-listening'),
].map(exam=>({...exam,final:true}));

const weeklyExams=units.flatMap((unit,index)=>{
  const week=index+1;
  return [
   paper('u'+week+'-written','Unit '+week+' · Written Test',week,'mc',20,unit.theory),
   paper('u'+week+'-listening','Unit '+week+' · Listening Test',week,'listening',15,unit.listening.questions,'unit-'+week+'-test'),
  ];
});

export const retiredBookExams=[...weeklyExams.filter(exam=>exam.week===4),...previousListeningExams];
export const bookExams=[...weeklyExams.filter(exam=>exam.week<4),...finalBookExams];
