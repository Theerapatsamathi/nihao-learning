// Offline-first practice bank. These are original practice questions, not
// official IELTS or TOEIC items.
const q = (exam, section, prompt, choices, answer, skill, explanation) => ({ exam, section, prompt, choices, answer, skill, explanation });

export const ENGLISH_EXAM_BANK = [
  q('ielts','Listening','You hear: “Could you point me to the gate?” What does the speaker want?',['A gate direction','A meal','A refund'],0,'listening','The speaker is asking where the gate is.'),
  q('ielts','Listening','A caller says, “The appointment has been moved to Thursday.” When is it now?',['Tuesday','Thursday','Friday'],1,'listening','Moved to Thursday means the new appointment is on Thursday.'),
  q('ielts','Listening','You hear, “Please leave your luggage at the desk.” What should you leave?',['A passport','A suitcase','A ticket'],1,'listening','Luggage means bags or suitcases.'),
  q('ielts','Reading','Although it was late, we ___ the meeting.',['continued','continue','continuing'],0,'grammar','After “we” in this past context, “continued” fits.'),
  q('ielts','Reading','The chart shows a gradual ___ in the number of visitors.',['increase','increasing','increased'],0,'reading','A noun is needed after “a gradual”.'),
  q('ielts','Reading','Which sentence best introduces an example?',['For example, public transport is cheaper.','For example public transport cheaper.','Example for transport is cheaper.'],0,'writing','“For example” is followed by a complete clause.'),
  q('ielts','Vocabulary','What does “deadline” mean?',['กำหนดส่ง','ส่วนลด','สนามบิน'],0,'vocabulary','A deadline is the latest time something must be completed.'),
  q('ielts','Vocabulary','Which word is closest in meaning to “reliable”?',['น่าเชื่อถือ','มีราคาแพง','เป็นทางการ'],0,'vocabulary','Reliable means dependable or trustworthy.'),
  q('ielts','Grammar','Choose the correct sentence.',['I have finished the report.','I has finish the report.','I finished have the report.'],0,'grammar','“I have finished” is the correct present perfect form.'),
  q('ielts','Grammar','If it rains tomorrow, I ___ at home.',['stay','will stay','stayed'],1,'grammar','The first conditional uses “will” in the result clause.'),
  q('ielts','Speaking','Which opening sounds most natural in a polite request?',['Could you please help me?','You help me now.','Help me, you.'],0,'speaking','“Could you please…” is a natural polite opener.'),
  q('ielts','Writing','Which linker shows contrast?',['Although','Because','Therefore'],0,'writing','Although introduces a contrast.'),

  q('toeic','Listening','A colleague says: “I will follow up by email.” What will happen next?',['They will send an email update.','They will cancel the meeting.','They will book a flight.'],0,'listening','To follow up by email means to send more information by email.'),
  q('toeic','Listening','The announcement says the train will depart from platform six. Where should passengers go?',['Platform six','The ticket office','The hotel lobby'],0,'listening','The departure platform is platform six.'),
  q('toeic','Listening','A manager says, “Please submit the form by noon.” When is the deadline?',['Before noon','Tomorrow morning','After lunch'],0,'listening','“By noon” means no later than noon.'),
  q('toeic','Reading','The client is not ___ today.',['available','availability','avail'],0,'grammar','The adjective “available” follows “is not”.'),
  q('toeic','Reading','Please ___ the completed form to your reply.',['attach','attachment','attached'],0,'vocabulary','“Attach” is the verb used for adding a file.'),
  q('toeic','Reading','The new policy will take effect ___ Monday.',['at','on','in'],1,'grammar','Use “on” with a day of the week.'),
  q('toeic','Vocabulary','Which word means “การประชุม”?',['meeting','message','meaning'],0,'vocabulary','Meeting means a gathering for discussion.'),
  q('toeic','Vocabulary','What is a “refund”?',['เงินคืน','ใบสมัคร','กำหนดส่ง'],0,'vocabulary','A refund is money returned after a purchase or cancellation.'),
  q('toeic','Grammar','Choose the correct polite follow-up.',['Please let me know the next steps.','Please let me knowing the next steps.','Please know me the next steps.'],0,'grammar','“Let me know” is the natural pattern.'),
  q('toeic','Grammar','The reports ___ reviewed every Friday.',['is','are','be'],1,'grammar','“Reports” is plural, so use “are”.'),
  q('toeic','Business','Which phrase is best for a deadline discussion?',['Could we move the deadline?','Move deadline you.','Deadline moved yesterday tomorrow.'],0,'speaking','This is a clear, polite workplace request.'),
  q('toeic','Business','Which phrase is best when you do not understand?',['Could you clarify that point?','You are unclear.','Say again now.'],0,'speaking','“Could you clarify…” is polite and precise.')
];

export const getEnglishExamQuestions = (exam) => ENGLISH_EXAM_BANK.filter((item) => item.exam === exam);

