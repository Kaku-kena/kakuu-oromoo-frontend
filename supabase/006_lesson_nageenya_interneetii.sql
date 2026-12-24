-- Kakuu Oromoo — Dandeettii Hojii: first technology lesson, "Nageenya Interneetii".
-- Run once in Supabase → SQL Editor (new query). Safe to run again: it skips
-- the insert if a lesson with this title already exists.
-- The lesson appears on kakuu_dandeettii.html and /ramaddiiwan straight away
-- (status 'approved', no publish_date). Edit or hide it later from the Admin page.

with new_lesson as (
  insert into public.lessons (title, title_en, content, content_en, subject, level, duration_minutes, status)
  select
    'Nageenya Interneetii',
    'Internet Safety',
$$🎯 KAAYYOO BARNOOTA
Barnoota kana booda:
• jecha darbii cimaa uumuu ni dandeessa,
• gowwoomsaa interneetii (scam) fi ergaa sobaa (phishing) adda baasuu ni dandeessa,
• odeeffannoo dhuunfaa kee interneetii irratti eeguu ni dandeessa.

🤔 JALQABUUF
Chaltuun ergaa Telegram kana argatte: "Baga gammadde! Bilbila haaraa moo'atteetta. Badhaasa kee fudhachuuf koodii lakkoofsa 6 bilbila keetti ergame nuuf ergi."
Chaltuun koodii sana erguu qabdi? Barnoota kana keessatti deebii isaa ni argatta.

1️⃣ JECHA DARBII CIMAA
Jechi darbii furtuu mana keetii fakkaata. Namni furtuu kee argate waan kee hunda fudhachuu danda'a.

Jecha darbii cimaa:
• yoo xiqqaate qubee 12 qaba,
• qubee guddaa, qubee xiqqaa, lakkoofsa fi mallattoo (! @ #) walitti makata,
• maqaa kee, guyyaa dhalootaa ykn "123456" hin ta'u.

Mala salphaa: himoota xiqqoo walitti qabi.
Fakkeenya: "Re'een2Tullu!Ol-ba'e" — yaadachuuf salphaa, tilmaamuuf garuu ulfaataa dha.

⚠️ Jecha darbii tokko marsariitii hedduu irratti hin fayyadamin. Tokko yoo saame, hundi ni saamama.

2️⃣ KOODII MIRKANEESSAA (OTP) NAMA KAMIIFUU HIN KENNIN
Baankiin, Telebirr, Telegram ykn Kakuu Oromoo koodii bilbila keetti ergame (OTP) gonkumaa si hin gaafatan.
Namni koodii kana si gaafate hundi gowwoomsaa dha.

Kanaafuu Chaltuun koodii sana erguu hin qabdu. Ergaa sana haquu fi namicha cufuu (block) qabdi.

3️⃣ ERGAA SOBAA (PHISHING) ADDA BAASUU
Mallattoolee ergaa sobaa:
• ariifachiisa: "Sa'aatii 1 keessatti yoo hin deebisne account kee ni cufama!"
• badhaasa amanamaa hin taane: "Birrii 50,000 moo'atteetta!"
• liinkii hin beekamne ykn qubee dogoggoraa qabu: "telebirr-et.xyz", "kakuu0romoo.com"
• jecha darbii, OTP ykn lakkoofsa kaardii si gaafata.

Yoo shakkite: liinkii hin tuqin. Marsariitii ykn app sana ofii keetii banii ilaali, ykn nama amantu gaafadhu.

4️⃣ ODEEFFANNOO DHUUNFAA EEGUU
Interneetii irratti hin maxxansin:
• teessoo manaa fi lakkoofsa bilbilaa,
• suuraa waraqaa eenyummaa (ID) ykn kaardii baankii,
• bakka ati amma jirtu (location).

Waan tokko erga maxxansitee booda guutummaatti haquun ulfaataa dha. Maxxansuu dura yaadi: "Namni hin beekne kana yoo arge rakkoo qabaa?"

5️⃣ AMALA GAARII GUYYAA GUYYAA
✅ Bilbila kee jecha darbii ykn PIN-iin cufi.
✅ Apps Play Store ykn App Store qofa irraa buufadhu.
✅ Bilbilaa fi apps kee haaromsi (update) — haaromsi rakkoo nageenyaa ni sirreessa.
✅ Wi-Fi ummataa (kaafee, buufata konkolaataa) irratti baankii hin fayyadamin.
✅ Rakkoon yoo si mudate, maatii ykn barsiisaa kee itti himi. Qaanii miti.

📝 CUUNFAA
• Jecha darbii cimaa fi adda addaa fayyadami.
• OTP nama kamiifuu hin kennin.
• Ergaa ariifachiisu, badhaasa sobaa fi liinkii shakkisiisaa irraa of eeggadhu.
• Odeeffannoo dhuunfaa kee eegi.

💭 XINXALA
Ergaa shakkisiisaa siif ykn maatii keetiif dhufee beekaa? Amma mallattoolee isaa keessaa kamtu ture?$$,
$$🎯 LEARNING OBJECTIVES
After this lesson you will be able to:
• create a strong password,
• recognise online scams and phishing messages,
• protect your personal information online.

🤔 TO START
Chaltu received this Telegram message: "Congratulations! You won a new phone. To claim your prize, send us the 6-digit code sent to your phone."
Should Chaltu send the code? You will find the answer in this lesson.

1️⃣ STRONG PASSWORDS
A password is like the key to your house. Whoever gets it can take everything.

A strong password:
• has at least 12 characters,
• mixes capital letters, small letters, numbers and symbols (! @ #),
• is not your name, birthday or "123456".

Easy method: join a few short words.
Example: "Re'een2Tullu!Ol-ba'e" — easy to remember, hard to guess.

⚠️ Do not reuse one password on many websites. If one is stolen, all are stolen.

2️⃣ NEVER SHARE A VERIFICATION CODE (OTP)
Banks, Telebirr, Telegram and Kakuu Oromoo never ask for the code sent to your phone (OTP).
Anyone who asks for that code is a scammer.

So Chaltu must not send the code. She should delete the message and block the sender.

3️⃣ SPOTTING PHISHING
Signs of a fake message:
• urgency: "Your account will be closed in 1 hour if you don't reply!"
• unbelievable prizes: "You won 50,000 Birr!"
• strange links or misspelt names: "telebirr-et.xyz", "kakuu0romoo.com"
• it asks for your password, OTP or card number.

If in doubt: don't tap the link. Open the website or app yourself, or ask someone you trust.

4️⃣ PROTECTING PERSONAL INFORMATION
Do not post online:
• your home address and phone number,
• photos of your ID or bank card,
• where you are right now (location).

Once something is posted it is hard to remove completely. Before posting, ask: "Would it be a problem if a stranger saw this?"

5️⃣ GOOD DAILY HABITS
✅ Lock your phone with a password or PIN.
✅ Install apps only from Play Store or App Store.
✅ Update your phone and apps — updates fix security problems.
✅ Don't use banking on public Wi-Fi (cafés, bus stations).
✅ If something goes wrong, tell family or your teacher. It is nothing to be ashamed of.

📝 SUMMARY
• Use strong, different passwords.
• Never give anyone your OTP.
• Watch out for urgent messages, fake prizes and suspicious links.
• Protect your personal information.

💭 REFLECTION
Have you or your family ever received a suspicious message? Which of these signs did it have?$$,
    'dandeettii',
    'Jalqabaa',
    30,
    'approved'
  where not exists (select 1 from public.lessons where title = 'Nageenya Interneetii')
  returning id
)
insert into public.quiz_questions (lesson_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation)
select id, q.question, q.a, q.b, q.c, q.d, q.correct, q.explanation
from new_lesson,
(values
  ('Jecha darbii armaan gadii keessaa isa kamtu cimaa dha?',
   '123456', 'Chaltuu2010', 'Re''een2Tullu!Ol-ba''e', 'password',
   'c', 'Qubee 12 ol qaba, qubee guddaa fi xiqqaa, lakkoofsa fi mallattoo walitti makata.'),
  ('Namni tokko "Ani hojjetaa Telebirr ti, koodii bilbila keetti ergame naaf himi" jedhe. Maal gochuu qabda?',
   'Koodii sana itti himuu', 'Koodii hin kennu, bilbila nan cufa', 'Jecha darbii koo itti kennuu', 'Koodii walakkaa itti himuu',
   'b', 'Dhaabbanni dhugaa koodii mirkaneessaa (OTP) gonkumaa si hin gaafatu. Namni gaafate gowwoomsaa dha.'),
  ('Ergaa armaan gadii keessaa isa kamtu mallattoo ergaa sobaa (phishing) qaba?',
   '"Baga nagaan dhufte, barnoota haaraa ilaali"', '"Kutaan Kibxata sa''aatii 3 jalqaba"', '"Sa''aatii 1 keessatti yoo liinkii kana hin tuqne account kee ni cufama!"', '"Galatoomi, galmeen kee milkaa''eera"',
   'c', 'Ariifachiisuu fi doorsisuun mallattoo ergaa sobaa isa beekamaa dha.'),
  ('Jecha darbii tokko marsariitii hundaaf fayyadamuun maaliif rakkoo dha?',
   'Yaadachuun ni ulfaata', 'Marsariitiin tokko yoo saamame, hundi ni saamama', 'Interneetiin ni suuta jedha', 'Rakkoo hin qabu',
   'b', 'Jechi darbii tokko yoo bade, namni sun account kee hunda banuu danda''a.'),
  ('Interneetii irratti maxxansuun isa kamtu nageenya qaba?',
   'Suuraa ID kee', 'Teessoo manaa kee', 'Suuraa biqiltuu ykn bineensa ati jaallattu', 'Lakkoofsa kaardii baankii kee',
   'c', 'Suuraan biqiltuu ykn bineensaa odeeffannoo dhuunfaa kee hin saaxilu. Kanneen hafan garuu gowwoomsitootaaf gargaaru.')
) as q(question, a, b, c, d, correct, explanation);
